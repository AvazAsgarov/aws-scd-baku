# AWS Student Community Day, Baku

The website of a one-day AWS event that students run at Odlar Yurdu University in April 2027. It is a single page where a visitor can read the programme, build a personal plan and make a card to invite friends.

**[aws-scd-baku.vercel.app](https://aws-scd-baku.vercel.app)**

<a href="https://aws-scd-baku.vercel.app">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="docs/images/hero.webp">
    <img src="docs/images/demo.webp" width="100%" alt="The site in use: the dot globe turns behind the Baku skyline, dots rearrange into a picture for each topic, and choosing a workshop in the timetable replaces the talk that runs at the same time">
  </picture>
</a>

<p align="center">
  <img src="docs/images/schedule.webp" width="74%" alt="Timetable on a desktop screen: three halls side by side, three chosen sessions in orange and the plan at the bottom">
  <img src="docs/images/phone.webp" width="22.1%" alt="The opening screen on a phone">
</p>

## How it works

**The globe** is 4,224 dots of land. Their positions are worked out ahead of time and stored as one bit per candidate point, so the data file is 2.7 KB. WebGL draws all of them in one call, and the vertex shader handles the rotation and the push away from the pointer. Without WebGL, or if the browser takes the context away, the same globe is drawn in 2D. → [`Globe.tsx`](components/hero/Globe.tsx), [`globe.js`](lib/globe.js)

**The timetable** knows which sessions overlap. Choose one and it takes the place of whatever clashes with it in your plan, and tells you so. The plan stays in the visitor's browser. Session times and session texts live in separate files, and the type check fails if a session has no text. → [`event.ts`](lib/event.ts), [`Schedule.tsx`](components/schedule/Schedule.tsx)

**The share cards** are painted on a canvas in the browser: six designs, three colours, two sizes. The name and photo are never uploaded, and there is no server that could receive them. → [`cards.js`](lib/cards.js), [`ShareCard.tsx`](components/share/ShareCard.tsx)

<p align="center">
  <img src="docs/images/share.webp" width="74%" alt="The share card editor: a name field, colour and size choices, a large preview and six designs">
</p>

**The map** is an SVG of about 11 KB gzipped. A script draws it from OpenStreetMap data, and the result is committed. It replaced a Google Maps embed of about 740 KB. → [`map.mjs`](scripts/map.mjs)

**Motion stops when nobody needs it.** Canvases pause off screen, dot pictures ask for frames only while something changes, and with reduced motion switched on nothing moves by itself.

Lighthouse gave the page 94 to 97 for performance on mobile, measured on a local production build in December 2026.

There is one more thing: type the name of the host city while you are on the page.

## From data to page

```mermaid
flowchart LR
  facts["lib/event.ts<br>date, halls, sessions"] --> page
  words["lib/text.ts<br>all wording"] --> page
  people["lib/speakers.ts<br>lib/sponsors.ts"] --> page
  osm["OpenStreetMap"] -- "npm run map" --> files["Committed files<br>map, skyline, cover, land dots"]
  draw["Drawing code<br>and land outlines"] -- "npm run assets" --> files
  files --> page["Static page"]
  page -- "in the browser" --> local["Plan and share cards"]
```

There is no database, API, CMS or environment variable. To change the content, edit a file and deploy.

## Stack

Next.js 16, React 19, TypeScript and plain CSS. The only runtime dependencies are `next`, `react` and `react-dom`; there is no UI kit and no animation library.

## Run it

You need [Node.js](https://nodejs.org) 22 or newer.

```bash
git clone https://github.com/AvazAsgarov/aws-scd-baku.git
cd aws-scd-baku
npm install
npm run dev
```

Then open http://localhost:3000. `npm run typecheck` and `npm run build` are the two checks that run on every pull request.

## Find your way around

| To change | Go to |
| --- | --- |
| Date, links, session times and halls | [`lib/event.ts`](lib/event.ts) |
| Any text on the page | [`lib/text.ts`](lib/text.ts) |
| Speakers and their photos | [`lib/speakers.ts`](lib/speakers.ts), `public/spikerler/` |
| Sponsors and their logos | [`lib/sponsors.ts`](lib/sponsors.ts), `public/logo/` |
| Colours and shared styles | [`app/globals.css`](app/globals.css) |
| A section of the page | [`components/`](components), in the order set by [`app/page.tsx`](app/page.tsx) |
| The map, skyline or link preview | [`scripts/`](scripts) |

- [Content guide](docs/CONTENT.md): add a speaker, a sponsor or the date, no coding experience needed
- [Architecture](docs/ARCHITECTURE.md): how the parts work and why they are built this way
- [Design](docs/DESIGN.md): colour, type and motion rules
- [Status](docs/STATUS.md): what is decided, what is still open
- [Deploying](docs/DEPLOY.md): releases, rollback and the Vercel project

Corrections and ideas are welcome. Start with [how to contribute](.github/CONTRIBUTING.md).

## Credits

Made by [Şıxı İbrahimov](https://github.com/1brah1m0f) and [Avaz Asgarov](https://github.com/AvazAsgarov). Şıxı laid the foundation, Avaz built on it.

The event is organised by Odlar Yurdu University, OYU Startup and Incubation Center and the AWS Student Builder Group at OYU. Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). The typeface is Geologica, under the SIL Open Font License 1.1.

## Licence

The project has no licence yet, so the code is public to read but not free to reuse. The logos and photos belong to their owners. Please ask before using any of it elsewhere.
