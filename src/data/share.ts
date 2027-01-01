// Words of the two pictures visitors can make: the share card and the schedule as an image
import { EVENT } from './event';

// The first one is open at the start
export const DESIGNS = { dots: 'Dots', globe: 'Globe', baku: 'Baku', lineup: 'Line-up', photo: 'Photo', ticket: 'Ticket', count: 'Countdown', invite: 'Invite' };
export const COLOURS = { orange: 'Orange', black: 'Black', grey: 'Grey' };
export const SHAPES = { post: 'Post', story: 'Story' };
export type Design = keyof typeof DESIGNS;
export type Colour = keyof typeof COLOURS;
export type Shape = keyof typeof SHAPES;

export const CARD = {
  title: 'Tell people you’re coming',
  lead: 'Type your name, choose a design and share it as a post or a story.',
  name: 'Your name', nameEx: 'For example, Aysel Quliyeva', friend: 'Who are you inviting?', friendEx: 'Your friend’s name',
  photo: 'Add your photo', photo2: 'Change the photo', move: 'Move the photo', bad: 'That image did not open. Choose a JPG or PNG.',
  verb: 'Text', colour: 'Colour', shape: 'Size', design: 'Choose a design',
  verbs: ['I’m going', 'I’m speaking', 'I’m organising'],
  share: 'Share the card', save: 'Download the card', copy: 'Copy the image',
  saved: 'The card is in your downloads.', copied: 'Copied. Paste it into your post.', shared: 'Done.',
  empty: 'Write your name first, it goes on the card.',
  broken: 'Your browser could not make the image.', failed: 'The card did not load. Check your internet and reload the page.',
  note: 'The card is made on your device. We do not upload your name or photo. It is not a registration.',
  alt: 'Your card',
  // a line under the designs, for the ones that need it
  hints: { ticket: 'The pattern is woven from your name. Nobody else has the same one.', lineup: 'It shows your plan from the schedule. Without a plan it shows the main sessions.', photo: 'No photo? Your initials look good too.' } as Partial<Record<Design, string>>,
  // on the card itself
  you: 'Your Name', ticket: ['Date', 'Venue', 'Organiser'], organiser: 'AWS SBG at OYU', qr: 'Schedule online', pal: 'My friend', come: ['come', 'with me'], mine: 'My line-up', all: 'The line-up',
};

/** The words after the number of days */
export const daysText = (n: number) =>
  EVENT.date ? (n === 0 ? 'days left, we meet today' : n === 1 ? 'day until we meet' : 'days until we meet') : n === 1 ? 'day until April' : 'days until April';

export const IMAGE = {
  title: 'Save as an image', close: 'Close', which: 'What to save', full: 'Full schedule', shape: 'Size',
  share: 'Share', save: 'Download the image', alt: 'Your schedule as an image', saved: 'The image is in your downloads.',
  broken: 'The image did not load. Check your internet, then close this and open it again.',
  allDay: 'All day', until: 'until',
};
