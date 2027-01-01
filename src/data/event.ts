// Facts about the event. Wording lives in text.ts.
export const EVENT = {
  name: 'AWS Student Community Day',
  fullName: 'AWS Student Community Day Odlar Yurdu',
  short: 'AWS SCD Odlar Yurdu',
  // Fill in when the day is known: '2027-04-15'. The page then shows the day and counts down to it,
  // and search engines get the event data.
  date: '',
  // The address of this site, written only here. The canonical link, previews, sitemap and robots.txt take it from here
  url: 'https://aws-scd-oyu.vercel.app',
  // Fill in when registration opens. Every main button then says "Register" and opens this address.
  // While it is empty, the buttons lead to our Luhive page and say so.
  registerUrl: '',
  // Fill in when there is an address for speakers and companies. While it is empty, they write on Instagram.
  contactEmail: '',
  // Search Console gives this code. Filled in, every page carries the google-site-verification tag
  googleVerification: '',
  luhive: 'https://oyu.luhive.com',
  instagram: 'https://www.instagram.com/oyu.incubation/',
  instagramMessage: 'https://ig.me/m/oyu.incubation',
  repository: 'https://github.com/AvazAsgarov/aws-scd-baku',
};

/** Calendar days in Baku until `date`: 1 on the day before, 0 on the day itself, below 0 when it is over */
export const daysLeft = (date: string) => Math.ceil((Date.parse(`${date}T00:00:00+04:00`) - Date.now()) / 864e5);
