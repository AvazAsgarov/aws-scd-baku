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
