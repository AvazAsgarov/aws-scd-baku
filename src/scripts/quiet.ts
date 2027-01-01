// Heavy work waits until the page stands still, so scrolling never stops for it.
const PAUSE = 150;
let moved = -PAUSE;
addEventListener('scroll', () => { moved = performance.now(); }, { passive: true });

export const still = () => performance.now() - moved >= PAUSE;
export const quiet = async () => { while (!still()) await new Promise((go) => { setTimeout(go, PAUSE); }); };
