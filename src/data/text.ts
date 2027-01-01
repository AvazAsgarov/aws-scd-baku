// All wording on the site, except the venue (venue.ts), the schedule (schedule.ts) and the share card (share.ts).
import { EVENT, midnight, TARGET } from './event';
import { VENUE } from './venue';

const open = Boolean(EVENT.registerUrl);
const baku = (format: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('en-GB', { ...format, timeZone: 'Asia/Baku' }).format(midnight(TARGET));
const MONTH = baku({ month: 'long' });
/** How speakers and companies write to us. The sentence beside each button says it, the button says what for */
const where = EVENT.contactEmail ? 'by email' : 'on Instagram';

export const T = {
  host: VENUE.host,
  address: VENUE.address,
  // Title and description for search engines and link previews
  title: 'AWS Student Community Day Baku, Odlar Yurdu University',
  desc: (day: string) => `AWS Student Community Day is a free day about cloud, AI and your first job, run by students at Odlar Yurdu University in Baku. ${day}.`,
  skip: 'Skip to content',
  // The main button, the same everywhere
  join: open ? 'Register' : EVENT.date ? 'Follow on Luhive' : 'Get the date on Luhive',
  // beside the button at the top, until registration opens
  soon: 'Luhive is our event page. Registration opens there soon.',
  nav: {
    label: 'Main menu', open: 'Menu', close: 'Close',
    links: { schedule: 'Schedule', speakers: 'Speakers', sponsors: 'Sponsors', venue: 'Venue', faq: 'FAQ', card: 'Your card' },
  },
  hero: {
    topic: 'A free day about cloud, AI and your first job',
    month: 'April 2027', tba: 'exact day soon',
    city: 'Baku skyline: Ismailiyya Palace, Maiden Tower, Flame Towers and Heydar Aliyev Center',
    globe: 'Globe with lines from Baku to AWS regions around the world',
    here: 'Baku, we are here', pause: 'Pause the globe', play: 'Spin the globe',
    flames: 'Light up the Flame Towers', by: 'Organised by Odlar Yurdu University, OYU Startup and Incubation Center and the AWS Student Builder Group at OYU',
  },
  about: {
    big: 'Run by students, for students of any university and any level.',
    facts: [
      ['Three halls', 'One for talks, one for the workshop, one for stands and coffee.'],
      ['Things to build', 'A site that goes online, or an AI assistant that knows your files.'],
      ['People to ask', 'Companies and graduates take your questions on the panel.'],
    ],
  },
  prog: {
    title: 'Schedule', draft: 'Draft times. They can still change.',
    image: 'Save as an image', failed: 'Could not load, try again',
    filter: 'Show one hall', all: 'All', list: 'Sessions. Press one to add it to your plan', to: 'to', now: 'on now',
    pair: 'Two at the same time, choose one', swap: 'Swap', learn: 'You will learn',
    plan: 'My plan', empty: 'Press what you want to come to. It is saved here, on your device.',
    added: 'Added: #', removed: 'Removed: #', swapped: '# replaced @, they are at the same time.', cleared: 'Your plan is empty',
    show: 'Show', hide: 'Hide', share: 'Save as an image', copy: 'Copy', copied: 'Copied', copyFailed: 'Could not copy', calendar: 'Add to calendar', clear: 'Clear', undo: 'Undo', back: 'Your plan is back',
  },
  come: {
    title: 'Come for one talk or the whole day',
  },
  // The countdown. # is the date or the number. Without JavaScript only `plain` is there
  count: {
    day: EVENT.date ? ['day until we meet', 'days until we meet'] : [`day until ${MONTH}`, `days until ${MONTH}`],
    // after the date at the top of the page: "April 2027, # days away"
    hero: [EVENT.date ? 'tomorrow' : '1 day away', '# days away', 'today'],
    plain: EVENT.date ? 'We meet on #' : 'We meet in #',
    note: EVENT.date ? 'We meet on #.' : `We count to ${baku({ day: 'numeric', month: 'long' })} for now. When the exact day is set, we count to that.`,
    // the word at the end of the line of days
    end: EVENT.date ? baku({ day: 'numeric', month: 'long' }) : MONTH,
    clock: 'The line moves up at midnight in Baku, in',
    run: `Run to ${MONTH}`,
    // the count is at zero
    now: EVENT.date ? 'We meet today' : 'This is the month',
    nowNote: EVENT.date ? 'The line is over. Come in.' : 'The exact day is still coming.',
    over: 'Thank you for coming', overNote: 'We met on #.',
  },
  spk: {
    title: 'Speakers', soon: 'Topic coming soon',
    call: 'Want to speak or show your project?', callText: `Write to us ${where} and say what it is about.`, button: 'Offer a talk',
  },
  sp: {
    title: 'Sponsors', cta: 'Meet your future colleagues',
    ask: `We expect 200+ students. Take one of these or all four, and write to us ${where}.`, button: 'Become a sponsor',
    // drawn in dots
    next: 'WHO IS NEXT?', nextText: 'More sponsors will be announced. Your company can be one of them.',
    offer: [
      ['Stand', 'Talk to students face to face all day'],
      ['Workshop', 'Let students try your technology'],
      ['Stage', 'Speak at the opening and on the panel'],
      ['Logo', 'On the site, the stage, the badges and our posts'],
    ],
  },
  faq: {
    title: 'Got a question?',
    list: [
      ['Is it free?', 'Yes. There is nothing to pay.'],
      ['Can I come from another university?', 'Yes. Students of every university are welcome.'],
      ['Do I need to know how to code?', 'No. The cloud and career talks are for complete beginners. For the workshop, being able to read simple code is enough.'],
      ['What should I bring?', 'If you join the workshop, a laptop and a charger. If not, you don’t need anything.'],
      ['Do I have to stay until the end?', 'No. Come to what interests you and leave when you want.'],
      ['What about registration?', open
        ? 'It is open. Press “Register” on this page.'
        : EVENT.date ? 'It is not open yet. We will post the link here and on Luhive.'
        : 'It is not open yet, because we are still settling the day in April. We will post both here and on Luhive.'],
    ],
  },
  last: ['See you in April', 'Bring a friend.'],
  foot: { label: 'Footer menu', top: 'Back to top', by: 'Website by Şıxı İbrahimov and Avaz Asgarov' },
  lost: {
    code: '404', title: 'This region does not exist',
    text: 'Neither does az-baku-1, but we are working on that one.', home: 'Back to the home page',
  },
  rules: {
    title: 'Code of conduct', desc: 'How we treat each other at AWS Student Community Day at Odlar Yurdu University in Baku: guests, speakers, sponsors and organisers.',
    lead: 'It applies to everyone: guests, speakers, sponsors and us.',
    list: [
      ['Speak with respect', 'Don’t put anyone down for their age, gender, looks, language, religion or how much they know.'],
      ['Ask before you post', 'If you want to share a close-up photo of someone, get their permission first.'],
      ['No means no', 'If someone does not want to keep talking, don’t insist.'],
      ['Ask questions', 'There are no stupid questions. When someone asks one, don’t laugh, help.'],
      ['Tell us if something is wrong', 'If something bothers you, or you see that someone else is uncomfortable, go to an organiser with a badge. We will help.'],
    ],
    end: 'If someone breaks a rule, we warn them first. If they do it again, we ask them to leave.', home: 'Home page',
  },
};

/** Where the two kinds of buttons lead */
export const LINKS = {
  join: EVENT.registerUrl || EVENT.luhive,
  contact: EVENT.contactEmail ? `mailto:${EVENT.contactEmail}` : EVENT.instagramMessage,
};

export const dateText = () =>
  EVENT.date
    ? new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Baku' }).format(Date.parse(`${EVENT.date}T12:00:00+04:00`))
    : T.hero.month;
