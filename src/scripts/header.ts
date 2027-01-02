// Marks the section that crosses the upper part of the screen, and closes the menu after a choice
const menu = document.getElementById('menu')!;
const link = (id: string) => menu.querySelector(`a[href="/#${id}"]`);

const io = new IntersectionObserver((list) => {
  for (const e of list) {
    if (e.isIntersecting) link(e.target.id)?.setAttribute('aria-current', 'true');
    else link(e.target.id)?.removeAttribute('aria-current');
  }
}, { rootMargin: '-40% 0px -59% 0px' });
document.querySelectorAll('section[id]').forEach((el) => io.observe(el));

menu.addEventListener('click', (e) => {
  if ((e.target as Element).closest('a') && menu.matches(':popover-open')) menu.hidePopover();
});
// on a wide screen the links stand in the bar, an open menu would stay above the page
matchMedia('(min-width:1001px)').addEventListener('change', (e) => { if (e.matches && menu.matches(':popover-open')) menu.hidePopover(); });

// One main button at a time: the header steps back while another one to the same address is in view. Pages without
// another one keep the header as it is
const nav = menu.parentElement!, button = menu.querySelector<HTMLAnchorElement>('.btn')!, main = [...document.querySelectorAll<HTMLAnchorElement>('main a.btn')].filter((a) => a.href === button.href);
const inView = new Set<Element>();
const watch = new IntersectionObserver((list) => {
  for (const e of list) if (e.isIntersecting) inView.add(e.target); else inView.delete(e.target);
  nav.dataset.main = inView.size ? 'seen' : 'gone';
}, { rootMargin: '-64px 0px 0px', threshold: 0.5 });
for (const a of main) watch.observe(a);
const end = (el: HTMLElement) => el.offsetLeft + el.offsetWidth;
// the links take the room of the button while it is away
new ResizeObserver(() => {
  nav.style.setProperty('--by', `${end(button) - end(button.previousElementSibling as HTMLElement)}px`);
}).observe(button);
setTimeout(() => { nav.dataset.live = ''; }, 400);
