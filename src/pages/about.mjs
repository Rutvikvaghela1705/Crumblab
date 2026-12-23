import { STEPS } from '../site.mjs';
import { button, stretch } from '../components.mjs';

export default {
  title: 'About | Cheesecake Digital',
  description: 'Cheesecake Digital is a creator-led agency in Surat that puts real people at the centre of every campaign and uses AI to make them faster.',
  bg: 'pink',
  contactCopy: { title: 'Pull up a chair.', text: 'Tell us what you’re working on. We’ll bring the questions, and probably dessert.' },
  body: `
<section class="page-hero page-hero--cake" data-theme="pink" data-cake-scene="about">
  <div class="wrap page-hero__split">
    <div>
      <h1 class="display display--xl" data-settle>We’re in it for the craft. And the cake.</h1>
      <p class="lede">Cheesecake Digital is a creator-led marketing agency in Surat, Gujarat. We build distribution systems that generate attention and sales. In plainer words: we make things people want to watch, and make sure the right people watch them.</p>
    </div>
    <div class="cake-anchor" data-cake="about"></div>
  </div>
</section>

<section class="belief cut" data-theme="ink" data-cut aria-labelledby="belief-title">
  <div class="wrap">
    <h2 class="statement" id="belief-title" data-fill>Creativity and craft still matter. AI is a tool, not a replacement. And the best marketing is something you’d watch even if nobody paid to show it to you.</h2>
  </div>
  <div class="belief__strip" aria-hidden="true">
    ${['aarka-eyewear', 'showreel', 'now-in-mumbai', 'brunbae-atmosphere'].map((id) => `<figure data-drift><img src="assets/img/posters/${id}.webp" alt="" loading="lazy"></figure>`).join('')}
  </div>
</section>

<section class="why" data-theme="white" aria-labelledby="habits-title">
  <div class="wrap">
    <h2 class="display" id="habits-title" data-settle>House rules.</h2>
    <dl class="menu-list">
      <div data-rise><dt>Idea before camera</dt><dd>A good idea shot on a phone beats a dull one shot on a crane. You sign off the script and storyboard before we film a frame.</dd></div>
      <div data-rise><dt>Entertain first</dt><dd>If the brand disappeared, would anyone still watch? That’s the first question we ask of everything we make.</dd></div>
      <div data-rise><dt>Say it plainly</dt><dd>You’ll hear what worked, what didn’t and what it cost, in words you don’t need to decode.</dd></div>
      <div data-rise><dt>Practise in public</dt><dd>We run our own pages with the same playbook we give clients, so we learn on our own audience first.</dd></div>
    </dl>
  </div>
</section>

<section class="steps" data-theme="butter" aria-labelledby="steps-title">
  <div class="wrap steps__grid">
    <h2 class="display" id="steps-title" data-settle>From taste test to seconds.</h2>
    <ol>${STEPS.map((s) => `<li data-rise><h3>${s.name}</h3><p>${s.text}</p></li>`).join('')}</ol>
  </div>
</section>

<section class="join" data-theme="berry" aria-labelledby="join-title">
  <div class="wrap">
    <h2 class="display" id="join-title" data-settle>There’s room in the kitchen.</h2>
    <p class="lede">Editors, creators, strategists and builders who want to do the best work of their career: we’d like to meet you.</p>
    ${button('See open roles', 'careers.html', 'white')}
  </div>
</section>`,
};
