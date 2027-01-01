// "My plan" as a calendar file. Loaded on the press of the button
import { EVENT } from '@/data/event';
import { HALLS, SCHEDULE } from '@/data/schedule';
import { save as download } from './give';

const stamp = (t: number) => new Date(t).toISOString().replace(/[-:]|\.\d+/g, '');
const escape = (text: string) => text.replace(/[\\;,]/g, '\\$&');
/** The format allows 75 bytes a line. 60 characters stay below that, the rest goes to the next line after a space */
const fold = (line: string) => line.replace(/.{60}(?=.)/gu, '$&\r\n ');

export function save(ids: string[], date: string, host: string) {
  const at = (time: string) => stamp(Date.parse(`${date}T${time}:00+04:00`));
  const lines = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//AWS SCD Baku//EN',
    ...SCHEDULE.filter((s) => ids.includes(s.id)).flatMap((s) => [
      'BEGIN:VEVENT', `UID:${s.id}@aws-scd-baku`, `DTSTAMP:${stamp(Date.now())}`, `DTSTART:${at(s.from)}`, `DTEND:${at(s.to)}`,
      `SUMMARY:${escape(s.name)}`, `LOCATION:${escape(`${HALLS[s.hall].name}, ${host}`)}`,
      `DESCRIPTION:${escape(`${EVENT.fullName}. ${s.text}`)}`, 'END:VEVENT',
    ]),
    'END:VCALENDAR',
  ];
  download(new File([`${lines.map(fold).join('\r\n')}\r\n`], 'aws-scd-baku.ics', { type: 'text/calendar' }));
}
