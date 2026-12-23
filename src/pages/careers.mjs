import { SITE } from '../site.mjs';
import { button } from '../components.mjs';

const ROLES = ['Senior Video Editor', 'Video Editor', 'Junior Video Editor', 'Video Editing Intern'];
const mail = (r) => `mailto:${SITE.hrEmail}?subject=${encodeURIComponent(`Application: ${r}`)}&body=${encodeURIComponent(`Hi Cheesecake team,\n\nI'd like to apply for ${r}.\n\nPortfolio link: \nWhere I'm based: \nA bit about me: \n`)}`;

export default {
  title: 'Careers | Cheesecake Digital',
  description: 'Work at Cheesecake Digital. We’re hiring video editors at every level, in our Surat office and remote.',
  bg: 'white',
  contactCopy: { title: 'Here for the marketing, not the job?', text: 'That works too. Tell us the problem and we’ll tell you how we’d approach it.' },
  body: `
<section class="page-hero" data-theme="pink">
  <div class="wrap">
    <h1 class="display display--xl" data-settle>Come and cook with us.</h1>
    <div class="page-hero__row">
      <p class="lede">We move quickly, ask sharp questions and genuinely enjoy working together. Good vibes, big ideas and the occasional prank are all welcome.</p>
      ${button('See open roles', '#roles', 'ink')}
    </div>
  </div>
</section>

<section class="why" data-theme="white" aria-labelledby="perks-title">
  <div class="wrap">
    <h2 class="display" id="perks-title" data-settle>What it’s like in here.</h2>
    <dl class="menu-list">
      <div data-rise><dt>Cheese Saturday</dt><dd>Our signature Saturday. The whole team gets together to celebrate the week, share ideas and have fun.</dd></div>
      <div data-rise><dt>Promotion from within</dt><dd>Strong work gets noticed, and bigger roles go to our own people.</dd></div>
      <div data-rise><dt>Real briefs from day one</dt><dd>No mock projects. You work on live brands and your work goes out for real.</dd></div>
      <div data-rise><dt>Craft over shortcuts</dt><dd>AI is a tool in our kit. It never replaces taste, story or care.</dd></div>
      <div data-rise><dt>Learn out loud</dt><dd>Show your work early, get honest feedback and learn from people who do this every day.</dd></div>
    </dl>
  </div>
</section>

<section class="roles cut" id="roles" data-theme="ink" data-cut aria-labelledby="roles-title">
  <div class="wrap">
    <div class="roles__head"><h2 class="display" id="roles-title" data-settle>Open roles.</h2><p class="lede">We’re hiring video editors at every level, in our Surat office and remote. Applying opens an email to ${SITE.hrEmail}. Include a link to your work.</p></div>
    <ul>${ROLES.map((r) => `<li><a href="${mail(r)}"><span class="roles__name">${r}</span><span class="roles__meta">Surat or remote</span><span class="roles__go">Apply</span></a></li>`).join('')}</ul>
    <p class="roles__else">Don’t see your role? Write to <a href="mailto:${SITE.hrEmail}?subject=${encodeURIComponent('Hello from a future colleague')}">${SITE.hrEmail}</a> anyway.</p>
  </div>
</section>`,
};
