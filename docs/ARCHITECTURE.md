# Architecture

How the site is built and why. For the look, see [DESIGN.md](DESIGN.md). For editing content, see [CONTENT.md](CONTENT.md).

## Data flow

```
lib/event.ts      facts: date, links, halls, sessions
lib/text.ts       all wording, keyed by session and hall id
lib/speakers.ts   confirmed speakers, linked to a session by id
lib/sponsors.ts   sponsors and their logo files
      |
      v
app/page.tsx      sets the section order
      |
      v
components/       one folder per part of the page
```

There is no database, API, CMS or environment variable. A content change is a code change and a new deploy.

`EVENT.date` is empty until the day is known. `daysLeft()` counts calendar days in Baku time to that day, or to the 1st of `EVENT.month` while it is empty. Setting it changes the counter's target and wording (`daysText()`), the hero date, the plan's "Add to calendar" button (`lib/ics.ts`), the "on now" mark and the schema.org data (`lib/meta.ts`). `T.month`, several texts and the cover script contain "April" as plain text and must be checked by hand.

## Framework

The site uses Next.js 16 with the App Router and React 19. Everything that depends on that choice is in this section.

`app/layout.tsx` adds the header, footer, metadata and font preload. `next.config.ts` turns on `cacheComponents` and `partialPrefetching`, sets cache headers and redirects addresses from earlier versions.

Components render on the server unless they are in this table. Client components are also rendered to HTML on the server, except the two loaded with `ssr: false`.

| Component | Why it is a client component |
|---|---|
| `layout/Header` | Mobile menu, marks the current section |
| `hero/Globe` | WebGL, canvas, pointer, pause button |
| `hero/FlameShow` | Canvas, keyboard and scroll listeners |
| `dots/DotField` | Canvas and pointer |
| `sections/Days` | The number depends on the visitor's clock, so the server sends only the wording |
| `sections/Topics` | Tracks which topic is being read |
| `sections/Speakers`, `sections/Sponsors`, `sections/Lost` | No state. They pass drawing functions to `DotField`, and functions cannot go from a server component to a client one |
| `schedule/Schedule` | The plan (kept in `localStorage` as `scd-plan`), hall filter. The clock line and the filling sessions are in `schedule/useClock.ts` |
| `share/ShareSection` | Loads the editor when the reader gets close |
| `share/ShareCard` | Form and canvas. Loaded on demand, `ssr: false` |
| `share/ScheduleImage` | Dialog and canvas. Loaded on first opening, `ssr: false` |

## Caching

Browsers keep fonts for a year (`immutable`), logos and speaker photos for a day, and may show an old one for a week more while they fetch the new one. When you replace such a file, give the new one another name. Font names are in `app/globals.css` and `app/layout.tsx`.

## Files in the root

Everything that can live in a folder does: documents for contributors are in `.github/`, the Claude Code entry file is `.claude/CLAUDE.md`, and the rest is in `docs/`. These files stay because a tool or a reader looks for them here.

| File | Why it is in the root |
|---|---|
| `package.json` | npm reads scripts and dependencies from the folder it runs in, and Vercel and CI detect the project by it |
| `package-lock.json` | npm writes it next to `package.json`, and `npm ci` needs it there |
| `tsconfig.json` | `tsc`, editors and the framework look for it in the project folder. It also sets what `@/` in imports means |
| `next.config.ts` | Next.js reads its settings from the project folder only |
| `.gitignore`, `.gitattributes` | Their rules apply to the folder they are in and below, and these cover the whole project. The second keeps line endings as LF, also on Windows |
| `README.md` | GitHub also finds it in `.github/` or `docs/`, but anyone who opens the code expects it here |
| `AGENTS.md` | AI coding tools look for it here. `.claude/CLAUDE.md` imports it, so there is one set of rules |

`next-env.d.ts`, `tsconfig.tsbuildinfo`, `.next/` and `node_modules/` appear after a build or an install. Git ignores them.

## Dots

`raster()` in `lib/raster.ts` runs a `Paint` function on a tiny canvas, one pixel per dot, and returns the coverage of each pixel from 0 to 1. `word()` is a `Paint` for text; `components/dots/icons.ts` has the topic pictures.

`DotField` turns coverage into dot size. When its `id` prop changes, the dots morph into the new picture. They move away from the pointer, and a click sends a wave. It asks for animation frames only while something moves and at least 15% of the field is visible, so an idle field costs nothing.

With `assemble` (the Days number) the dots fall into place with the scroll position. Such a field draws as soon as any part of it is visible, the 15% rule does not apply.

Change `id` whenever `paint` draws something else. A new `paint` with the same `id` is not drawn.

## Globe

The hero globe has a CSS ball and two canvases:

- **Land**: 16,000 points are spread over the sphere and `lib/land.js` stores one bit for each: land or not. The 4,224 points on land are drawn. WebGL does it in one call; rotation and the push from the pointer run in the vertex shader.
- **Lines, cities, Baku**: 2D canvas, drawn by `drawGlobe()` in `lib/globe.js` with `linesOnly`.

If WebGL is missing or the shader does not link, `landLayer()` returns `null` and `drawGlobe()` draws the ball and land in 2D as well. The same happens when the browser takes the WebGL context away later (`webglcontextlost`).

`lib/globe.js` is shared by the hero, the share cards (`lib/cards.js`), the schedule image (`lib/poster.ts`) and the cover (`scripts/assets.mjs`).

The first frame is drawn at once. Motion starts in `requestIdleCallback`, or after 800ms where that is missing (Safari). It stops off screen or when paused. After five seconds without a touch the globe turns back to Baku.

## Skyline and Flame Towers

`lib/skyline.js` holds the drawing as paths. `skylineSvg()` writes `public/baki.svg`; `paintSkyline()` draws it on a canvas for the cards and cover. `TOWERS` has the outlines of the Flame Towers and `BOX` the frame of the drawing.

`hero/flames.ts` draws the towers as a screen of dots: fire, sparks and the national flag. `hero/FlameShow.tsx` decides when. It has two scenes, and `VIEWS` there says which part of the drawing each one shows:

- **`city`**: a canvas exactly over the towers in the hero, empty until somebody clicks them. Fire, flag, fire, 11 seconds in all.
- **`close`**: the large towers in `sections/Last.tsx`. The fire climbs with the scroll. When the drawing is fully in view, the flag show plays once by itself (4.7 seconds). A click plays it again.

Typing `baku` outside a text field plays the towers on screen, or scrolls up to the hero if there are none. With reduced motion the hero shows one still frame for six seconds; the closing towers show a still fire, and the flag for six seconds after a click. The browser console has a hint.

If you move the towers, check `VIEWS` and `TOUCH` in `FlameShow.tsx`, the numbers at the top of `flames.ts`, the `clip-path` of `.towers` in `Hero.module.css` and the `aspect-ratio` in `Last.module.css`.

## Share images

- **Share card**: `lib/cards.js` has six designs in three colours and two sizes. `ShareSection` loads the editor when it is within 900px of the screen; `.room` reserves its height so the page does not jump. The name and photo stay in the browser. The Globe and Invite designs move for about 5 seconds after they appear or are touched, then rest.
- **Schedule image**: `lib/poster.ts` draws the full schedule, one hall or the visitor's plan. `loadArt()` there loads fonts, skyline and logos once for both features.

On touch devices that can share files, the image goes to the system share sheet. Elsewhere it downloads.

The QR code in `lib/cards.js` is stored as fixed data for `aws-scd-baku.vercel.app`. Replace it if the address changes.

## Generated files

| File | Command | Run it when |
|---|---|---|
| `public/baki.svg` | `npm run assets` | The skyline changes |
| `public/cover.jpg` | `npm run assets` | The skyline, globe, organiser logos, date or place change. The text on it is written in the script |
| `lib/land.js` | `npm run assets`, only if the file is missing | The number or layout of land dots changes. Delete it first and keep the formula in `lib/globe.js` the same |
| `public/map.svg` | `npm run map` | The venue changes. Then copy the printed pin positions to `T.place.pins` in `lib/text.ts` |

`node scripts/map.mjs file.json` uses a saved Overpass response instead of the network. Map data is from OpenStreetMap, so the credit in the venue section must stay.

The packages these scripts need are development dependencies and never reach the browser.

## Performance decisions

| Decision | Reason |
|---|---|
| Land dots in WebGL, motion starts when the browser is idle | Before the redesign, canvas work gave a mobile total blocking time of 2.0 to 3.9 seconds |
| Canvases draw only when visible, and dot fields only while changing | Saves battery and keeps scrolling smooth |
| Pixel ratio capped at 2, and at 1.5 for the globe below 820px | Fewer pixels to fill, with little visible difference |
| Street map as an SVG, about 11 KB gzipped | It replaced a Google Maps iframe of about 740 KB. A button still opens Google Maps |
| Share editor and schedule dialog loaded on demand | Most visitors never open them, and the editor is the heaviest code on the page |
| Small card previews drawn one per frame, 250ms after typing stops | Typing stays quick |
| Large photos reduced to 1600px before drawing | Phone photos are much larger than the card |
| CSS scroll timelines instead of an animation library | No JavaScript to download or run |
| Self-hosted font in three subsets, only Latin preloaded | No third-party request; other subsets load only when their letters appear |
| Skyline as an image, not inline SVG | Keeps its many paths out of the HTML and the DOM |

## Browser support and fallbacks

| Missing feature | Result |
|---|---|
| CSS scroll timelines | The globe stays in place, the About text is fully dark, the map is at its final size |
| WebGL, or its context is lost | The whole globe is drawn in 2D |
| `requestIdleCallback` | A short timer |
| `::details-content`, `interpolate-size` | FAQ answers open without a height animation |
| File sharing | The image downloads |
| `localStorage` | The plan works until the page is closed |
| Clipboard access | A message suggests sharing the plan as an image |

## History

The site used to have Azerbaijani wording as well. The language switch was removed first and the translation later. The last commit that has the translation is `a29e272`:

```bash
git show a29e272:lib/text.ts
```

Its text matches the page of that time, so check it against the current `lib/text.ts` before reusing it.
