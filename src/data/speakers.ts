// Confirmed speakers only.
// topic: the title of the talk. Without it the page says that the topic comes soon.
// session: the id of the session in schedule.ts. The name then stands in the schedule too.
// photo: a file in public/, portrait, about 600 px wide. Without it the page draws the initials in dots.
// An .avif photo needs a .webp copy next to it, for browsers that cannot show AVIF.
export type Speaker = { name: string; role: string; topic?: string; session?: string; photo?: string; link?: string };

export const SPEAKERS: Speaker[] = [
  {
    name: 'Avaz Asgarov',
    role: 'AI engineer',
    photo: '/spikerler/avaz-asgarov.avif',
    link: 'https://www.linkedin.com/in/avaz-asgarov/',
  },
];
