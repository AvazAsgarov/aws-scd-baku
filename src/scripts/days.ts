// The number of days beside the date in the hero. It is counted in the browser, because the page may have been built days ago.
import { daysLeft } from '@/data/event';

const count = document.querySelector<HTMLElement>('.count')!, hero = document.querySelector<HTMLElement>('[data-days]');
const words: string[] = JSON.parse(count.dataset.words!).hero;

/** The countdown calls it again when a day begins */
export function heroDays(n = daysLeft(count.dataset.target!)) {
  if (!hero) return;
  hero.hidden = n < 0 || (n === 0 && 'month' in count.dataset);
  hero.textContent = n > 0 ? words[n === 1 ? 0 : 1].replace('#', `${n}`) : words[2];
  hero.classList.add('on');
}
