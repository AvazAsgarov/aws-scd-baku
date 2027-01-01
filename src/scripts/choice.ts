/** A group of buttons where one is pressed. Returns a function that presses one from code */
export function choice(group: HTMLElement, changed: (value: string) => void) {
  const set = (value: string) => group.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.value === value)));
  group.addEventListener('click', (e) => {
    const b = (e.target as Element).closest('button');
    if (b && b.getAttribute('aria-pressed') !== 'true') { set(b.value); changed(b.value); }
  });
  return set;
}
