// The dialog with the schedule as an image. Loaded on the first press of its button
import { IMAGE, type Shape } from '@/data/share';
import { INK, HOT, SIZES, fonts, logos, skyline } from '@/lib/art';
import { drawSchedule } from '@/lib/poster';
import { choice } from './choice';
import { canShare, png, save, share } from './give';

const box = document.querySelector<HTMLDialogElement>('#schedule dialog')!, cv = box.querySelector('canvas')!, go = box.querySelector<HTMLButtonElement>('[data-go]')!, note = box.querySelector('[role=status]')!;
const phone = canShare();
if (phone) go.textContent = IMAGE.share;
let what = 'all', shape: Shape = 'post', plan: string[] = [], file: File | undefined, turn = 0;

async function make() {
  const mine = ++turn;
  go.disabled = true; note.textContent = '';
  try {
    const [set, city] = await Promise.all([logos(), skyline('#ffffff', HOT, INK), fonts('Aa')]);
    if (mine !== turn) return; // something else was chosen meanwhile
    [cv.width, cv.height] = SIZES[shape];
    drawSchedule(cv.getContext('2d')!, shape, what, plan, city, set.white);
    const made = await png(cv, `aws-scd-${what === 'mine' ? 'my-plan' : 'schedule'}-${shape}.png`);
    if (mine !== turn) return;
    file = made; go.disabled = false;
  } catch { if (mine === turn) note.textContent = IMAGE.broken; }
}

const pick = choice(box.querySelector('[data-choice=what]')!, (v) => { what = v; make(); });
choice(box.querySelector('[data-choice=shape]')!, (v) => { shape = v as Shape; make(); });
box.addEventListener('click', (e) => { if (e.target === box || (e.target as Element).closest('[data-close]')) box.close(); });
go.addEventListener('click', async () => {
  if (!file) return;
  if (phone ? (await share(file)) === 'saved' : (save(file), true)) note.textContent = IMAGE.saved;
});

/** ids: the visitor's plan. With a plan the dialog starts with it */
export function open(ids: string[]) {
  plan = ids;
  what = ids.length ? 'mine' : 'all';
  pick(what);
  box.querySelector<HTMLElement>('[value=mine]')!.hidden = !ids.length;
  box.showModal();
  make();
}
