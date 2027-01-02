# Instructions for agents

One-page site for AWS Student Community Day at Odlar Yurdu University, Baku. Astro 7 (static), TypeScript 7, plain CSS, no UI framework. English only.

Read before you change something:

- Look, colour, motion or wording: [docs/DESIGN.md](docs/DESIGN.md)
- Components, canvas code, generated files, performance: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)
- Date, registration, schedule, speakers, sponsors: [docs/CONTENT.md](docs/CONTENT.md)
- Branches, commits, pull requests: [CONTRIBUTING.md](.github/CONTRIBUTING.md)
- Current state, decisions already made, what is open: [docs/STATUS.md](docs/STATUS.md)
- Putting a version online, rollback, releases: [docs/DEPLOY.md](docs/DEPLOY.md)

Everything is in English: site text, code comments, documents, commits, issues and pull requests. A few older names are Azerbaijani (`public/spikerler/`, `public/baki.svg`). Use English for new ones.

## Commands

| Command | What it does |
|---|---|
| `npm install` | Installs packages |
| `npm run dev` | Development server on http://localhost:4321 |
| `npm run typecheck` | TypeScript check, `.astro` files included |
| `npm run build` | Builds the site into `dist/` and writes the content security policy |
| `npm run check:site` | Checks the built pages: links, ids, `alt`, security policy, size limits |
| `npm run preview` | Serves `dist/` |
| `npm run assets` | Redraws `public/baki.svg` and `public/cover.jpg`; makes `src/lib/land.js` if it is missing |
| `npm run map` | Redraws the venue map and the walking routes from OpenStreetMap (needs internet) |

There is no linter and no unit tests.

## Folders

| Path | Contents |
|---|---|
| `src/data/` | Facts, wording, people, sponsors. Most changes happen here |
| `src/pages/` | `/`, `/rules`, 404, `robots.txt`, sitemap. `index.astro` sets the section order |
| `src/layouts/` | The HTML around every page |
| `src/components/` | One file per section, with its styles |
| `src/scripts/` | Code that runs in the browser |
| `src/lib/` | Drawing code and its data |
| `src/styles/global.css` | Tokens, base elements and the few shared classes |
| `src/assets/map.json` | Walking routes, written by `npm run map` |
| `api/` | The live countdown of the README, a function that runs on Vercel. See "The countdown in the README" in `docs/DEPLOY.md` |
| `scripts/` | Generators and checks that run in Node |
| `public/` | Fonts, logos, speaker photos (`spikerler/`), generated pictures |
| `docs/` | Documents. `docs/images/` holds the README pictures, the site does not use them |
| `.github/` | Contributing guide, security policy, issue forms, pull request template, CI |

## Rules

1. Invent nothing. No speaker, sponsor, number, date or quote that the organisers have not confirmed. `src/data/speakers.ts` holds confirmed people only.
2. Facts go in `event.ts`, wording in `text.ts` and `venue.ts`, the games in `games.ts`, sessions and times in `schedule.ts`, the share card in `share.ts`, people in `speakers.ts`, companies in `sponsors.ts`. Do not write copy inside components.
3. Use the tokens in `src/styles/global.css`. Styles of a component stay in its own `<style>`. No Tailwind, UI kit or animation library.
4. Do not add a runtime dependency or a UI framework. Besides Astro there are two: `@vercel/analytics` and `@vercel/speed-insights`.
5. Orange text on a white or grey background is not allowed at body size. See the contrast table in DESIGN.md.
6. Motion needs a cause (see the rule and its two exceptions in DESIGN.md). New motion must work with `prefers-reduced-motion: reduce`, must stop when it is off screen, and must not run on an idle page.
7. The page must make sense without JavaScript. Give a drawing or control that needs a script the class `js`.
8. Do not edit generated files by hand: `public/baki.svg`, `public/cover.jpg`, `public/map.svg`, `src/assets/map.json`, `src/lib/land.js`. Change the source and run the script.
9. `src/lib/globe.js` and `src/lib/skyline.js` are also loaded by Node in `scripts/assets.mjs`. Keep them plain JavaScript, with file extensions on imports and no browser API at the top level. After a change, check the hero and the cover.
10. No inline event handlers and no scripts from other addresses. The content security policy blocks them.
11. Logos have transparent backgrounds. No box, plate or card behind them.
12. Keep the ids in `T.nav.links` (`text.ts`) equal to the section ids, and give every `@keyframes` its own name across components.
13. The address of the site is only in `src/data/event.ts`. Do not repeat it in code.
14. The CI job is called `check`. Branch protection needs that name.

## Before you finish

- `npm run typecheck`, `npm run build` and `npm run check:site` pass.
- The page looks right at about 375, 820 and 1440 px wide, with no sideways scroll.
- Everything works from the keyboard and the focus ring is visible.
- With reduced motion on, all content is visible and nothing moves by itself.
- The browser console has no errors. The "Hello from Baku" message is intended.
- If you touched the skyline, globe, organiser logos or event date, run `npm run assets` and look at `public/cover.jpg`. Its date and place text is written in `scripts/assets.mjs`.
- If you changed a rule, token or structure described in `docs/`, update the document in the same change.
- The pull request title says what changed in words a visitor would understand. Release notes are written from the titles, there is no changelog file.
- Keep new files out of the root unless a tool requires them there (see "Files in the root" in ARCHITECTURE.md).
- Do not merge, tag a release or push to `main` unless you were asked to. A merge goes live at once.
