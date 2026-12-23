// Contact form: validation, the cake that fills up as you do, and an honest submit.
const RULES = {
  name: (v) => v.trim().length > 1 || 'Add your name so we know who to ask for.',
  email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) || 'That email doesn’t look complete. Check for a typo.',
  company: (v) => v.trim().length > 1 || 'Add your brand or company name.',
  need: (v) => v.length > 0 || 'Pick at least one. “Not sure yet” is fine.',
  message: (v) => v.trim().length > 9 || 'Give us a sentence or two to work with.',
};

export function initForm(cake) {
  const form = document.querySelector('[data-form]');
  if (!form) return;
  const tally = document.querySelector('[data-tally]'), status = form.querySelector('[data-status]'), submit = form.querySelector('[data-submit]');
  const label = submit.querySelector('.btn__label'), idle = label.textContent;
  const control = (n) => form.querySelector(`[name="${n}"]`);
  const value = (n) => (n === 'need' ? [...form.querySelectorAll('[name="need"]:checked')].map((i) => i.value) : control(n).value);
  const touched = new Set();

  const show = (n) => {
    const result = RULES[n](value(n)), bad = result !== true, err = form.querySelector(`#f-${n}-error`);
    err.hidden = !bad; err.textContent = bad ? result : '';
    for (const c of form.querySelectorAll(`[name="${n}"]`)) {
      c.toggleAttribute('aria-invalid', bad); if (bad) { c.setAttribute('aria-invalid', 'true'); c.setAttribute('aria-describedby', err.id); } else c.removeAttribute('aria-describedby');
    }
    err.closest('[data-field]').classList.toggle('is-bad', bad);
    return !bad;
  };
  const count = () => {
    const n = Object.keys(RULES).filter((k) => RULES[k](value(k)) === true).length;
    cake?.setFilled(n);
    tally.textContent = n === 0 ? 'Fill in the form. Finish the cake.' : n === 5 ? 'That’s a whole cake. Send it over.' : `${3 + n} of 8 slices. Keep going.`;
  };
  form.addEventListener('input', (e) => { const n = e.target.name; if (touched.has(n)) show(n); count(); });
  form.addEventListener('focusout', (e) => { const n = e.target.name; if (RULES[n] && n !== 'need' && e.target.value) { touched.add(n); show(n); } });

  const say = (kind, html) => { status.hidden = false; status.className = `form__status is-${kind}`; status.innerHTML = html; status.focus({ preventScroll: false }); };
  const text = (d) => `Name: ${d.name}\nEmail: ${d.email}\nCompany: ${d.company}\nInterested in: ${d.need.join(', ')}\n\n${d.message}`;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    status.hidden = true;
    const bad = Object.keys(RULES).filter((n) => { touched.add(n); return !show(n); });
    if (bad.length) { control(bad[0]).focus(); return; }
    if (form.elements.website.value) return; // bot trap
    const d = Object.fromEntries(Object.keys(RULES).map((n) => [n, value(n)]));
    const { endpoint, email, whatsapp } = form.dataset;
    const wa = `https://wa.me/${whatsapp}?text=${encodeURIComponent(text(d))}`;

    if (!endpoint) {
      // No backend connected: hand over to the visitor's own apps and say so plainly.
      const mail = `mailto:${email}?subject=${encodeURIComponent(`New brief from ${d.company}`)}&body=${encodeURIComponent(text(d))}`;
      cake?.party();
      say('handoff', `<h3>One last step: press send.</h3><p>We’ve written your brief into an email to ${email}. Send it from your email app and it’s with us. Nothing opened? Use one of these.</p><p class="form__alts"><a href="${mail.replace(/"/g, '%22')}">Open the email again</a><a href="${wa}" target="_blank" rel="noopener">Send it on WhatsApp</a><button type="button" data-copy>Copy the brief</button></p>`);
      status.querySelector('[data-copy]').addEventListener('click', async (ev) => {
        try { await navigator.clipboard.writeText(text(d)); ev.target.textContent = 'Copied'; } catch { ev.target.textContent = 'Couldn’t copy. Try WhatsApp.'; }
      });
      location.href = mail;
      return;
    }
    submit.disabled = true; label.textContent = 'Sending';
    try {
      const r = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ ...d, need: d.need.join(', '), page: location.pathname }) });
      if (!r.ok) throw new Error(String(r.status));
      cake?.party(); form.reset(); touched.clear();
      tally.textContent = 'Order received.';
      say('good', `<h3>Order received.</h3><p>Your brief is with the team. We’ll reply by email.</p>`);
    } catch {
      say('bad', `<h3>That didn’t send.</h3><p>Nothing you wrote is lost. Try again, or send the same brief another way.</p><p class="form__alts"><a href="${wa}" target="_blank" rel="noopener">Send it on WhatsApp</a><a href="mailto:${email}">Email us</a></p>`);
    } finally { submit.disabled = false; label.textContent = idle; }
  });

  // "Talk to Studios" style links tick the matching box on the way down.
  document.addEventListener('click', (e) => {
    const need = e.target.closest('[data-need]')?.dataset.need;
    const box = need && form.querySelector(`[name="need"][value="${need}"]`);
    if (box && !box.checked) { box.checked = true; count(); }
  });
  count();
}
