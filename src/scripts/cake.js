// The cheesecake: one 45 degree slice built from ~900 wedge-shaped cells.
// Cells are simulated on the CPU (springs, bites, pointer push) and drawn instanced.
// The same slice is drawn up to eight times to make the whole cake.
//
// Placement is DOM-driven: the cake sits wherever a [data-cake] element is, and
// blends between consecutive [data-cake-scene] sections as you scroll.

const HALF = Math.PI / 8;
const R = 10, H = 5.1, ROWS = 15, CELL = R / ROWS;
const LEVELS = [[0, 0.55], [0.55, 1.1], [1.1, 1.76], [1.76, 2.42], [2.42, 3.08], [3.08, 3.74], [3.74, 4.4], [4.4, H]];
const CRUST = 0, FILLING = 1, TOPPING = 2;
const COLORS = { [CRUST]: [0.55, 0.29, 0.1], [FILLING]: [1.0, 0.95, 0.83], [TOPPING]: [0.827, 0.07, 0.235], white: [1, 1, 1], gold: [1.0, 0.78, 0.0] };

// yaw/pitch in radians, gap = how far the layers pull apart, burst = loose corner crumbs,
// span/tall = world units that must fit the element's width/height
const SCENES = {
  hero:   { yaw: -0.5, pitch: 0.44, gap: 0, burst: 1, span: 12.4, tall: 9.9 },
  intro:  { yaw: 0.95, pitch: 0.98, gap: 0, burst: 0.25, span: 12.5, tall: 10 },
  layers: { yaw: -0.62, pitch: 0.4, gap: 1, burst: 0, span: 15, tall: 16.8 },
  menu:   { yaw: -0.62, pitch: 0.42, gap: 0.8, burst: 0, span: 14.5, tall: 15 },
  about:  { yaw: -0.75, pitch: 0.5, gap: 0, burst: 0.8, span: 12.4, tall: 9.9 },
  crumbs: { yaw: -0.5, pitch: 0.44, gap: 0, burst: 1, span: 12.4, tall: 9.9, eaten: true },
  whole:  { yaw: 0.3, pitch: 0.62, gap: 0, burst: 0, span: 24.5, tall: 19.5 },
};

const VERT = `#version 300 es
precision highp float;
layout(location=0) in vec3 corner;
layout(location=1) in vec4 polar;   // r0 r1 a0 a1
layout(location=2) in vec2 level;   // y0 y1
layout(location=3) in vec3 color;
layout(location=4) in vec3 axis;
layout(location=5) in vec4 move;    // xyz offset, angle
layout(location=6) in vec2 form;    // scale, cubeness
layout(location=7) in vec3 crumb;   // colour while the corner is shattered
uniform vec2 res; uniform vec2 at; uniform float px, yaw, pitch, turn, shadow, ground;
uniform vec3 pivot, shift; uniform float grow, loud;
out vec3 vView; out vec3 vColor; out vec3 vCorner;
vec3 spin(vec3 p, vec3 k, float a){ float c=cos(a), s=sin(a); return p*c + cross(k,p)*s + k*dot(k,p)*(1.-c); }
void main(){
  float rm=(polar.x+polar.y)*.5, am=(polar.z+polar.w)*.5, ym=(level.x+level.y)*.5;
  vec3 mid=vec3(rm*cos(am), ym, rm*sin(am));
  float r=mix(polar.x,polar.y,corner.x), a=mix(polar.z,polar.w,corner.z);
  vec3 wedge=vec3(r*cos(a), mix(level.x,level.y,corner.y), r*sin(a))-mid;
  vec3 cube=(corner-.5)*.62;
  vec3 p=mid + spin(mix(wedge,cube,form.y), axis, move.w)*form.x + move.xyz;
  p=p*grow;
  float ct=cos(turn), st=sin(turn);
  p=vec3(p.x*ct+p.z*st, p.y, -p.x*st+p.z*ct)+shift-pivot;
  if(shadow>.5){ float h=max(p.y-ground,0.); p.xz+=vec2(.42,-.3)*h; p.y=ground; }
  float cy=cos(yaw), sy=sin(yaw), cp=cos(pitch), sp=sin(pitch);
  p=vec3(p.x*cy+p.z*sy, p.y, -p.x*sy+p.z*cy);
  p=vec3(p.x, p.y*cp-p.z*sp, p.y*sp+p.z*cp);
  vView=p; vColor=mix(color,crumb,loud); vCorner=corner;
  float w=(60.-p.z)/60.;
  gl_Position=vec4((at/res*2.-1.)*vec2(1,-1)*w + p.xy*px*2./res, -p.z/80.*w, w);
}`;
const FRAG = `#version 300 es
precision highp float;
in vec3 vView; in vec3 vColor; in vec3 vCorner; uniform float shadow, shadowA; out vec4 o;
void main(){
  if(shadow>.5){ o=vec4(vec3(.09,.05,.03)*shadowA, shadowA); return; }
  vec3 n=normalize(cross(dFdx(vView),dFdy(vView)));
  float d=dot(n,normalize(vec3(-.3,.8,.62)));
  float t=smoothstep(-.3,.74,d);
  vec3 c=vColor*mix(vec3(.66,.5,.46),vec3(1.),t);
  vec3 e=min(vCorner,1.-vCorner); e=e+step(e,vec3(.0005))*1.;
  float m=min(e.x,min(e.y,e.z)); float w=fwidth(m);
  c*=mix(.9,1.,smoothstep(0.,w*1.6,m));
  o=vec4(c,1.);
}`;

function cells() {
  const list = [];
  // Small seeded generator so every visit gets the same cake.
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  LEVELS.forEach(([y0, y1], li) => {
    for (let row = 0; row < ROWS; row++) {
      const r0 = row * CELL, r1 = r0 + CELL, rm = (r0 + r1) / 2;
      const n = Math.max(1, Math.round((rm * 2 * HALF) / CELL));
      for (let j = 0; j < n; j++) {
        const a0 = -HALF + (2 * HALF * j) / n, a1 = -HALF + (2 * HALF * (j + 1)) / n, am = (a0 + a1) / 2;
        const kind = li < 2 || (row === ROWS - 1 && li < 7) ? CRUST : li === 7 ? TOPPING : FILLING;
        const x = rm * Math.cos(am), y = (y0 + y1) / 2, z = rm * Math.sin(am);
        // The logo shatters at its far top corner. 0..1 closeness to that corner.
        const d = Math.hypot((x - 9.4) / 4.6, (y - H) / 2.1, (z + 3.4) / 3.4);
        const loose = Math.max(0, 1 - d) * (0.55 + rnd() * 0.7);
        const k = rnd();
        let c = COLORS[kind].map((v) => v * (0.955 + k * 0.045));
        if (loose > 0.18) c = [COLORS.white, COLORS[TOPPING], COLORS[FILLING], COLORS[TOPPING]][Math.floor(rnd() * 4)];
        const ax = [rnd() - 0.5, rnd() - 0.5, rnd() - 0.5], l = Math.hypot(...ax) || 1;
        list.push({ r0, r1, a0, a1, y0, y1, x, y, z, kind, loose: loose > 0.1 ? loose : 0, c, axis: ax.map((v) => v / l), k, k2: rnd(), k3: rnd() });
      }
    }
  });
  return list;
}

export function createCake(canvas, { reduced = false } = {}) {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: true, stencil: true, premultipliedAlpha: true });
  if (!gl) return null;
  const data = cells(), N = data.length;

  const prog = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(s)); return null; }
    gl.attachShader(prog, s);
  }
  gl.linkProgram(prog); gl.useProgram(prog);
  const U = Object.fromEntries(['res', 'at', 'px', 'yaw', 'pitch', 'turn', 'shadow', 'shadowA', 'ground', 'pivot', 'shift', 'grow', 'loud'].map((n) => [n, gl.getUniformLocation(prog, n)]));

  const quad = [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]], cube = [];
  for (let ax = 0; ax < 3; ax++) for (const s of [0, 1]) for (const [u, v] of s ? quad : [...quad].reverse()) {
    const p = [0, 0, 0]; p[ax] = s; p[(ax + 1) % 3] = u; p[(ax + 2) % 3] = v; cube.push(...p);
  }
  const attr = (loc, size, arr, div, usage = gl.STATIC_DRAW) => {
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, arr, usage);
    gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0); gl.vertexAttribDivisor(loc, div); return b;
  };
  const F = (fn) => new Float32Array(data.flatMap(fn));
  const move = new Float32Array(N * 4), form = new Float32Array(N * 2);
  const restMove = new Float32Array(N * 4), restForm = new Float32Array(N * 2).fill(0).map((_, i) => (i % 2 ? 0 : 1));
  attr(0, 3, new Float32Array(cube), 0);
  attr(1, 4, F((c) => [c.r0, c.r1, c.a0, c.a1]), 1);
  attr(2, 2, F((c) => [c.y0, c.y1]), 1);
  // Loose cells take on crumb colours as they break away.
  const loud = F((c) => c.c), plain = F((c) => COLORS[c.kind].map((v) => v * (0.955 + c.k * 0.045)));
  attr(3, 3, plain, 1); attr(7, 3, loud, 1);
  attr(4, 3, F((c) => c.axis), 1);
  const moveBuf = attr(5, 4, move, 1, gl.DYNAMIC_DRAW), formBuf = attr(6, 2, form, 1, gl.DYNAMIC_DRAW);
  gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.clearColor(0, 0, 0, 0);

  // Simulation state per cell
  const pos = new Float32Array(N * 3), vel = new Float32Array(N * 3), rot = new Float32Array(N), vrot = new Float32Array(N), scl = new Float32Array(N).fill(1);
  const gone = new Float32Array(N); // 0 = on the plate, otherwise the time it was bitten off
  if (!reduced) for (let i = 0; i < N; i++) { pos[i * 3 + 1] = 16 + data[i].y * 3.4 + data[i].k * 5; }

  let W = 0, HH = 0, dpr = 1;
  const resize = () => {
    dpr = Math.min(devicePixelRatio || 1, innerWidth < 800 ? 1.75 : 2);
    W = canvas.clientWidth; HH = canvas.clientHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(HH * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
  };
  resize(); addEventListener('resize', resize);

  // Scenes found on this page, in document order
  // Some exist only at certain sizes: the layers share one sticky stage on desktop,
  // and get a stop each on small screens.
  const stops = [...document.querySelectorAll('[data-cake-scene]')].map((sec) => ({ sec, el: sec.querySelector(':scope > [data-cake], :scope > :not([data-cake-scene]) [data-cake]'), p: SCENES[sec.dataset.cakeScene] }));
  let scenes = [];
  const findScenes = () => { scenes = stops.filter((s) => s.el?.getBoundingClientRect().width > 0); };
  findScenes(); addEventListener('resize', findScenes);
  const wholeEl = document.querySelector('[data-cake="whole"]');
  const state = { active: -1, filled: 0, spin: 0, pointer: { x: -999, y: -999, tx: 0, ty: 0 }, party: 0 };
  const slices = new Float32Array(8), sliceV = new Float32Array(8);
  if (scenes[0]?.p.eaten) for (let i = 0; i < N; i++) if (data[i].k2 > 0.12 && (data[i].y > 1.1 || data[i].k > 0.35)) { gone[i] = -1; scl[i] = 0; }

  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = (t) => t * t * (3 - 2 * t);

  function pickView() {
    if (wholeEl) {
      const r = wholeEl.getBoundingClientRect();
      if (r.top < HH * 1.05 && r.bottom > -HH * 0.3) return { whole: true, r, p: SCENES.whole, p2: SCENES.whole, t: 0 };
    }
    for (let i = 0; i < scenes.length; i++) {
      const s = scenes[i], b = s.sec.getBoundingClientRect();
      if (b.bottom <= 0 || b.top > HH) continue;
      const a = s.el.getBoundingClientRect();
      const next = scenes[i + 1];
      const left = b.bottom - HH; // <0 once this scene starts leaving
      if (next && left < 0) {
        const t = ease(Math.min(1, -left / HH)), n = next.el.getBoundingClientRect();
        return { r: { left: lerp(a.left, n.left, t), top: lerp(a.top, n.top, t), width: lerp(a.width, n.width, t), height: lerp(a.height, n.height, t) }, p: s.p, p2: next.p, t };
      }
      return { r: a, p: s.p, p2: s.p, t: 0 };
    }
    return null;
  }

  let view = null, cam = { yaw: 0, pitch: 0, px: 1, x: 0, y: 0 }, time = 0, last = 0, drawn = false;

  function project(x, y, z) {
    const cy = Math.cos(cam.yaw), sy = Math.sin(cam.yaw), cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch);
    x -= PIVOT[0]; y -= PIVOT[1];
    const x1 = x * cy + z * sy, z1 = -x * sy + z * cy, y2 = y * cp - z1 * sp, z2 = y * sp + z1 * cp, w = (60 - z2) / 60;
    return [cam.x + (x1 * cam.px) / w, cam.y - (y2 * cam.px) / w, z2];
  }
  const PIVOT = [6.1, 2.5, 0];

  function simulate(dt, v) {
    const gap = lerp(v.p.gap, v.p2.gap, v.t), burst = lerp(v.p.burst, v.p2.burst, v.t);
    const cy = Math.cos(cam.yaw), sy = Math.sin(cam.yaw);
    const { x: mx, y: my } = state.pointer;
    const near = reduced ? 0 : Math.max(46, cam.px * 2.1);
    const stiff = 110, damp = 13.5;
    for (let i = 0; i < N; i++) {
      const c = data[i], i3 = i * 3;
      if (gone[i] > 0) {
        const age = time - gone[i];
        vel[i3 + 1] -= 46 * dt;
        pos[i3] += vel[i3] * dt; pos[i3 + 1] += vel[i3 + 1] * dt; pos[i3 + 2] += vel[i3 + 2] * dt;
        rot[i] += vrot[i] * dt; scl[i] = Math.max(0, 1 - Math.max(0, age - 0.35) * 1.5);
        if (age > 1.1) gone[i] = -1;
      } else if (gone[i] === 0) {
        const L = c.kind, act = gap > 0.3 && state.active === L ? gap : 0;
        const b = c.loose * burst, bob = reduced ? 0 : Math.sin(time * (0.7 + c.k) + c.k2 * 6.28) * 0.16;
        let tx = b * (0.6 + c.k * 2), ty = b * (3.2 + c.k2 * 5.2) + (b ? bob : 0), tz = -b * (1 + c.k3 * 2.4);
        ty += (L - 1) * 3.5 * gap;
        if (act) { const o = 1.5; tx += -sy * o; tz += cy * o; }
        if (near && !act) {
          const q = project(c.x + pos[i3], c.y + pos[i3 + 1], c.z + pos[i3 + 2]);
          const dx = q[0] - mx, dy = q[1] - my, d2 = dx * dx + dy * dy;
          if (d2 < near * near && q[2] > -3) {
            const d = Math.sqrt(d2) || 1, f = (1 - d / near) ** 2 * 2.6;
            tx += ((dx / d) * cy + sy * -0.7) * f; tz += ((dx / d) * sy + cy * 0.7) * f; ty += (-dy / d) * f + f * 0.25;
          }
        }
        if (reduced) { pos[i3] = tx; pos[i3 + 1] = ty; pos[i3 + 2] = tz; } else {
          // Higher cells react a touch later, so the cake wobbles like a cake.
          const s = stiff * (1 - c.y * 0.045);
          vel[i3] += ((tx - pos[i3]) * s - vel[i3] * damp) * dt; pos[i3] += vel[i3] * dt;
          vel[i3 + 1] += ((ty - pos[i3 + 1]) * s - vel[i3 + 1] * damp) * dt; pos[i3 + 1] += vel[i3 + 1] * dt;
          vel[i3 + 2] += ((tz - pos[i3 + 2]) * s - vel[i3 + 2] * damp) * dt; pos[i3 + 2] += vel[i3 + 2] * dt;
        }
        const tr = b > 0.06 ? (c.k - 0.5) * 5 * Math.min(1, b * 3) + (reduced ? 0 : time * (c.k3 - 0.5) * 0.7) : 0;
        rot[i] += (tr - rot[i]) * Math.min(1, dt * 6);
        scl[i] += (1 - scl[i]) * Math.min(1, dt * 7);
      }
      const far = Math.min(1, Math.hypot(pos[i3], pos[i3 + 1] - (c.kind - 1) * 3.5 * gap, pos[i3 + 2]) * 0.9);
      move[i * 4] = pos[i3]; move[i * 4 + 1] = pos[i3 + 1]; move[i * 4 + 2] = pos[i3 + 2]; move[i * 4 + 3] = rot[i];
      form[i * 2] = scl[i]; form[i * 2 + 1] = c.kind === 1 && gap > 0.3 && state.active === 1 ? 0 : far > 0.35 && (b0(c, burst) || gone[i] > 0) ? 1 : 0;
    }
  }
  const b0 = (c, burst) => c.loose * burst > 0.06;

  const upload = (m, f) => {
    gl.bindBuffer(gl.ARRAY_BUFFER, moveBuf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, m);
    gl.bindBuffer(gl.ARRAY_BUFFER, formBuf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, f);
  };

  function pass(shadow, draw) {
    gl.uniform1f(U.shadow, shadow ? 1 : 0);
    if (shadow) { gl.enable(gl.STENCIL_TEST); gl.stencilFunc(gl.EQUAL, 0, 255); gl.stencilOp(gl.KEEP, gl.KEEP, gl.INCR); gl.depthMask(false); gl.disable(gl.DEPTH_TEST); }
    draw();
    if (shadow) { gl.disable(gl.STENCIL_TEST); gl.depthMask(true); gl.enable(gl.DEPTH_TEST); }
  }

  function frame(now) {
    const dt = Math.min(0.033, (now - last) / 1000 || 0.016); last = now; time += dt;
    view = pickView();
    if (!view) { if (drawn) { gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT | gl.STENCIL_BUFFER_BIT); drawn = false; } return; }
    const v = view, pt = state.pointer, k = reduced ? 1 : Math.min(1, dt * 5);
    pt.sx = lerp(pt.sx ?? 0, pt.tx, k); pt.sy = lerp(pt.sy ?? 0, pt.ty, k);
    cam.yaw = lerp(v.p.yaw, v.p2.yaw, v.t) + pt.sx * 0.22 + (v.whole || reduced ? 0 : Math.sin(time * 0.6) * 0.04);
    cam.pitch = lerp(v.p.pitch, v.p2.pitch, v.t) + (v.whole ? 0 : pt.sy * 0.08);
    cam.px = Math.min(v.r.width / lerp(v.p.span, v.p2.span, v.t), v.r.height / lerp(v.p.tall, v.p2.tall, v.t));
    cam.x = v.r.left + v.r.width / 2; cam.y = v.r.top + v.r.height / 2 + (v.whole ? 0 : cam.px * 0.6);

    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT | gl.STENCIL_BUFFER_BIT); drawn = true;
    gl.uniform2f(U.res, W, HH); gl.uniform2f(U.at, cam.x, cam.y); gl.uniform1f(U.px, cam.px);
    gl.uniform1f(U.pitch, cam.pitch);

    if (v.whole) {
      gl.uniform1f(U.loud, 0); upload(restMove, restForm);
      const u = cam.px.toFixed(1); if (wholeEl.dataset.u !== u) { wholeEl.dataset.u = u; wholeEl.style.setProperty('--u', `${u}px`); }
      state.party = Math.max(0, state.party - dt * 0.55);
      state.spin += reduced ? 0 : dt * (0.16 + state.party * 5);
      gl.uniform1f(U.yaw, cam.yaw + state.spin); gl.uniform3f(U.pivot, 0, 2.5, 0); gl.uniform1f(U.ground, -2.5);
      const n = 3 + state.filled;
      for (let i = 0; i < 8; i++) {
        const goal = i < n ? 1 : 0;
        if (reduced) slices[i] = goal; else { sliceV[i] += ((goal - slices[i]) * 70 - sliceV[i] * 9) * dt; slices[i] += sliceV[i] * dt; }
      }
      const draw = () => { for (let i = 0; i < 8; i++) {
        const s = slices[i]; if (s < 0.02) continue;
        const a = i * Math.PI / 4, out = (1 - s) * 9 + 0.18 + state.party * (reduced ? 0 : Math.sin((1 - state.party) * 3.14) * 2.4);
        gl.uniform1f(U.turn, a); gl.uniform1f(U.grow, Math.min(1.06, Math.max(0.001, s)));
        gl.uniform3f(U.shift, Math.cos(a + 0) * out, (1 - s) * 11, -Math.sin(a) * out);
        gl.drawArraysInstanced(gl.TRIANGLES, 0, 36, N);
      } };
      gl.uniform1f(U.shadowA, 0.13); pass(true, draw); pass(false, draw);
    } else {
      gl.uniform1f(U.loud, Math.min(1, lerp(v.p.burst, v.p2.burst, v.t) * 4)); simulate(dt, v); upload(move, form);
      const gap = lerp(v.p.gap, v.p2.gap, v.t);
      gl.uniform1f(U.yaw, cam.yaw); gl.uniform3f(U.pivot, ...PIVOT); gl.uniform3f(U.shift, 0, 0, 0);
      gl.uniform1f(U.turn, 0); gl.uniform1f(U.grow, 1); gl.uniform1f(U.ground, -2.5 - 3.5 * gap);
      gl.uniform1f(U.shadowA, 0.13 * (1 - gap * 0.35));
      const draw = () => gl.drawArraysInstanced(gl.TRIANGLES, 0, 36, N);
      pass(true, draw); pass(false, draw);
    }
  }

  const loop = (t) => { if (!document.hidden) frame(t); requestAnimationFrame(loop); };
  requestAnimationFrame(loop);

  addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    state.pointer.x = e.clientX; state.pointer.y = e.clientY;
    state.pointer.tx = e.clientX / innerWidth - 0.5; state.pointer.ty = e.clientY / innerHeight - 0.5;
  }, { passive: true });
  document.addEventListener('pointerleave', () => { state.pointer.x = state.pointer.y = -999; });

  return {
    setActive(i) { state.active = i; },
    setFilled(n) { state.filled = n; },
    party() { state.filled = 5; state.party = 1; },
    /** Bite at a screen point. Returns the share of the slice that is left, 0..1. */
    bite(x, y) {
      let best = -1, score = -Infinity;
      for (let i = 0; i < N; i++) {
        if (gone[i]) continue;
        const c = data[i], q = project(c.x + pos[i * 3], c.y + pos[i * 3 + 1], c.z + pos[i * 3 + 2]);
        const d = Math.hypot(q[0] - x, q[1] - y), s = q[2] - Math.max(0, d - cam.px * 0.5) * 1.2;
        if (s > score) { score = s; best = i; }
      }
      if (best >= 0) {
        const o = data[best];
        for (let i = 0; i < N; i++) {
          const c = data[i], d = Math.hypot(c.x - o.x, c.y - o.y, c.z - o.z);
          if (gone[i] || d > 2.7 + c.k * 0.5) continue;
          gone[i] = reduced ? -1 : time || 0.001; if (reduced) scl[i] = 0;
          const l = d || 1;
          vel[i * 3] = ((c.x - o.x) / l) * 8 + (c.k - 0.5) * 9; vel[i * 3 + 1] = 10 + c.k2 * 13; vel[i * 3 + 2] = ((c.z - o.z) / l) * 8 + 7 * c.k3; vrot[i] = (c.k - 0.5) * 18;
        }
      }
      let left = 0; for (let i = 0; i < N; i++) if (!gone[i]) left++;
      return left / N;
    },
    regrow() {
      for (let i = 0; i < N; i++) if (gone[i]) { gone[i] = 0; scl[i] = 0; rot[i] = 0; vel.fill(0, i * 3, i * 3 + 3); pos[i * 3] = 0; pos[i * 3 + 1] = reduced ? 0 : 5 + data[i].y * 1.6; pos[i * 3 + 2] = 0; }
    },
  };
}
