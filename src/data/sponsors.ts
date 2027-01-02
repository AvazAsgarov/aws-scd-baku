// To add a sponsor: put a logo with a transparent background into public/logo/ and add a line here.
// `name` is only for logos that do not contain the name. w and h are the logo's own size:
// the page uses their proportions to give every logo the same weight, so crop empty space around the logo.
export type Sponsor = { logo: string; alt: string; w: number; h: number; name?: string; url?: string };

export const SPONSORS: Sponsor[] = [
  { logo: 'luhive.svg', alt: 'Luhive', w: 94, h: 19, url: 'https://luhive.com' },
  { logo: 'replit.svg', alt: '', w: 80, h: 96, name: 'Replit Baku' },
  { logo: 'asc.svg', alt: 'Azerbaijan Startup Community', w: 626, h: 306 },
];
