// The two small games: all their words and every number that decides how hard they are.
// The words are written into the page by the components, the numbers go to the browser with the game.

/** "Keep Baku online", in the hero */
export const BAKU_TEXT = {
  start: 'Keep Baku online', failed: 'Could not load, try again',
  // for people who come from a shared link (#play)
  offer: 'Someone kept Baku online. Can you?', offerText: 'Every window is a server. They go dark, you tap them back on. It takes 20 seconds.',
  name: 'Game: keep Baku online', uptime: 'uptime', left: 'seconds left', close: 'End the game',
  hint: 'Tap the dark windows. Catch the cloud.',
  keys: 'Keyboard: Tab or arrows to a dark window, Space to light it. Esc ends the game.',
  auto: 'Auto Scaling: the city repairs itself.',
  window: 'Window', dark: 'Dark window', cloud: 'Catch the cloud',
  result: 'You kept Baku online #% of the time.',
  why: 'Servers fail all the time. Good systems recover by themselves. Come in April and learn how.',
  // the goal is said after a game, so that there is a reason for the next one
  goal: 'Reach 95% to light the Flame Towers.', won: 'The Flame Towers are lit for you.', best: 'Your best: #%.', record: 'A new best.',
  share: 'Share my result', again: 'Play again', back: 'Back to the page',
  shared: 'Done.', cancelled: 'Not shared.',
  saved: 'The image is in your downloads and the link is copied.', savedOnly: 'The image is in your downloads. The link to share:',
  broken: 'Your browser could not make the image. The link to share:',
  message: 'I kept Baku online #% of the time. Can you beat me?',
  poster: ['I kept Baku online', 'of the time', 'Can you beat me?'],
};
/** Times in ms */
export const BAKU = {
  length: 20000,
  /** The first failure, then the time between two failures at the start and at the end */
  first: 900, slow: 700, fast: 280,
  /** When a cloud comes, give or take `jitter`, how long it stays and how long its help lasts */
  clouds: [5000, 12000], jitter: 700, cross: 5000, auto: 3000,
  /** A failure during that help repairs itself after this time */
  heal: 260,
  /** Windows in the game, and the smallest touch area in px */
  windows: 24, touch: 44,
  /** From this uptime on the Flame Towers light up */
  win: 95,
};

/** The cloud on the 404 page */
export const WIND_TEXT = {
  start: 'Fly a cloud over Baku', failed: 'Could not load, try again',
  name: 'Game: a cloud in the wind of Baku. Hold Space or the screen to rise.',
  hint: 'Hold to rise, let go to sink', wind: ['Wind from above', 'Wind from below'], paused: 'Paused. Tap to go on',
  over: ['You passed # building.', 'You passed # buildings.'], best: 'Your best: #.', record: 'A new best.', again: 'Fly again', close: 'End the game',
};
/** Distances in units: the picture is always 300 high. Times in seconds */
export const WIND = {
  speed: 105, faster: 1.6, fastest: 185,
  /** Pull down, push up while you hold, and the jump of a short tap */
  sink: 330, lift: 470, tap: 70, limit: 175,
  /** Distance between buildings: at the start, then less for every building, down to the least */
  space: 250, closer: 4, least: 175,
  /** From this building on a grey cloud hangs over some of them, with this much room to pass */
  ceiling: 5, room: 150, tightest: 112,
  /** Wind: the first one, the time between two, how long it blows and how hard */
  gust: 7, every: 6, blow: 0.9, push: 150,
};
