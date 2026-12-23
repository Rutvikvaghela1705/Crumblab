// All business facts and content that repeats live here. Edit once, rebuild.
export const SITE = {
  origin: 'https://www.cheesecakedigital.in',
  name: 'Cheesecake Digital',
  email: 'partnerships@cheesecakedigital.in',
  hrEmail: 'hr@cheesecakedigital.in',
  phone: '+91 99745 43555',
  whatsapp: '919974543555',
  // Paste a form endpoint here (Formspree, Web3Forms, your own API). It must accept a
  // JSON POST and answer 2xx. While empty, the form hands the brief to the visitor's
  // own email app or WhatsApp and says so.
  formEndpoint: '',
  blog: 'https://www.cheesecakedigital.in/blog',
  social: [
    ['Instagram', 'https://www.instagram.com/cheesecakedigital'],
    ['LinkedIn', 'https://www.linkedin.com/company/cheesecake-digital/'],
    ['YouTube', 'https://www.youtube.com/@cheesecakedigital'],
    ['Facebook', 'https://www.facebook.com/cheesecakedigital'],
  ],
};

export const NAV = [
  ['Work', 'work.html'],
  ['Services', 'services.html'],
  ['About', 'about.html'],
  ['Careers', 'careers.html'],
];

// id = file name in assets/media and assets/img/posters
export const FILMS = [
  { id: 'aarka-eyewear', client: 'AARKA', title: 'Eyewear ad', type: 'AI digital film', tone: '#8f0f14',
    text: 'One pair of frames, two moods. Red room, white room, and nothing on screen to distract from the glasses.' },
  { id: 'now-in-mumbai', client: 'Now in Mumbai', title: 'City launch film', type: 'AI brand film', tone: '#8c2f22',
    text: 'A burger hops on a train in Navsari and steps off in Mumbai. A city launch told in fifteen seconds.' },
  { id: 'brunbae-sweet-seduction', client: 'brunbae', title: 'Sweet Seduction', type: 'AI product film', tone: '#7b4a2c',
    text: 'Golden hour, a red telephone and a long look to camera. A product film that sells the feeling first.' },
  { id: 'fragrance-reveal', client: 'Fragrance reveal', title: 'Two bottles, one spotlight', type: 'AI product film', tone: '#4a1c26',
    text: 'Two bottles lift off a mirror-black stage. Eight seconds, built to loop.' },
  { id: 'brunbae-atmosphere', client: 'brunbae', title: 'Atmosphere', type: 'AI mood film', tone: '#16243f',
    text: 'Forest, lake, moonlight. A fragrance film that moves like a half-remembered dream.' },
];

// Figures carried over from the client's own preview, dated 14 October 2026.
export const PAGES = [
  { name: 'Hidden Trip', followers: '270K+', ig: '66.95M', yt: '3.97M', url: 'https://www.instagram.com/hiddentrip.in', size: 'xl' },
  { name: 'TezScroll', followers: '204.8K', ig: '29.93M', yt: '13.9M', url: 'https://www.instagram.com/tezscroll', size: 'l' },
  { name: 'The Growth Fever', followers: '114.4K', ig: '8.97M', yt: '84.2K', url: 'https://www.instagram.com/thegrowthfever', size: 'm' },
  { name: 'Cinema Circus', followers: '7.4K', ig: '4.68M', yt: '174K', url: null, size: 's' },
];

export const CLIENTS = [
  ['18', 'KFC'], ['05', 'Gillette'], ['02', 'Swiggy Instamart'], ['04', 'Garnier Men'], ['22', 'Wow! Momo'], ['29', 'Atomberg'],
  ['01', 'Lotto'], ['19', 'Pocket FM'], ['32', 'Angel One'], ['13', 'CMF by Nothing'], ['21', 'Pintola'], ['03', 'Truemeds'],
  ['20', 'brunbae'], ['38', 'AARKA'], ['11', 'Stable Money'], ['34', 'QuackQuack'], ['26', 'Mrucha Beauty'], ['08', "Café Ajay's"],
  ['14', 'Kitchen Xpress'], ['12', 'Twogether'], ['23', 'Avimee Herbal'], ['36', 'Wellopia'], ['45', 'Seeds'], ['40', 'Freshna'],
  ['30', 'FIKN'], ['28', 'Sanwaree'], ['06', 'ZIRO9'], ['10', 'Powerex'], ['53', 'Golers'], ['59', 'JD Fresh'],
  ['09', 'Fast Ticket'], ['31', 'Vassio'], ['46', 'Green Gainz'], ['39', 'Amrapali Emporio'], ['55', 'Celloraa'], ['50', 'Metaman'],
];

export const STEPS = [
  { name: 'Taste', text: 'We learn your business, your category and what your audience already chooses to watch. You hear plainly where the opportunity is, and where it isn’t.' },
  { name: 'Mix', text: 'Strategy, format, script and storyboard. You approve the idea on paper, before anyone picks up a camera.' },
  { name: 'Bake', text: 'Our crew shoots, edits, grades and scores it. AI joins in where it makes the work better or faster, and stays out where it doesn’t.' },
  { name: 'Serve', text: 'Every platform gets its own cut. We publish, talk back to the comments, and put media money behind the versions that earn it.' },
  { name: 'Seconds', text: 'We read the numbers with you in plain language, keep what worked, and start the next batch from there.' },
];

export const LAYERS = [
  { id: 'originals', part: 'The base', name: 'Originals', bg: 'pink',
    line: 'Shows, characters and pages your brand owns.',
    text: 'Most brands rent attention for a campaign, then it’s gone. We build something people follow: a world, a format, a reason to come back next week.',
    items: ['Brand IP and characters', 'Mini vertical series', 'Owned content pages'], cta: 'Discover Originals' },
  { id: 'studios', part: 'The filling', name: 'Studios', bg: 'ink',
    line: 'Films people actually finish.',
    text: 'Big-screen craft, real creators and AI production from the same crew. One team takes it from first idea to final export, so nothing gets lost on the way.',
    items: ['AI production', 'TV commercials', 'Digital films', 'UGC'], cta: 'Discover Studios' },
  { id: 'socials', part: 'The topping', name: 'Socials', bg: 'butter',
    line: 'The part everyone sees first.',
    text: 'Good work still needs to be found. We run the channels, the search, the site and the paid media that turn a viewer into a customer.',
    items: ['Branding', 'Web and SEO', 'Social media', 'Performance marketing'], cta: 'Discover Socials' },
];
