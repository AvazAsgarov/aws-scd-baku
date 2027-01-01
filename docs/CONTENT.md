# Changing the content

This guide is for anyone who wants to change a date, a sponsor, a speaker or a text. You don't need to know how to code.

Facts are in `lib/event.ts` and wording is in `lib/text.ts`. The site is in English. When you edit these files:

- Keep the quotes, commas and brackets.
- Texts sit between single quotes (`'`). For an apostrophe inside a text, use `’`: `'You don’t need anything.'`. A plain `'` breaks the code.
- Afterwards, look at the site with `npm run dev`, then run `npm run typecheck` and `npm run build`.

On this page: [date](#date), [registration link](#registration-link), [sponsor link](#sponsor-link), [new sponsor](#new-sponsor), [new speaker](#new-speaker), [schedule](#schedule), [questions](#questions), [number of students](#number-of-students), [map](#map), [link preview](#link-preview)

## Date

Fill in `date` in `lib/event.ts`, as year-month-day. Anything else, such as `15.04.2027`, stops the build.

```ts
date: '2027-04-15',
```

These change by themselves:

- The top of the page shows the exact day instead of "April 2027", and "09:00 to 17:30" instead of "day to be announced".
- The counter counts to the event instead of the 1st of the month. It counts calendar days in Baku time: 1 on the day before, 0 on the day itself. Its words change too: `T.days.day` (singular and plural), `T.days.today` on the day, and `T.days.textSet` below it. After the event day the counter disappears.
- In the schedule, "Add to calendar" replaces the "Copy" button in "My plan". It downloads the chosen sessions as an `.ics` file.
- On the day, the session that is running is marked "on now".
- The schedule image and the share cards show the exact day.
- The description for search engines includes the day, and the event data (schema.org) is added.

These you change by hand:

1. `faq.list` in `lib/text.ts`: the answer to "What date is it?" still says that the day is not known.

   ```ts
   ['What date is it?', 'It is on 15 April 2027. Doors open at 09:00.'],
   ```

2. `last` in `lib/text.ts`: the text at the end of the page says the date will come later. Make it match where registration stands.

   ```ts
   last: ['See you on 15 April', 'Join us on Luhive. We will tell you there when registration opens.'],
   ```

3. `scripts/assets.mjs`: the date on the link preview is typed separately. Change `'April 2027'`, then run `npm run assets`.

   ```js
   text('15 April 2027', 92, 402, 44, 700, HOT);
   ```

If the times are final as well, update `prog.note` ("The schedule is not final yet...") and `pic.note` ("Times may still change") in `lib/text.ts`.

## Registration link

When the event has its own page on Luhive, change `registerUrl` in `lib/event.ts`. This address is an example:

```ts
registerUrl: 'https://oyu.luhive.com/your-event-page',
```

"Join" in the menu and both "Join on Luhive" buttons open this link. Their words are `nav.join` and `register` in `lib/text.ts`.

While `registerUrl` is empty (`''`), the two buttons become the note "Registration opens soon" and "Join" leaves the menu. Don't delete the line itself.

## Sponsor link

While `sponsorUrl` in `lib/event.ts` is empty, the button in the sponsor section opens Instagram and says "Message us on Instagram". Give it a form or an email address and it opens that instead, with the words "Write to us".

```ts
sponsorUrl: 'mailto:name@example.com',
```

## New sponsor

1. Get a logo with a transparent background, ideally as SVG. It is shown on a light background, so a white version will not be visible.
2. Put it in `public/logo/`, with a lower-case name and no spaces: `acme.svg`.
3. Add a line at the end of the list in `lib/sponsors.ts`, before `];`:

```ts
{ id: 'acme', logo: 'acme.svg', alt: 'Acme', w: 240, h: 60, url: 'https://example.com', text: 'What the company does, in one short line' },
```

| Field | Meaning |
| --- | --- |
| `id` | A short name, used only once in the list |
| `logo` | The file name in `public/logo/` |
| `alt` | The company name, for people who cannot see the image |
| `w`, `h` | The logo's own width and height. In an SVG they are the last two numbers of `viewBox`. The site works out the size from their proportions, so crop empty space around the logo |
| `text` | The short line under the logo |
| `url` | The company's website. Optional; without it the logo is not a link |
| `name` | Only if the logo does not contain the company name. It is written next to the logo |

If you use `name`, leave `alt` empty. Otherwise a screen reader says the name twice:

```ts
{ id: 'acme', logo: 'acme.svg', alt: '', w: 96, h: 96, name: 'Acme', text: 'What the company does, in one short line' },
```

Sponsors appear in the order of the list. The "WHO IS NEXT?" sign always comes after them. It is a picture, and visitors cannot write in it. Its words are `sp.next` and `sp.nextText` in `lib/text.ts`.

When you replace a logo, give the new file another name. Browsers keep the old image for at least a day.

## New speaker

Add only people who have confirmed that they are coming.

1. Use a portrait photo with 4:5 proportions, about 600 pixels wide (600 × 750). Other proportions are cropped at the edges. AVIF, WebP and JPG all work.
2. Put it in `public/spikerler/`: `first-last.webp`. ("Spikerlər" is Azerbaijani for speakers.)
3. Add the speaker to the list in `lib/speakers.ts`:

```ts
{
  name: 'First Last',
  role: 'Cloud engineer',
  topic: 'Your first AWS project',
  session: 'cloud',
  photo: '/spikerler/first-last.webp',
  link: 'https://www.linkedin.com/in/first-last/',
},
```

`name` and `role` are required. Delete any other line you don't have yet. Without a photo, the site shows the speaker's initials.

- `session`: the `id` of a session from `PROGRAM` in `lib/event.ts`. The speaker's name then appears in the schedule, and the time and hall appear next to the speaker. A wrong `id` gives no error; these details just don't show.
- `topic`: only if the talk has a different title from the session. Without it the session's title is shown. Without `session` as well, the site says "We will post the topic soon".
- `link`: a full address starting with `https://`, otherwise the build fails. Its label comes from the address: LinkedIn, GitHub, Instagram, X, YouTube and Medium get their own name, other sites look like `example.com`.

## Schedule

Times and halls are in the `PROGRAM` list in `lib/event.ts`:

```ts
{ id: 'panel', from: '16:00', to: '17:00', hall: 'main' },
```

The title and description are in `sessions` in `lib/text.ts`, under the same `id`:

```ts
panel: ['Panel: your first job', 'Companies and graduates talk, you ask questions'],
```

A new session needs both lines. If one is missing or the ids differ, `npm run typecheck` fails.

- `hall` is `main` (Main hall), `ws` (Workshop) or `second` (Second hall).
- Times must be between 09:00 and 17:30, in steps of 10 minutes: `11:10` works, `11:15` does not. The timetable is built on that step.
- Two sessions in one hall must not overlap.
- `wide: true` is for parts that everyone attends, such as registration and lunch. They stretch across all halls.
- `all: true` is for parts that stay open for hours, such as networking. They never clash with another session.
- Don't change an existing `id`. Visitors' plans are saved in their browsers by `id`, so the session would drop out of them.

If the event itself starts or ends at another time, this list is not enough. 09:00 and 17:30 are also written in `lib/meta.ts`, `lib/text.ts`, `components/hero/Hero.tsx` and the code of the timetable. Ask someone who writes code to help with that.

## Questions

Add a line to `faq.list` in `lib/text.ts`. The first text is the question and the second is the answer:

```ts
['Do I have to stay until the end?', 'No. Come to what interests you and leave when you want.'],
```

Questions appear in the order of the list and must not repeat.

## Number of students

"We expect 200+ students" is in two places in `lib/text.ts`: `about.facts` and `sp.ask`. Change both.

## Map

The map is a ready-made picture (`public/map.svg`) with streets from OpenStreetMap. It only needs a new version if the venue changes.

1. In `scripts/map.mjs`, change `BOX` (the edges of the map), `PLACES` (coordinates of the venue and the metro stations) and, inside `QUERY`, `way(290818692)` (the OpenStreetMap number of the university building). The orange mark is the outline of that building. `PLACES.venue` has to be the middle of it, because the label points there. The building needs an `amenity` tag in OpenStreetMap, or it is not drawn in orange.
2. With an internet connection, run:

   ```bash
   npm run map
   ```

3. The terminal prints two numbers for each place. Copy them to `place.pins` in `lib/text.ts` as `x` and `y`.

   ```ts
   { name: 'Ganjlik', x: 30.9, y: 42.4 },
   ```

4. If the printed size is not 1400x788, also change `height` in `components/sections/Venue.tsx`, and `1400/788` and `1.777` (width ÷ height) in `components/sections/Venue.module.css`.
5. Update `mapUrl` in `lib/event.ts`, and `host`, `address`, `place.metro` and `place.alt` in `lib/text.ts`.

Keep the line "Map data © OpenStreetMap contributors". It is a condition for using the data.

## Link preview

When somebody shares a link to the site, people see `public/cover.jpg`. A command draws it:

```bash
npm run assets
```

It redraws `public/cover.jpg` and the city skyline, `public/baki.svg`. The name, date and place on the picture are typed in `scripts/assets.mjs` and do not follow `lib/event.ts` or `lib/text.ts`. Open the picture afterwards, and commit the files that changed.

A link to the GitHub repository has its own preview, which also uses `public/cover.jpg`. When the picture changes, the repository owner uploads it again under **Settings**, **General**, **Social preview**.
