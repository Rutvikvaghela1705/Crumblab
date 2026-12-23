import { LAYERS } from '../site.mjs';
import { button, stretch } from '../components.mjs';

const CHAPTERS = {
  originals: { lead: 'Own something people follow.', items: [
    { name: 'Brand IP', text: 'Characters, shows and story worlds that belong to you and keep working long after launch. We start with who you’re talking to, then invent something worth their time.', gets: ['Audience and brand research', 'Concept, format and characters', 'Series bible and content roadmap', 'Pilot production and launch plan', 'Distribution on the platforms your audience uses'], best: 'Brands that want an asset of their own, not another ad.' },
    { name: 'Mini vertical series', text: 'Short episodes, shot vertical, each ending with a reason to tap the next. Your brand lives inside the story instead of interrupting it.', gets: ['Story, characters and episode outlines', 'Scripts built on hooks and cliffhangers', 'Casting, shooting and editing in vertical', 'Trailers and cut-downs'], best: 'Brands and creators who want an audience that returns for the next episode.' },
  ] },
  studios: { lead: 'Cinema craft, creator energy, AI muscle.', items: [
    { id: 'ai-production', name: 'AI production', text: 'We use AI the way a good studio uses a camera: as a tool, with taste behind it. Product films, digital ads, UGC-style ads and product photos, from first idea to final export.', gets: ['Concept, script and shot design', 'AI footage, graded and edited like any other film', 'Voiceover, music and sound design', 'Several hooks and sizes to test', 'Product photos for your site and marketplaces'], best: 'Brands that want premium films and visuals without a full shoot.' },
    { name: 'TV commercials', text: 'Full crew, full production, broadcast-ready. We handle the idea, the script, the shoot and the finish.', gets: ['Concept, script and storyboards', 'Direction, cinematography, casting and art', 'Studio or location shoot', 'Edit, colour, sound and VFX', 'Broadcast delivery plus digital cut-downs'], best: 'Launches, festive campaigns and moments that deserve a big screen.' },
    { name: 'Digital films', text: 'Made for YouTube, Instagram, OTT and your website. One shoot gives you several versions to test, so you find the winner fast and put money behind it.', gets: ['Platform-first concepts and scripts', 'Every aspect ratio and length from one shoot', 'Variations built for A/B testing', 'Subtitles, end cards and CTA versions'], best: 'Brands that run paid media and need video that holds up.' },
    { name: 'UGC', text: 'Real creators, real voices. We find the right ones, brief them properly and edit the footage into ads that fit the feed.', gets: ['Creator sourcing and briefing', 'Unboxings, demos, reviews and how-tos', 'Editing, captions and platform-ready exports', 'Usage rights sorted for you'], best: 'D2C and app brands that need trust-building content in volume.' },
  ] },
  socials: { lead: 'Stay visible. Keep selling.', items: [
    { name: 'Logo and brand identity', text: 'How your brand looks, sounds and behaves everywhere it shows up. We sort out the positioning first, then build the identity around it.', gets: ['Strategy and positioning', 'Logo suite, colours and typography', 'Tone of voice and messaging', 'Guidelines your whole team can follow'], best: 'Brands launching, repositioning or tired of looking inconsistent.' },
    { name: 'Web development', text: 'We build the site itself. Clean code, quick loading and the integrations you need, for a brand website or a custom platform.', gets: ['Website and web app development', 'Headless CMS and API integrations', 'Speed and performance tuning', 'Launch support and ongoing updates'], best: 'Brands that want it built properly the first time.' },
    { name: 'SEO and growth', text: 'We fix your site’s foundations, write content people actually search for and track what moves the numbers.', gets: ['Technical and on-page audit and fixes', 'Keyword research and content plan', 'Conversion rate optimisation', 'Analytics and monthly reporting'], best: 'Brands that want growth that outlasts the ad budget.' },
    { name: 'Social media management', text: 'We run your channels so you can run your business. Planning, design, copy, posting and talking back to your community.', gets: ['Platform strategy and monthly calendar', 'Posts, carousels, reels and stories', 'Community management', 'Monthly report with next steps'], best: 'Brands that want an active presence on Instagram, LinkedIn, YouTube and more.' },
    { name: 'Performance marketing', text: 'Paid media judged by sales. We plan, launch and keep improving campaigns on Meta, Google and YouTube.', gets: ['Funnel and campaign strategy', 'Ad creative and copy built for testing', 'Account set-up, audiences and tracking', 'Plain reporting on cost per lead, cost per sale and ROAS'], best: 'Brands ready to turn attention into leads and sales.' },
  ] },
};

export default {
  title: 'Services | Cheesecake Digital',
  description: 'Brand IP, mini series, TV and digital films, AI production, UGC, social media, SEO, web and performance marketing from one team.',
  contactCopy: { title: 'One slice, or the whole cake?', text: 'Tell us the problem. We’ll tell you which layers you need, and which you don’t.' },
  body: `
<section class="page-hero page-hero--cake" data-theme="butter" data-cake-scene="menu">
  <div class="wrap page-hero__split">
    <div>
      <h1 class="display display--xl" data-settle>What’s in the cake.</h1>
      <p class="lede">Three specialist teams, stacked into one agency. Come for a single layer or have us run the lot.</p>
      <ul class="jump">${LAYERS.map((l, i) => `<li><a href="#${l.id}" data-peek="${i}"><b>${l.name}</b><span>${l.line}</span></a></li>`).join('')}</ul>
    </div>
    <div class="cake-anchor" data-cake="menu"></div>
  </div>
</section>
${LAYERS.map((l) => `
<section class="chapter chapter--${l.bg}" id="${l.id}" data-theme="${l.bg}" aria-labelledby="${l.id}-title">
  <div class="wrap chapter__grid">
    <div class="chapter__side">
      <h2 class="display" id="${l.id}-title" data-settle>${l.name}</h2>
      <p class="lede">${CHAPTERS[l.id].lead} ${l.text}</p>
      ${button(`Talk to ${l.name}`, '#contact', l.bg === 'ink' ? 'butter' : 'ink', `data-need="${l.name}"`)}
    </div>
    <div class="chapter__list">
      ${CHAPTERS[l.id].items.map((s, i) => `
      <details class="dish" name="${l.id}"${s.id ? ` id="${s.id}"` : ''}${i === 0 ? ' open' : ''}>
        <summary><h3>${s.name}</h3><span class="dish__mark" aria-hidden="true"></span></summary>
        <div class="dish__body"><p class="dish__text">${s.text}</p><div><h4>What you get</h4><ul>${s.gets.map((g) => `<li>${g}</li>`).join('')}</ul></div><div><h4>Best for</h4><p>${s.best}</p></div></div>
      </details>`).join('')}
    </div>
  </div>
</section>`).join('')}`,
};
