// The dot screen shows the chosen part of the day. A mouse chooses by pointing, the keyboard with the arrow
// keys, and on a phone the part that passes under the picture is chosen.
import { ICONS, type Icon } from '@/lib/icons';
import { dotField } from './dots';

const root = document.getElementById('programme')!;
const inputs = [...root.querySelectorAll<HTMLInputElement>('input')];
const picture = (i: HTMLInputElement) => ICONS[i.value as Icon];
const show = dotField(root.querySelector('canvas')!, { gap: (w, h) => Math.min(w / 52, h / 30), ink: '#ffffff', dim: '#3d4148', hot: '#fb8a1c' }, picture(inputs.find((i) => i.checked)!));
const choose = (i: HTMLInputElement) => { i.checked = true; show(picture(i)); };

for (const input of inputs) {
  const row = input.closest('li')!;
  input.addEventListener('change', () => choose(input));
  row.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse' && !input.checked) choose(input); });
}

const small = matchMedia('(max-width:820px)');
const io = new IntersectionObserver((list) => {
  const e = list.findLast((x) => x.isIntersecting);
  const input = e?.target.querySelector('input');
  if (small.matches && input && !input.checked) choose(input);
}, { rootMargin: '-42% 0px -57% 0px' });
root.querySelectorAll('li').forEach((row) => io.observe(row));
