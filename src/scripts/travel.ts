// Jumps inside the page. A short way is a smooth scroll. A long one would wake every section on its way,
// so the screen goes dark for a moment and the page is already there when it opens again.
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const OUT = 130, IN = 260;
let veil: HTMLElement | null = null;
/** Where the dark screen opens: another link can be pressed while it closes or opens */
let goal: HTMLElement, landed = false;

const arrive = (el: HTMLElement, behavior: ScrollBehavior) => {
  el.scrollIntoView({ behavior });
  // the keyboard goes on from here
  if (!el.matches('a[href], button, input')) el.tabIndex = -1;
  el.focus({ preventScroll: true });
};

/** Resolves when the page has arrived */
export async function travel(el: HTMLElement) {
  goal = el;
  if (veil) { if (landed) arrive(el, 'instant'); return; }
  const far = Math.abs(el.getBoundingClientRect().top - 64) > innerHeight * 1.5;
  if (calm.matches) return arrive(el, 'instant');
  if (!far) {
    arrive(el, 'smooth');
    return new Promise<void>((done) => { addEventListener('scrollend', () => done(), { once: true }); setTimeout(done, 1000); });
  }
  landed = false;
  veil = document.createElement('div');
  veil.style.cssText = 'position:fixed;inset:0;z-index:30;background:#131416;pointer-events:none';
  document.body.append(veil);
  await veil.animate({ opacity: [0, 1] }, { duration: OUT, easing: 'ease-in' }).finished;
  landed = true;
  arrive(goal, 'instant');
  // the first picture of the new place is drawn behind the dark screen
  await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
  await veil.animate({ opacity: [1, 0] }, { duration: IN, easing: 'ease-out', fill: 'forwards' }).finished;
  veil.remove(); veil = null;
}

addEventListener('click', (e) => {
  const a = (e.target as Element).closest?.<HTMLAnchorElement>('a[href*="#"]');
  if (!a || a.target || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
  if (a.origin !== location.origin || a.pathname !== location.pathname) return;
  const el = document.getElementById(a.hash.slice(1));
  if (!el) return;
  e.preventDefault();
  const hash = el.id === 'top' ? '' : a.hash;
  if (hash !== location.hash) history.pushState(null, '', location.pathname + location.search + hash);
  travel(el);
});
