// The schedule: the dot picture of the session you look at, and "My plan". A mouse looks by pointing, the keyboard by
// focus, and on a phone it is the session that passes under the picture. The image and the calendar file load on demand.
import { ICONS, type Icon } from '@/lib/icons';
import { choice } from './choice';
import { dotField } from './dots';

const KEY = 'scd-plan';
/** ms: how long a cleared plan can be brought back */
const UNDO = 7000;
const root = document.getElementById('schedule')!, list = root.querySelector('ol')!, plan = root.querySelector<HTMLElement>('.plan')!;
const cells = [...list.querySelectorAll<HTMLElement>('.cell')];
const button = (cell: HTMLElement) => cell.querySelector('button')!;
const name = (cell: HTMLElement) => button(cell).textContent!;

// --- the picture
let seen = list.querySelector<HTMLElement>('.cell.look')!;
const picture = (cell: HTMLElement) => ICONS[cell.dataset.icon as Icon];
const show = dotField(root.querySelector('canvas')!, { gap: (w, h) => Math.min(w / 46, h / 30), ink: '#ffffff', dim: '#3d4148', hot: '#fb8a1c' }, picture(seen));
const points = root.querySelector<HTMLElement>('.points')!, learn = new Map(cells.flatMap((c) => { const d = c.querySelector('details'); return d ? [[c.dataset.icon, d]] : []; }));
/** A session that is held twice has its points once, so the picture finds them */
const tell = (cell: HTMLElement) => {
  const d = learn.get(cell.dataset.icon), title = document.createElement('b');
  title.textContent = d?.firstElementChild!.textContent ?? '';
  points.replaceChildren(...(d ? [title, d.lastElementChild!.cloneNode(true)] : []));
};
// beside the timetable they are always open, for screen readers
const large = matchMedia('(min-width:1120px)'), unfold = () => { for (const d of learn.values()) d.open = large.matches; };
large.addEventListener('change', unfold); unfold(); tell(seen);
const look = (cell: HTMLElement) => {
  if (cell === seen) return;
  if (cell.dataset.icon !== seen.dataset.icon) show(picture(cell));
  seen = cell; tell(cell);
  for (const el of list.querySelectorAll('.look')) el.classList.remove('look');
  cell.classList.add('look');
  list.querySelector(`[data-time="${cell.dataset.from}"]`)!.classList.add('look');
};
const small = matchMedia('(max-width:820px)');
const passing = new IntersectionObserver((all) => {
  const e = all.findLast((x) => x.isIntersecting);
  if (small.matches && e) look(e.target as HTMLElement);
}, { rootMargin: '-42% 0px -57% 0px' });

// --- the plan
const [count] = plan.querySelectorAll<HTMLElement>('h3 span'), items = plan.querySelector('ul')!, status = plan.querySelector('[role=status]')!;
const say = plan.querySelector<HTMLElement>('.say')!, more = plan.querySelector<HTMLButtonElement>('.more')!;
let mine = new Set<string>();
try { mine = new Set(JSON.parse(localStorage.getItem(KEY) || '[]')); } catch { /* private mode or broken data: an empty plan */ }
const chosen = () => cells.filter((c) => mine.has(c.dataset.id!));

const draw = () => {
  const on = chosen(), busy = new Set(on.flatMap((c) => c.dataset.clash?.split(' ') ?? []));
  for (const c of cells) {
    const is = on.includes(c);
    c.classList.toggle('on', is);
    c.classList.toggle('clash', !is && busy.has(c.dataset.id!));
    button(c).setAttribute('aria-pressed', String(is));
  }
  count.textContent = String(on.length); count.hidden = !on.length;
  plan.toggleAttribute('data-empty', !on.length);
  items.replaceChildren(...on.map((c) => {
    const li = document.createElement('li'), time = document.createElement('b');
    time.textContent = c.dataset.from!; li.append(time, name(c));
    return li;
  }));
};
/** What "Clear" took away, while it can still be undone */
let lost: string[] = [], undo = 0;
const wipe = plan.querySelector<HTMLElement>('[data-do=clear]')!;
const final = () => {
  if (!undo) return;
  clearTimeout(undo); undo = 0;
  plan.removeAttribute('data-undo');
  [wipe.textContent, wipe.dataset.other] = [wipe.dataset.other!, wipe.textContent!];
};
/** loud: also shown in the plan, not only read out */
const keep = (text: string, loud = false) => {
  status.textContent = text; say.textContent = text; say.hidden = !loud;
  draw();
  try { localStorage.setItem(KEY, JSON.stringify([...mine])); } catch { /* the plan stays until the page closes */ }
  dispatchEvent(new Event('scd-plan')); // the line-up card shows it
};
const press = (cell: HTMLElement) => {
  final();
  const id = cell.dataset.id!, { added, removed, swapped } = plan.dataset;
  if (mine.delete(id)) return keep(removed!.replace('#', name(cell)));
  const out = chosen().filter((c) => cell.dataset.clash?.split(' ').includes(c.dataset.id!));
  for (const c of out) mine.delete(c.dataset.id!);
  mine.add(id);
  keep(out.length ? swapped!.replace('#', name(cell)).replace('@', out.map(name).join(', ')) : added!.replace('#', name(cell)), out.length > 0);
};
const open = (is: boolean) => {
  if (is === plan.hasAttribute('data-open')) return;
  plan.toggleAttribute('data-open', is); more.setAttribute('aria-expanded', String(is));
  [more.textContent, more.dataset.other] = [more.dataset.other!, more.textContent!];
};
// on a phone the open plan lies over the list and would hide what the keyboard is on
root.querySelector('.table')!.addEventListener('focusin', (e) => { if ((e.target as Element).matches(':focus-visible')) open(false); });
more.addEventListener('click', () => open(more.getAttribute('aria-expanded') === 'false'));

for (const cell of cells) {
  const b = button(cell);
  b.disabled = false;
  b.addEventListener('click', () => { press(cell); look(cell); });
  b.addEventListener('focus', () => look(cell));
  cell.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') look(cell); });
  passing.observe(cell);
}
draw();

/** Says something on a button for a moment */
const flash = (b: HTMLElement, text: string) => {
  const was = (b.dataset.was ??= b.textContent!);
  b.textContent = text; status.textContent = text;
  setTimeout(() => { b.textContent = was; }, 2000);
};
plan.addEventListener('click', async (e) => {
  const b = (e.target as Element).closest<HTMLElement>('[data-do]');
  if (!b) return;
  if (b === wipe && undo) { final(); mine = new Set(lost); keep(plan.dataset.back!); }
  else if (b === wipe) {
    lost = [...mine]; mine.clear(); keep(plan.dataset.cleared!, true);
    plan.setAttribute('data-undo', '');
    [wipe.textContent, wipe.dataset.other] = [wipe.dataset.other!, wipe.textContent!];
    // the button stays while the keyboard is on it
    const end = () => { if (wipe.matches(':focus-visible')) { undo = window.setTimeout(end, 1000); return; } final(); open(false); say.hidden = true; };
    undo = window.setTimeout(end, UNDO);
  } else if (b.dataset.do === 'copy') {
    const text = [root.dataset.name, ...chosen().map((c) => `${c.dataset.from} ${name(c)}${c.querySelector('.where')!.textContent}`), root.dataset.url].join('\n');
    navigator.clipboard.writeText(text).then(() => flash(b, b.dataset.done!), () => flash(b, b.dataset.failed!));
  } else import('./calendar').then((m) => m.save([...mine], root.dataset.date!, b.dataset.host!), () => flash(b, b.dataset.failed!));
});
for (const b of root.querySelectorAll<HTMLElement>('[data-image]'))
  b.addEventListener('click', () => { import('./schedule-image').then((m) => m.open([...mine]), () => flash(b, b.dataset.failed!)); });

choice(root.querySelector('[data-choice=hall]')!, (hall) => { if (hall === 'all') delete list.dataset.hall; else list.dataset.hall = hall; });

// --- on the day itself: what is on now
if (root.dataset.date) {
  const time = (c: HTMLElement, at: 'from' | 'to') => Date.parse(`${root.dataset.date}T${c.dataset[at]}:00+04:00`);
  const tick = () => { for (const c of cells) c.querySelector('em')!.hidden = !(Date.now() >= time(c, 'from') && Date.now() < time(c, 'to')); };
  tick(); setInterval(tick, 30000);
}
