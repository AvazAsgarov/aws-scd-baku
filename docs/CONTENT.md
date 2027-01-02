# Changing the content

This guide is for anyone who wants to change a date, a sponsor, a speaker or a text. You don't need to know how to code.

Everything you need is in `src/data/`:

| File | What is in it |
| --- | --- |
| `event.ts` | Facts: date, links, contact address |
| `text.ts` | All the wording, except the venue and the games |
| `venue.ts` | The wording of the venue section |
| `speakers.ts`, `sponsors.ts` | People and companies |
| `schedule.ts` | Halls, sessions and times |
| `share.ts` | The words of the share card and the schedule image |
| `games.ts` | The words of the two games, and the numbers that decide how hard they are |

The site is in English. When you edit these files:

- Keep the quotes, commas and brackets.
- Texts sit between single quotes (`'`). For an apostrophe inside a text, use `’`: `'You don’t have to study at Odlar Yurdu.'`. A plain `'` breaks the code.
- Afterwards, look at the site with `npm run dev`, then run `npm run typecheck`, `npm run build` and `npm run check:site`.

On this page: [when something new arrives](#when-something-new-arrives), [date](#date), [registration](#registration), [contact address](#contact-address), [schedule](#schedule), [share card](#share-card), [new speaker](#new-speaker), [new sponsor](#new-sponsor), [questions](#questions), [number of students](#number-of-students), [venue and map](#venue-and-map), [link preview](#link-preview), [Google Search Console](#google-search-console)

## When something new arrives

The site, the README and the repository page on GitHub all speak about the event. Go through the row from left to right, then run `npm run build`.

| What arrived | Site, in `src/data/` | README | About on GitHub |
| --- | --- | --- | --- |
| **Exact day** | `date` in `event.ts`, and the [steps by hand](#date) | The row "When", the sentence under the buttons, the row "Date" in "Where we are", the button | "April 2027" becomes the day |
| **Registration link** | [`registerUrl`](#registration) in `event.ts` | The button and its address, the sentence under the buttons, the row "Registration" | Add "Registration is open" |
| **Speaker** | [`speakers.ts`](#new-speaker) | "Who speaks", the row "Speakers" | |
| **Sponsor** | [`sponsors.ts`](#new-sponsor) | The strip of logos and its alt text, the sentence under it, the row "First sponsors" | |
| **Final times** | [`schedule.ts`](#schedule), `DRAFT` to `false` | The table, the words "Draft times", the row "Schedule" | |
| **Email address** | [`contactEmail`](#contact-address) in `event.ts` | The two links that say "on Instagram" | |
| **The day is over** | The countdown says thank you by itself | The first lines, the sentence under the buttons, "Where we are" | Say that it took place |

Three things to know about the README:

- **The countdown needs no work.** It reads `src/data/event.ts` and changes with the next deploy. [How it works](DEPLOY.md#the-countdown-in-the-readme)
- **The button, the strip of logos and the marks are drawn by a script.** It takes the words and logos from the same files as the site. Run it after a change and commit the pictures. The alt text and the address in `README.md` are changed by hand.

  ```bash
  node docs/images/make.mjs
  ```

- **"Where we are" is a table in `README.md`.** To move something on, change the mark and its alt text: `mark-next.svg` (Next), `mark-started.svg` (Started), `mark-settled.svg` (Settled). Then change the date under the table. Write only what is confirmed, and no percentages.

The About text is under the gear icon beside **About** on the repository page. Only the owner of the repository can change it. Update [STATUS.md](STATUS.md) as well.

## Date

Fill in `date` in `src/data/event.ts`, as year-month-day. Anything else, such as `15.04.2027`, stops the build.

```ts
date: '2027-04-15',
```

These change by themselves:

- The top of the page shows the exact day, and "exact day soon" goes away.
- The countdown in the orange section moves from the first of the month (`month` in the same file) to the day. It counts calendar days in Baku: 1 on the day before, "We meet today" on the day itself, "Thank you for coming" after it.
- While registration is closed, the main button says "Follow on Luhive" instead of "Get the date on Luhive", and the answer to "What about registration?" no longer says that we are settling the day.
- The description for search engines includes the day, and Google gets the event data (schema.org).

These you change by hand:

1. The [README and the About text](#when-something-new-arrives).
2. `last` in `src/data/text.ts` says "See you in April".
3. `scripts/assets.mjs` has the date on the link preview. Change `'April 2027'`, then run `npm run assets`.

   ```js
   text('15 April 2027', 92, 402, 44, 700, HOT);
   ```

If the event moves to another month before the day is known, change `hero.month` and the FAQ answer in `src/data/text.ts` as well.

## Registration

When registration opens, put its address in `registerUrl` in `src/data/event.ts`. This one is an example:

```ts
registerUrl: 'https://oyu.luhive.com/your-event-page',
```

Every main button then says "Register" and opens it, the note "Luhive is our event page. Registration opens there soon." goes away, and the FAQ says that registration is open. While it is empty (`''`), the buttons open our general Luhive page. Don't delete the line itself.

## Contact address

Speakers press "Offer a talk", companies press "Become a sponsor". While `contactEmail` in `src/data/event.ts` is empty, both open a message on Instagram and the texts beside them say "Write to us on Instagram". Fill it in, and they open an email and the texts say "by email".

```ts
contactEmail: 'name@example.com',
```

## Schedule

Everything is in `src/data/schedule.ts`. To move a session, change its times:

```ts
{ id: 'key', from: '10:20', to: '11:00', hall: 'main', icon: 'mic', name: 'Keynote', text: 'What students can do with cloud and AI' },
```

- Times are in 24 hours, always with two digits: `09:00`, not `9:00`. If something does not fit, the build stops and says which session is wrong.
- Do not change an `id` once the site is live. Saved plans of visitors point to it.
- `learn` has the three points under "You will learn". Leave it out when there is nothing to say.
- `icon` is the dot picture, one of the names in `src/lib/icons.ts`. A new one has to be drawn there by someone who writes code.
- Halls are in `HALLS` in the same file.

**When the times are final,** set `DRAFT` to `false`. The sentence "Draft times. They can still change." then disappears from the page and from the saved image. Once [`date`](#date) is filled in, "Add to calendar" appears by itself.

## Share card

The words on the cards and the names of the designs are in `src/data/share.ts`. The first design in the list is the one that is open at the start. Date and place come from `event.ts` and `venue.ts`. How the cards are drawn: [Schedule and share card](ARCHITECTURE.md#schedule-and-share-card).

## New speaker

Add only people who have confirmed that they are coming.

1. Use a portrait photo with 4:5 proportions, about 600 pixels wide (600 × 750). Other proportions are cropped at the edges. WebP and JPG work everywhere. An AVIF photo needs a WebP copy with the same name next to it, for older browsers.
2. Put it in `public/spikerler/`: `first-last.webp`. ("Spikerlər" is Azerbaijani for speakers.)
3. Add the speaker to the list in `src/data/speakers.ts`:

```ts
{
  name: 'First Last',
  role: 'Cloud engineer',
  topic: 'Your first AWS project',
  photo: '/spikerler/first-last.webp',
  link: 'https://www.linkedin.com/in/first-last/',
},
```

`name` and `role` are required. Delete any other line you don't have yet: without a photo the site draws the speaker's initials in dots, and without a topic it says "Topic coming soon".

`link` must be a full address starting with `https://`, otherwise the build fails. Its label comes from the address: LinkedIn, GitHub, Instagram, X, YouTube and Medium get their own name, other sites look like `example.com`.

## New sponsor

1. Get a logo with a transparent background, ideally as SVG. It is shown on white, so a white version will not be visible.
2. Put it in `public/logo/`, with a lower-case name and no spaces: `acme.svg`.
3. Add a line at the end of the list in `src/data/sponsors.ts`, before `];`:

```ts
{ logo: 'acme.svg', alt: 'Acme', w: 240, h: 60, url: 'https://example.com' },
```

| Field | Meaning |
| --- | --- |
| `logo` | The file name in `public/logo/` |
| `alt` | The company name, for people who cannot see the image |
| `w`, `h` | The logo's own width and height. In an SVG they are the last two numbers of `viewBox`. The site works out the size from their proportions, so crop empty space around the logo |
| `url` | The company's website. Optional; without it the logo is not a link |
| `name` | Only if the logo does not contain the company name. It is written next to the logo |

If you use `name`, leave `alt` empty. Otherwise a screen reader says the name twice:

```ts
{ logo: 'acme.svg', alt: '', w: 96, h: 96, name: 'Acme' },
```

Sponsors appear in the order of the list. When you replace a logo or a photo, give the new file another name, because browsers keep the old one for at least a day.

## Questions

Add a line to `faq.list` in `src/data/text.ts`. The first text is the question and the second is the answer:

```ts
['Do I have to stay until the end?', 'No. Come to what interests you and leave when you want.'],
```

The answer about registration changes by itself with the [date](#date) and the [registration link](#registration).

## Number of students

"We expect 200+ students" is `sp.ask` in `src/data/text.ts`.

## Venue and map

The address and the walking directions are in `src/data/venue.ts`. Distances and minutes are not: a script works them out from OpenStreetMap together with the map, and they update themselves.

```bash
npm run map
```

Run it if streets or station exits change. It needs an internet connection. Afterwards, compare the map with the directions in `steps`, because those are written by hand.

If the event moves to another building, the script needs new coordinates, station exits and street names. Ask someone who writes code; the values are at the top of `scripts/map.mjs`.

Keep the line "© OpenStreetMap contributors". It is a condition for using the data.

## Link preview

When somebody shares a link to the site, people see `public/cover.jpg`. A command draws it:

```bash
npm run assets
```

It redraws `public/cover.jpg` and the city skyline, `public/baki.svg`. The name, date and place on the picture are typed in `scripts/assets.mjs` and do not follow the files in `src/data/`. Open the picture afterwards, and commit the files that changed.

A link to the GitHub repository has its own preview, which also uses `public/cover.jpg`. When the picture changes, the repository owner uploads it again under **Settings**, **General**, **Social preview**.

## Google Search Console

Search Console shows how the site does in Google search. It is not connected yet.

1. In [Search Console](https://search.google.com/search-console), add the site as a **URL prefix** property and choose the **HTML tag** method.
2. Copy the code from `content="..."` into `googleVerification` in `src/data/event.ts`.
3. Merge the change, wait until it is live, then press **Verify** and submit `sitemap.xml` under **Sitemaps**.
