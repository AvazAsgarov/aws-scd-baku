# Instructions for agents

One-page site for AWS Student Community Day at Odlar Yurdu University, Baku. Next.js 16 (App Router), React 19, TypeScript, plain CSS. English only.

Read before you change something:

- Look, colour, motion or wording: [docs/DESIGN.md](docs/DESIGN.md)
- Components, canvas code, generated files, performance: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)
- Dates, schedule, speakers, sponsors: [docs/CONTENT.md](docs/CONTENT.md)
- Branches, commits, pull requests: [CONTRIBUTING.md](.github/CONTRIBUTING.md)
- Current state, decisions already made, what is open: [docs/STATUS.md](docs/STATUS.md)
- Putting a version online, rollback, releases: [docs/DEPLOY.md](docs/DEPLOY.md)

Everything is in English: site text, code comments, documents, commits, issues and pull requests. A few older names are Azerbaijani (`public/spikerler/`, `public/baki.svg`, the card ids in `lib/cards.js`). Use English for new ones.

## Commands

| Command | What it does |
|---|---|
| `npm install` | Installs packages |
| `npm run dev` | Development server on http://localhost:3000 |
| `npm run typecheck` | TypeScript check |
| `npm run build` | Production build |
| `npm start` | Serves the production build |
| `npm run assets` | Redraws `public/baki.svg` and `public/cover.jpg`; makes `lib/land.js` if it is missing |
| `npm run map` | Redraws `public/map.svg` from OpenStreetMap (needs internet) |

There is no linter and no test suite.

## Folders

| Path | Contents |
|---|---|
| `app/` | Routes (`/`, `/rules`, 404, robots, sitemap), `globals.css` with the tokens and shared classes |
| `components/hero/` | Hero, globe, Flame Towers (easter egg in the hero, closing scene at the end) |
| `components/dots/` | `DotField` and the topic pictures in `icons.ts` |
| `components/schedule/` | Timetable, the visitor's plan, the scroll clock (`useClock.ts`) |
| `components/sections/` | The other page sections, the rules page body, the 404 body |
| `components/share/` | Share card editor and the "schedule as an image" dialog |
| `components/layout/` | Header, footer, organiser logos |
| `components/Join.tsx` | Link button that becomes a note while its link is empty |
| `lib/` | Facts, wording, people, sponsors, and the drawing code |
| `scripts/` | Generators for the files listed in ARCHITECTURE.md |
| `public/` | Fonts, logos, speaker photos (`spikerler/`), generated pictures |
| `docs/` | Documents. `docs/images/` holds the README pictures, the site does not use them |
| `.github/` | Contributing guide, security policy, issue forms, pull request template, CI |

## Rules

1. Invent nothing. No speaker, sponsor, number, date or quote that the organisers have not confirmed. `lib/speakers.ts` holds confirmed people only.
2. Facts go in `lib/event.ts`, wording in `lib/text.ts`, people in `lib/speakers.ts`, companies in `lib/sponsors.ts`. Do not write copy inside components.
3. Use the tokens in `app/globals.css`. Component styles sit next to the component in a `.module.css` file. No Tailwind, UI kit or animation library.
4. Do not add a runtime dependency. There are three: `next`, `react`, `react-dom`.
5. Orange text on a white or grey background is not allowed at body size. See the contrast table in DESIGN.md.
6. Motion needs a cause (see the rule and its two exceptions in DESIGN.md). New motion must work with `prefers-reduced-motion: reduce`, must stop when it is off screen, and must not run on an idle page.
7. Keep components on the server unless they need state, effects or browser APIs.
8. Do not edit generated files by hand: `public/baki.svg`, `public/cover.jpg`, `public/map.svg`, `lib/land.js`. Change the source and run the script.
9. `lib/globe.js` and `lib/skyline.js` are also loaded by Node in `scripts/assets.mjs`. Keep them plain JavaScript, with file extensions on imports and no browser API at the top level.
10. `lib/globe.js` draws the site, the share cards, the schedule image and the cover. Check all of them after a change.
11. Logos have transparent backgrounds. No box, plate or card behind them.
12. Keep the ids in `T.nav.links` (`lib/text.ts`) equal to the section ids, and session ids equal in `lib/event.ts` and `lib/text.ts` (typecheck fails if they differ).

## Before you finish

- `npm run typecheck` and `npm run build` pass.
- The page looks right at about 375, 820 and 1440 px wide, with no sideways scroll.
- Everything works from the keyboard and the focus ring is visible.
- With reduced motion on, all content is visible and nothing moves by itself.
- The browser console has no errors. The "Hello from Baku" message is intended.
- If you touched the skyline, globe, organiser logos or event date, run `npm run assets` and look at `public/cover.jpg`. Its date and place text is written in `scripts/assets.mjs`.
- If you changed a rule, token or structure described in `docs/`, update the document in the same change.
- The pull request title says what changed in words a visitor would understand. Release notes are written from the titles, there is no changelog file.
- Keep new files out of the root unless a tool requires them there (see "Files in the root" in ARCHITECTURE.md).
- Do not deploy, tag a release or push to `main` unless you were asked to.
