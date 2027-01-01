// The schedule. Everything about it is in this file: halls, times, names and descriptions.
// The timetable, the phone list, "My plan", the image and the calendar file all follow it.
//
// To change a time, change `from` and `to` (always five characters: '09:05', not '9:05').
// To add a session, copy a line and give it a new `id`. To remove one, delete its line.
// A mistake (a wrong time, two sessions in one hall at once) stops the build and says which line it is.
import type { Icon } from '@/lib/icons';

/** While this is true, the page and the images say that the times can still change */
export const DRAFT = true;

export const HALLS = {
  main: { name: 'Main hall', text: 'Talks, the panel and student projects' },
  workshop: { name: 'Workshop', text: 'Bring your laptop' },
  second: { name: 'Second hall', text: 'Stands, coffee, company people' },
};
export type Hall = keyof typeof HALLS;

export type Session = {
  /** Visitors' saved plans use it, so do not change it later */
  id: string;
  from: string;
  to: string;
  hall: Hall;
  /** Nothing else happens then: it takes the whole width of the timetable */
  everyone?: boolean;
  /** Open for hours, people come and go: it never clashes with another session */
  open?: boolean;
  /** A dot picture from lib/icons.ts */
  icon: Icon;
  name: string;
  text: string;
  /** Shown for the session you look at */
  learn?: string[];
};

// In the order of the day
export const SCHEDULE: Session[] = [
  { id: 'reg', from: '09:00', to: '10:00', hall: 'second', everyone: true, icon: 'badge', name: 'Registration', text: 'Get your badge, have a coffee, meet people' },
  { id: 'open', from: '10:00', to: '10:20', hall: 'main', icon: 'sun', name: 'Opening', text: 'A quick hello and we start' },
  { id: 'net', from: '10:00', to: '17:30', hall: 'second', open: true, icon: 'people', name: 'Networking', text: 'Sit down, talk, see the stands. Come and go as you like' },
  { id: 'key', from: '10:20', to: '11:00', hall: 'main', icon: 'mic', name: 'Keynote', text: 'What students can do with cloud and AI' },
  { id: 'cloud', from: '11:10', to: '12:30', hall: 'main', icon: 'cloud', name: 'Your first AWS project', text: 'We open an account and put a site online',
    learn: ['Opening an AWS account safely', 'Putting your site on S3', 'Seeing where the money goes'] },
  { id: 'ws1', from: '11:10', to: '12:30', hall: 'workshop', icon: 'chat', name: 'Amazon Bedrock workshop', text: 'You build an AI assistant that knows your files. Group 1',
    learn: ['Picking the right model', 'Getting answers from your own files', 'Building a simple agent'] },
  { id: 'lunch', from: '12:30', to: '13:30', hall: 'second', everyone: true, icon: 'cup', name: 'Lunch', text: 'Food and a chat' },
  { id: 'sls', from: '13:30', to: '14:50', hall: 'main', icon: 'loop', name: 'Serverless and CI/CD', text: 'You push the code, the site updates itself',
    learn: ['Writing an API with Lambda', 'Making deploys automatic', 'Checking the logs when something breaks'] },
  { id: 'ws2', from: '13:30', to: '14:50', hall: 'workshop', icon: 'chat', name: 'Amazon Bedrock workshop', text: 'The morning workshop again. Group 2' },
  { id: 'light', from: '15:00', to: '15:50', hall: 'main', icon: 'bolt', name: 'Lightning talks', text: 'Students show their projects, 7 minutes each' },
  { id: 'panel', from: '16:00', to: '17:00', hall: 'main', icon: 'steps', name: 'Panel: your first job', text: 'Companies and graduates talk, you ask questions',
    learn: ['Showing a project well on your CV', 'Knowing which certificate you need', 'Finding your first user'] },
  { id: 'end', from: '17:00', to: '17:30', hall: 'main', icon: 'flames', name: 'Closing', text: 'We say goodbye, then more chat in the second hall' },
];

/** '10:20' is 620 */
export const minutes = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3));
const overlap = (a: Session, b: Session) => a.from < b.to && b.from < a.to;
/** Sessions that cannot be in one plan together with `s` */
export const clashes = (s: Session) => (s.open ? [] : SCHEDULE.filter((o) => o.id !== s.id && !o.open && overlap(s, o)));

/** Runs in the build, so that a typing mistake never reaches the site */
export function check() {
  const wrong = (s: Session, what: string) => { throw new Error(`src/data/schedule.ts, "${s.name}" (${s.id}): ${what}`); };
  SCHEDULE.forEach((s, i) => {
    for (const time of [s.from, s.to]) if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) wrong(s, `"${time}" is not a time. Write it like 09:30`);
    if (s.from >= s.to) wrong(s, `it ends at ${s.to}, before it starts`);
    if (i && SCHEDULE[i - 1].from > s.from) wrong(s, 'it starts before the session above it. Keep the order of the day');
    if (SCHEDULE.some((o) => o !== s && o.id === s.id)) wrong(s, 'another session has the same id');
    const same = clashes(s).find((o) => o.hall === s.hall || o.everyone);
    if (same) wrong(s, `it is at the same time as "${same.name}", ${same.everyone ? 'which is for everyone' : 'in the same hall'}`);
  });
}
