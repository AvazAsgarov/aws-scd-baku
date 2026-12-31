import Link from 'next/link';
import Logos from './Logos';
import { EVENT } from '@/lib/event';
import { T } from '@/lib/text';

const out = { target: '_blank', rel: 'noopener' };

export default function Footer() {
  return (
    <footer className="dark foot">
      <Logos />
      <nav aria-label={T.foot.label}>
        <Link href="/rules">{T.rules.title}</Link>
        <a href={EVENT.luhive} {...out}>Luhive</a>
        <a href={EVENT.instagram} {...out}>Instagram</a>
        <a href="https://github.com/AvazAsgarov/aws-scd-baku" {...out}>{T.foot.code}</a>
        <a href="#top">{T.foot.top}</a>
      </nav>
    </footer>
  );
}
