# Architecture

How the site is built and why. For the look, see [DESIGN.md](DESIGN.md). For editing content, see [CONTENT.md](CONTENT.md).

## Data flow

```
src/data/event.ts      facts: date, links, contact address
src/data/text.ts       all wording except the venue
src/data/venue.ts      wording of the venue section
src/data/schedule.ts   halls, sessions and times
src/data/share.ts      wording of the share card and the schedule image
src/data/speakers.ts   confirmed speakers
src/data/sponsors.ts   sponsors and their logo files
src/assets/map.json    walking routes, written by scripts/map.mjs
      |
      v
src/pages/index.astro  sets the section order
      |
      v
src/components/        one file per section, with its styles and, if it needs one, its script
      |
      v
dist/                  plain HTML, CSS and small script files

api/                   apart from the site: the countdown picture of the README, drawn on Vercel when somebody asks for it
```

There is no database, API or CMS. A content change is a code change and a new deploy.

Two empty values in `event.ts` decide most of what the page says. Filling in `date` shows the day, moves the countdown from the first of `month` to it and adds the schema.org event in `Base.astro`. Filling in `registerUrl` turns every main button into "Register". `text.ts` picks the words for both. "April" is plain text in `text.ts` and in the cover script and must be checked by hand.

## Framework

The site is built with Astro 7 as static files, without a UI framework. Everything that depends on that choice is in this section.

- `src/layouts/Base.astro` is the HTML around every page: metadata, font preload, header, footer and the scripts all pages share. `src/pages/` has the home page, the code of conduct, the 404 page, `robots.txt` and the sitemap.
- Components render at build time and send no JavaScript of their own. Scripts are in `src/scripts/`. The home page has one entry, `home.ts`, which decides when each of the others is loaded. Only a few small pieces that other pages need too are a `<script>` in their component.
- Styles in a component apply to that component only. Names of `@keyframes` do not, so two components must not use the same one.
- `astro.config.mjs` turns `/rules` into `rules.html`, so the address has no slash at the end. It puts the styles into the HTML, so that the first picture does not wait for a second request. It also sets the browsers for the CSS minifier. With newer targets it writes scroll timelines into the `animation` shorthand, and browsers then ignore the line.
- TypeScript 7 checks `.astro` files through `@astrojs/ts-content-mapper`. `npm run typecheck` passes `--runExternalCode` because TypeScript asks before it runs such a package.

Version 2 used Next.js and React. The page has little state, and most of the JavaScript it sent was the framework. Measured on local builds on 2 January 2027:

| | Version 2 | Version 3 |
|---|---|---|
| JavaScript at the first load, compressed | 177 KB | about 10 KB |
| First load on a phone | 261 KB | 76 KB |
| Height of the page on a desktop screen | 10,790 px | 8,725 px |

The height also fell because sections were merged and removed.

## Scripts in the browser

| Script | What it does |
|---|---|
| `scripts/home.ts` | The entry of the home page. Starts the globe, and loads the scripts of the sections below the hero one by one after the first scroll, key or pointer movement |
| `scripts/globe.ts` | The globe and its pause button |
| `scripts/days.ts` | The number of days beside the date in the hero |
| `scripts/flames.ts` | Fire and flag on the Flame Towers. `home.ts` waits for the click and for the word `baku` |
| `scripts/crowd.ts` | The crowd in About: dots that walk from one shape to another |
| `scripts/dots.ts` | A field of dots that shows a picture and changes into the next one |
| `scripts/schedule.ts` | Chooses the dot picture for the session under the mouse, the keyboard focus or, on a phone, the scroll position. Keeps "My plan" in `localStorage` under `scd-plan` |
| `scripts/card.ts` | The share card. Loaded when the visitor comes within 900px of it and stops scrolling |
| `scripts/schedule-image.ts`, `scripts/calendar.ts` | The schedule as an image and as a calendar file. Loaded when their button is pressed |
| `scripts/quiet.ts` | Tells when the page stands still, for work that would disturb scrolling |
| `scripts/header.ts` | Marks the current section in the menu, and shows the main button in the header only while no other one is in view. Measures the room of that button (`--by`), which the links take while it is away |
| `scripts/travel.ts` | Jumps inside the page |
| `scripts/insights.ts` | Vercel Web Analytics and Speed Insights, without cookies. Only in builds on Vercel |
| `scripts/sign.ts` | The dotted words of an empty sponsor wall |
| `scripts/venue.ts` | Changes the route, enlarges the map on a phone, copies the address |
| `scripts/countdown.ts` | The line of days and the clock. Each digit is drawn once in three sizes, one at a time while the browser is idle after the load; a frame only places these pictures |

Without JavaScript the page is still complete: all text, the map with its route, the menu and the questions. Drawings that need a script carry the class `js` and are hidden.

## Dots

`raster()` in `lib/raster.ts` runs a `Paint` function on a tiny canvas, one pixel per dot, and returns the coverage of each pixel from 0 to 1. `word()` is a `Paint` for text, `write()` puts text on any canvas, and `lib/icons.ts` has the pictures of the schedule.

`dotField()` in `scripts/dots.ts` turns coverage into dot size. It returns a function; call it with another `Paint` and the dots morph into the new picture. They move away from the pointer, and a click sends a wave. It asks for animation frames only while something moves and at least 15% of the field is visible, so an idle field costs nothing.

## Globe

The hero globe has a CSS ball and two canvases:

- **Land**: 16,000 points are spread over the sphere and `lib/land.js` stores one bit for each: land or not. The 4,224 points on land are drawn. WebGL does it in one call; rotation and the push from the pointer run in the vertex shader.
- **Lines, cities, Baku**: 2D canvas, drawn by `drawGlobe()` in `lib/globe.js` with `linesOnly`.

If WebGL is missing or the shader does not link, `landLayer()` returns `null` and `drawGlobe()` draws the ball and land in 2D as well. The same happens when the browser takes the WebGL context away later (`webglcontextlost`).

The first frame is drawn at once. Motion starts in `requestIdleCallback`, or after 800ms where that is missing (older Safari). It stops off screen or when paused. After five seconds without a touch the globe turns back to Baku. Other scripts can hold it with the events `globe:pause` and `globe:resume` on `document`; this does not change what the visitor chose with the button.

`lib/globe.js` and `lib/skyline.js` are also loaded by Node in `scripts/assets.mjs`, which draws the link preview.

## Skyline and Flame Towers

`lib/skyline.js` holds the drawing as paths. `skylineSvg()` writes `public/baki.svg`; `paintSkyline()` draws it on the cover. `TOWERS` has the outlines of the Flame Towers and `BOX` the frame of the drawing.

`lib/flames.ts` draws the towers as a screen of dots: fire, sparks and the national flag. `scripts/flames.ts` decides when. There are two scenes, and `VIEWS` in `lib/flames.ts` says which part of the drawing each one shows:

- **`city`**: a canvas exactly over the towers in the hero, empty until somebody clicks them. Fire, flag, fire, 11 seconds in all.
- **`close`**: the large towers in `Last.astro`. The fire climbs with the scroll. When the drawing is fully in view, the flag show plays once by itself (4.7 seconds). A click plays it again.

Typing `baku` outside a text field plays the towers on screen, or goes up to the hero if there are none. With reduced motion both scenes show a still fire with the flag for six seconds. The browser console has a hint.

If you move the towers, check `VIEWS` and `TOUCH` in `lib/flames.ts` and the numbers at the top of that file, the `clip-path` of `.city` in `FlameShow.astro` and the `aspect-ratio` in `Last.astro`.

## Games

There are two, and neither costs a visitor anything until they press start: the page holds only the button and an HTML template, and `scripts/games/load.ts` adds the script to the page on the first press. Words and every number that sets the difficulty are in `src/data/games.ts`.

**Keep Baku online** (`scripts/games/baku.ts`) runs on the hero skyline for 20 seconds. Windows go dark, faster towards the end, and a press lights them again. The score is the average share of lit windows over the time, like the uptime of a service. Twice a cloud passes; catching it starts "auto scaling", which lights everything and repairs new failures by itself for three seconds.

- The windows are SVG shapes with buttons above them, and are lit and darkened with CSS classes. No canvas is used while it runs.
- `scripts/games/spots.ts` has the positions, in the units of `lib/skyline.js`. The game takes as many windows as fit with a touch area of 44px. If the whole city has room for fewer than 20, as on a phone, it zooms in on the Flame Towers and uses a second list.
- The clock stops while the hero is off screen or the tab is hidden. The globe is held with `globe:pause`.
- It can be played with the keyboard, and Escape ends it. With reduced motion the cloud appears and fades instead of crossing the sky.
- The best result stays in `localStorage` as `keep-baku-online`. The image for sharing is drawn in the browser; nothing is sent to a server. A shared link ends in `#play` and offers the game to whoever opens it.
- From 95% uptime the Flame Towers light up.

**Fly a cloud over Baku** (`scripts/games/wind.ts`) replaces the dotted number on the 404 page. Hold the screen, Space or the up arrow to rise and let go to sink. Every building passed is a point. Gusts push the cloud up or down, and lines in the air show them just before. From the sixth building on, grey clouds hang over some of the buildings.

- It is drawn on one canvas, always 300 units high. Each building is drawn once into its own small canvas and copied from there.
- It pauses when the page is hidden or the game is off screen, and goes on with the next press. Escape ends it.
- The best result stays in `localStorage` as `baku-wind`.

If you change the skyline, check the positions in `spots.ts` too.

## Jumps inside the page

`scripts/travel.ts` handles links to a place on the same page. A short way, up to one and a half screens, is a smooth scroll. On a longer one the screen goes dark for 130ms, the page jumps, and it opens again in 260ms. A smooth scroll over the whole page made every canvas on the way start drawing, and "Back to top" stuttered. With reduced motion the page jumps at once. Keyboard focus always moves to the new place.

## Map

`scripts/map.mjs` asks OpenStreetMap for the streets, parks and buildings around the university and writes two files: `public/map.svg`, the drawing without text, and `src/assets/map.json`, the routes, pins and street labels. One unit of the drawing is one metre.

The routes are real walking routes. The script builds a network from the mapped streets and footways and finds the cheapest way from the station exit to the university door, with a small penalty where no footway is mapped. From Ganjlik exit 6 that is 1,030 m, about 13 minutes; from Nariman Narimanov exit 1 it is 1,410 m, about 18 minutes, at 80 m a minute.

`Venue.astro` puts the labels over the drawing as text, so they stay sharp, and moves the map with CSS so that the chosen route always fits. The directions in `venue.ts` are written by hand; compare them with the map after a change.

`node scripts/map.mjs file.json` uses a saved Overpass response instead of the network. Map data is from OpenStreetMap, so the credit on the map must stay.

## Generated files

| File | Command | Run it when |
|---|---|---|
| `public/baki.svg` | `npm run assets` | The skyline changes |
| `public/cover.jpg` | `npm run assets` | The skyline, globe, organiser logos, date or place change. The text on it is written in the script |
| `src/lib/land.js` | `npm run assets`, only if the file is missing | The number or layout of land dots changes. Delete it first and keep the formula in `lib/globe.js` the same |
| `public/map.svg`, `src/assets/map.json` | `npm run map` | Streets, station exits or the venue change |

The packages these scripts need are development dependencies and never reach the browser.

## Checks

| Command | What it checks |
|---|---|
| `npm run typecheck` | Types in every `.ts` and `.astro` file |
| `npm run build` | The site builds. A wrong date or a link without `https://` stops it |
| `npm run check:site` | The built pages: broken links and anchors, repeated ids, pictures without `alt`, inline event handlers, the security policy, the site address, scroll timelines the minifier broke, and the size of each page |

The size limits are compressed. For what a page loads at its start: 10.5 KB of JavaScript, 14 KB of CSS and 13 KB of HTML without its styles and scripts. All scripts together, with those that load later: 55 KB. If a change goes over one, make the change smaller before you think about raising the limit.

CI runs all three on every pull request, in a job called `check`. Branch protection on `main` requires that name.

## Caching and security

`vercel.json` sets the response headers.

Browsers keep fonts and bundled files for a year (`immutable`), logos and speaker photos for a day, and may show an old one for a week more while they fetch the new one. When you replace such a file, give the new one another name. Bundled files get a new name by themselves. Font names are in `src/styles/global.css` and `Base.astro`.

After each build, `scripts/csp.mjs` writes a content security policy into every page. It allows scripts from the site itself and inline scripts whose hash is in the list, nothing else. So an inline event handler such as `onclick="..."` does not run, and a script from another address needs a change in that file. `frame-ancestors` only works as a header, so it is in `vercel.json`.

## Performance

Make a change work first. Then measure it and optimise it before you merge it, and compare with the build from before the change, not with your memory of it.

Measured on 2 January 2027, before and after the optimisation of version 3. Median of five runs, the worst run in brackets:

| | Before | After |
|---|---|---|
| First load on a phone, Brotli | 114 KB in 30 requests | 75 KB in 13 requests |
| JavaScript in it | 27 KB | 9 KB |
| The whole page on a phone, scrolled to the end | 169 KB | 147 KB |
| First text on a phone, slow 4G | 1.74 s (1.84) | 0.96 s (0.99) |
| Largest picture on a phone, slow 4G | 1.74 s (1.84) | 1.50 s (1.58) |
| Main thread until the phone page is ready | 1,471 ms (1,610) | 1,111 ms (1,140) |
| Lighthouse performance, mobile | 97 | 98 |
| Longest task in a menu jump, phone | 255 ms (273) | 140 ms (147) |
| Longest task when the card design changes, phone | 191 ms (201) | 147 ms (173) |
| Longest task in the hero game, phone | 576 ms (630) | 304 ms (313) |
| Longest task in a slow scroll to the end, phone | 64 ms (73) | 66 ms (91) |
| Canvases in memory, phone, page used | 35 MB | 35 MB |
| Main thread at rest: hero, countdown, every other section | 13%, 13%, under 1% | 11%, 13%, under 1% |

How it was measured: both builds on the same computer, in turns, in headless Chrome at 390 and 1440 px. The times of tasks are for a processor four times slower. They were measured at full speed and multiplied by four, because the computer ran on battery, where the slowdown of Chrome's developer tools is not reliable. Differences under about 15% are noise. A real phone was not measured.

Ten rounds of scrolling, game, card designs and map leave the same number of elements, listeners and canvases as one round, so nothing leaks.

### Smoothness

A second pass on the same day looked only at stutter. Here Chrome's developer tools slowed the processor four times, with the computer on mains power, so these numbers do not compare with the ones above. 390 px, three runs in turns (four for jumps and designs, and three more of flings after), the worst run of each:

| Longest task | Before | After |
|---|---|---|
| Slow scroll to the end | 29 ms | 22 ms |
| Fast flings | 36 ms | 33 ms |
| Menu jumps | 37 ms | 27 ms |
| My plan | 27 ms | 26 ms |
| Typing in the card | 27 ms | 24 ms |
| Changing the card design | 93 ms | 30 ms |
| Map, stations and steps | 19 ms | 16 ms |
| Countdown | 14 ms | 11 ms |
| Start of the hero game | 32 ms | 27 ms |
| Hero game | 20 ms | 16 ms |
| End of the hero game | 37 ms | 42 ms |

Jumps and card designs changed by more than the noise between runs. Flings had 2 to 8 tasks over 32 ms in each run before, and at most one in a run after.

The goal is no task over 32 ms in normal use. Flings miss it by 1 ms in one run of six. The end of the game misses it in two runs of three: its result is styled, laid out and painted in one frame, and the picture to share sets its first text soon after.

Short tasks do not yet mean that every frame is on time. The longest wait between two frames is still 33 ms in a slow scroll and in jumps, and 50 to 67 ms in flings. No single long task is behind it. With a third of the pixel density flings have about 28 late frames instead of 48, so part of it is the work of painting so many pixels. The rest is not explained.

## Performance decisions

| Decision | Reason |
|---|---|
| No UI framework | See [Framework](#framework) |
| Land dots in WebGL, motion starts when the browser is idle | Before version 2, canvas work gave a mobile total blocking time of 2.0 to 3.9 seconds |
| Canvases draw only when visible, and dot fields only while changing | Saves battery and keeps scrolling smooth |
| Pixel ratio capped at 2, and at 1.5 for the globe below 820px | Fewer pixels to fill, with little visible difference |
| Street map as an SVG, about 6 KB gzipped | Version 1 had a Google Maps iframe of about 740 KB. A link still opens Google Maps |
| CSS scroll timelines instead of an animation library | No JavaScript to download or run |
| Self-hosted font in five files, only the basic letters preloaded, and Arial set to the same width and height until it arrives | No third-party request; the others load only when their letters appear. The basic file has the letters, digits and signs of the page's own text. It and `geologica-latin-1` are two halves of one file, cut with `pyftsubset` and `--layout-features='*'`. If a new text needs a sign that is not in the first half, the browser loads the second: add the sign to the first. Seven Azerbaijani letters have a file of 3 KB, so that one name does not load the large one |
| The first picture leaves out everything below the second section (`fresh` in `pages/index.astro`) | The browser lays out the hero first. `unfold()` in `scripts/home.ts` then lays out the rest in idle moments, or all of it at once with the first scroll, key or press, so jumps land in the right place. Without JavaScript nothing is left out |
| Canvases that are read back (`getImageData`, `toBlob`) use `willReadFrequently` | They stay in main memory. Copying the picture of the game result back from the graphics card stopped the page for about 140 ms; now it is about 70 |
| The many smallest dots of a field are short lines with round ends, not circles | The same picture for about a third of the work |
| Sections set up one at a time, each in an idle moment (`pause()` and `turn()` in `scripts/quiet.ts`) | Several of them in one frame were a stutter in the first scroll |
| Presses that come before the code of their section are kept and done later (`taps` in `pages/index.astro`, `answer()` in `scripts/home.ts`) | On slow 4G the code arrives two to five seconds after the page, and a press in that time was lost |
| `send()` in `lib/raster.ts` after a part of a large drawing | A canvas collects its work and does it all at the first use. This spreads it over several frames |
| Menu as a popover | The browser opens and closes it without JavaScript |
| Organiser logos in two sizes, `-108` and `-160` | The page shows them up to 54px high. The larger ones are for the cards and images visitors make |
| Canvas text always with a 100px font and `scale()`, see `write()` in `lib/raster.ts` | The browser builds a variable font anew for each size. That took 4 ms for each size on a laptop, and a share card has more than ten |
| Skyline as an image, not inline SVG | Keeps its many paths out of the HTML and the DOM |

## Browser support and fallbacks

| Missing feature | Result |
|---|---|
| JavaScript | The page is complete, without the drawings |
| CSS scroll timelines | The globe stays in place, the About text is fully dark, the schedule line is at its full length |
| WebGL, or its context is lost | The whole globe is drawn in 2D |
| `requestIdleCallback` | A short timer |
| `::details-content`, `interpolate-size` | FAQ answers open without a height animation |
| Clipboard access | The address is selected, ready to copy by hand |

## Files in the root

Everything that can live in a folder does: documents for contributors are in `.github/`, the Claude Code entry file is `.claude/CLAUDE.md`, and the rest is in `docs/`. These files stay because a tool or a reader looks for them here.

| File | Why it is in the root |
|---|---|
| `package.json` | npm reads scripts and dependencies from the folder it runs in, and Vercel and CI detect the project by it |
| `package-lock.json` | npm writes it next to `package.json`, and `npm ci` needs it there |
| `astro.config.mjs` | Astro looks for its settings in the project folder |
| `tsconfig.json` | `tsc`, editors and Astro look for it in the project folder. It also sets what `@/` in imports means |
| `vercel.json` | Vercel reads it only from the project's root folder |
| `.gitignore`, `.gitattributes` | Their rules apply to the folder they are in and below, and these cover the whole project. The second keeps line endings as LF, also on Windows |
| `README.md` | GitHub also finds it in `.github/` or `docs/`, but anyone who opens the code expects it here |
| `AGENTS.md` | AI coding tools look for it here. `.claude/CLAUDE.md` imports it, so there is one set of rules |

`.astro/`, `dist/` and `node_modules/` appear after a build or an install. Git ignores them.

## Schedule and share card

`schedule.ts` is checked at build time: `check()` stops the build with a plain sentence when a time, hall or picture is wrong. `Schedule.astro` renders the same list as a timetable from 821px and as a list below that, so it is complete without JavaScript. Two sessions at the same time cannot both be in a plan; pressing the second one swaps them.

Everything a visitor can save is drawn on a canvas 1080px wide, on their device. Nothing is uploaded.

| File | What it has |
|---|---|
| `lib/cards.ts` | The eight card designs, one function each in `draw`. Colours are in `THEMES` |
| `lib/poster.ts` | The schedule image |
| `lib/art.ts` | Shared parts: fonts, logos, the recoloured skyline, text that fits a width |
| `lib/qr.ts` | The QR code on the ticket, made from `EVENT.url` |
| `scripts/give.ts` | Download, or the share sheet on a phone |

Keep these rules when you change a card:

- Only "Baku" has the skyline and only "Globe" has the globe.
- No times on a card. A shared picture cannot be corrected later.
- The security policy blocks `blob:` images, so previews are canvases and not `<img>`.
- Write text with `put()`, never with `c.font` of another size.
- `prepare()` does what the first cards need in small steps. When a card needs something slow for the first time, add it there.
- A design is a generator. Each `yield` is a place where the drawing may stop until the next frame, on a canvas that nobody sees. Put one after every slow part.
- The large card is drawn on every letter typed, the small ones after a short rest. Keep anything slow, such as `Intl.DateTimeFormat` (over 30 ms on a slowed processor) or the QR code, outside the drawing function or cached.
- Look at the exported files in both sizes, with a long name, with `ə ş ğ ı İ` and with an empty plan.

## History

The site used to have Azerbaijani wording as well. The language switch was removed first and the translation later. The last commit that has the translation is `a29e272`:

```bash
git show a29e272:lib/text.ts
```

Its text matches the page of that time, so check it against `src/data/text.ts` before reusing it.
