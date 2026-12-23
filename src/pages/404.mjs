import { button, stretch } from '../components.mjs';
export default {
  title: 'Page not found | Cheesecake Digital',
  description: 'That page is gone. Head back to the Cheesecake Digital homepage.',
  noindex: true,
  body: `
<section class="page-hero page-hero--cake" data-theme="butter" data-cake-scene="crumbs">
  <div class="wrap page-hero__split">
    <div>
      <h1 class="display display--xl" data-settle>Somebody ate this page.</h1>
      <p class="lede">The link is broken or the page has moved. Everything else is still on the table.</p>
      <div class="actions">${button('Back to the homepage', 'index.html', 'ink')}${stretch('See our work', 'work.html', 'data-underline')}</div>
    </div>
    <div class="cake-anchor" data-cake="crumbs"></div>
  </div>
</section>`,
};
