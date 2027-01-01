// All wording on the site, except the venue (venue.ts).
import type { Icon } from '@/lib/icons';
import { EVENT } from './event';
import { VENUE } from './venue';

const open = Boolean(EVENT.registerUrl);

/** One line of the programme. icon: a dot picture in lib/icons.ts */
type Part = { icon: Icon; name: string; text: string };
const part = (icon: Icon, name: string, text: string): Part => ({ icon, name, text });

export const T = {
  host: VENUE.host,
  address: VENUE.address,
  // Title and description for search engines and link previews
  title: 'AWS Student Community Day Baku, Odlar Yurdu University',
  desc: (day: string) => `AWS Student Community Day is a free day about cloud, AI and your first job, run by students at Odlar Yurdu University in Baku. ${day}.`,
  skip: 'Skip to content',
  // The main button, the same everywhere
  join: open ? 'Register' : EVENT.date ? 'Follow on Luhive' : 'Get the date on Luhive',
  soon: 'Registration opens soon',
  nav: {
    label: 'Main menu', open: 'Menu', close: 'Close',
    links: { programme: 'Programme', speakers: 'Speakers', sponsors: 'Sponsors', venue: 'Venue', faq: 'FAQ' },
  },
  hero: {
    month: 'April 2027', tba: 'exact date coming soon', free: 'Free', who: 'for all students',
    city: 'Baku skyline: Ismailiyya Palace, Maiden Tower, Flame Towers and Heydar Aliyev Center',
    globe: 'Globe with lines from Baku to AWS regions around the world',
    here: 'Baku, we are here', pause: 'Pause the globe', play: 'Spin the globe',
    flames: 'Light up the Flame Towers', by: 'Organised by Odlar Yurdu University, OYU Startup and Incubation Center and the AWS Student Builder Group at OYU',
  },
  about: {
    big: 'One day about cloud, AI and your first job, run by students for students.',
    facts: [
      ['Any university', 'You don’t have to study at Odlar Yurdu.'],
      ['Any level', 'Complete beginners are welcome.'],
      ['No ticket price', 'The whole day is free.'],
    ],
  },
  prog: {
    title: 'Preliminary programme',
    lead: 'This is our plan so far. Topics can still change, and we will add the times later.',
    pick: 'Choose a part of the day to see its picture',
    groups: [
      { name: 'Learn', list: [
        part('mic', 'Keynote', 'What students can do with cloud and AI'),
        part('cloud', 'Your first AWS project', 'We open an account and put a site online'),
        part('chat', 'Amazon Bedrock workshop', 'You build an AI assistant that knows your files. Bring a laptop'),
        part('loop', 'Serverless and CI/CD', 'You push the code, the site updates itself'),
      ] },
      { name: 'Meet', list: [
        part('bolt', 'Lightning talks', 'Students show their projects'),
        part('steps', 'Panel: your first job', 'Companies and graduates talk, you ask questions'),
        part('people', 'Networking', 'Stands, coffee and a chat'),
      ] },
    ],
  },
  come: {
    title: 'Come for one talk or the whole day',
    day: ['day until we meet', 'days until we meet'], today: 'We meet today',
  },
  spk: {
    title: 'Speakers', soon: 'Topic coming soon',
    call: 'Want to speak or show your project?', callText: 'Write to us and say what it is about.',
  },
  contact: EVENT.contactEmail ? 'Write to us' : 'Message us on Instagram',
  sp: {
    title: 'Sponsors', cta: 'Meet your future colleagues',
    ask: 'We expect 200+ students. Take one of these or all four.',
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
