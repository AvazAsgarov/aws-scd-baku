// Confirmed speakers only.
// topic: the title of the talk. Without it the page says that the topic comes soon.
// photo: a file in public/, portrait, about 600 px wide. Without it the page draws the initials in dots.
export type Speaker = { name: string; role: string; topic?: string; photo?: string; link?: string };

export const SPEAKERS: Speaker[] = [
  {
    name: 'Avaz Asgarov',
    role: 'AI engineer',
    photo: '/spikerler/avaz-asgarov.avif',
    link: 'https://www.linkedin.com/in/avaz-asgarov/',
  },
];
