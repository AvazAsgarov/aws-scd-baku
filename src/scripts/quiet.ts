// Heavy work waits until the page stands still, so scrolling never stops for it.
const PAUSE = 150;
let moved = -PAUSE;
addEventListener('scroll', () => { moved = performance.now(); }, { passive: true });

export const still = () => performance.now() - moved >= PAUSE;
export const quiet = async () => { while (!still()) await new Promise((go) => { setTimeout(go, PAUSE); }); };

/** Until the browser has nothing better to do */
export const pause = () => new Promise<void>((go) => { if ('requestIdleCallback' in window) requestIdleCallback(() => go(), { timeout: 300 }); else setTimeout(go); });
let line = Promise.resolve();
/** One piece of work for each pause. Several sections want to set up in the same frame, together that would be a stutter */
export const turn = (job: () => void) => { line = line.then(pause); line.then(job); };
