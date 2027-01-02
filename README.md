# AWS Student Community Day, Baku

The website of a free one-day AWS event that students run at Odlar Yurdu University in April 2027. It is a single page that says what the day is, who can come and how to walk there from the metro.

**[aws-scd-oyu.vercel.app](https://aws-scd-oyu.vercel.app)**

<a href="https://aws-scd-oyu.vercel.app">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="docs/images/hero.webp">
    <img src="docs/images/demo.webp" width="100%" alt="Screen recording: the dot globe turns behind the Baku skyline, a game darkens windows of the city until a cloud lights them all, the programme pictures change, and a walking route draws itself on the map">
  </picture>
</a>

<p align="center">
  <img src="docs/images/programme.webp" width="74%" alt="The preliminary programme on a desktop screen: a cloud drawn in white dots beside a list of topics on an orange line">
  <img src="docs/images/phone.webp" width="22.1%" alt="The opening screen on a phone">
</p>

## How it works

**The globe** is 4,224 dots of land. Their positions are worked out ahead of time and stored as one bit per candidate point, so the data file is 2.7 KB. WebGL draws all of them in one call, and the vertex shader handles the rotation and the push away from the pointer. Without WebGL, or if the browser takes the context away, the same globe is drawn in 2D. → [`globe.ts`](src/scripts/globe.ts), [`globe.js`](src/lib/globe.js)

**The map** shows a walking route, not a pin. A script reads the streets and footways around the university from OpenStreetMap, finds the way from the station exit to the door and measures it: 1,030 m from Ganjlik, about 13 minutes. The drawing is an SVG of about 6 KB gzipped, and no map service is loaded. → [`map.mjs`](scripts/map.mjs), [`Venue.astro`](src/components/Venue.astro)

<p align="center">
  <img src="docs/images/map.webp" width="74%" alt="Map with a dotted walking route from Ganjlik metro station, exit 6, to Odlar Yurdu University">
</p>

**The game** explains auto scaling in 20 seconds. Every window in the skyline is a server, and they keep going dark. Press them to bring them back, or catch the passing cloud and the city repairs itself for three seconds. The result is the share of time the servers were up, and it can be shared as an image made in the browser. Its code is loaded when somebody presses start. Another one is waiting on the 404 page. → [`baku.ts`](src/scripts/games/baku.ts)

**Long jumps don't scroll.** "Back to top" used to drag the visitor through every animation on the page, and it stuttered. Now the screen goes dark for an eighth of a second and opens at the other end. Short jumps still scroll. → [`travel.ts`](src/scripts/travel.ts)

**Each page has a size limit.** A check runs on every pull request and fails if a page starts with more than 10 KB of compressed JavaScript, has a broken link or lacks its security policy. The policy is written after each build and lists the hash of every inline script, so nothing else can run. → [`check.mjs`](scripts/check.mjs), [`csp.mjs`](scripts/csp.mjs)

There is one more thing: type the name of the host city while you are on the page.

## Stack, and why it changed

Astro 7 as static files, TypeScript 7 and plain CSS. Apart from Astro there are two runtime packages, for Vercel's visitor and speed numbers.

Version 2 was built with Next.js and React. The page has very little state, so most of what it sent was the framework. Version 3 dropped it and merged sections that said the same thing twice:

| | Version 2 | Version 3 |
| --- | --- | --- |
| JavaScript at the first load, compressed | 177 KB | about 9 KB |
| First load on a phone | 261 KB | 75 KB |
| Height of the page on a desktop screen | 10,790 px | 6,039 px |

Measured on local builds on 2 January 2027.

## From data to page

```mermaid
flowchart LR
  facts["src/data/<br>facts, wording, people"] --> page
  osm["OpenStreetMap"] -- "npm run map" --> files["Committed files<br>map, routes, skyline,<br>link preview, land dots"]
  draw["Drawing code<br>and land outlines"] -- "npm run assets" --> files
  files --> page["Static pages"]
  page -- "security policy,<br>checks" --> live["Vercel"]
```

There is no database, API or CMS. To change the content, edit a file and open a pull request. A merge goes live by itself.

## Run it

You need [Node.js](https://nodejs.org) 22.23.4 or newer.

```bash
git clone https://github.com/AvazAsgarov/aws-scd-baku.git
cd aws-scd-baku
npm install
npm run dev
```

Then open http://localhost:4321. Every pull request runs `npm run typecheck`, `npm run build` and `npm run check:site`.

## Find your way around

| To change | Go to |
| --- | --- |
| Date, registration link, contact address | [`src/data/event.ts`](src/data/event.ts) |
| Any text on the page | [`src/data/text.ts`](src/data/text.ts), [`venue.ts`](src/data/venue.ts) |
| Speakers and their photos | [`src/data/speakers.ts`](src/data/speakers.ts), `public/spikerler/` |
| Sponsors and their logos | [`src/data/sponsors.ts`](src/data/sponsors.ts), `public/logo/` |
| Colours and shared styles | [`src/styles/global.css`](src/styles/global.css) |
| A section of the page | [`src/components/`](src/components), in the order set by [`index.astro`](src/pages/index.astro) |
| The map, skyline or link preview | [`scripts/`](scripts) |

- [Content guide](docs/CONTENT.md): add a speaker, a sponsor or the date, no coding experience needed
- [Architecture](docs/ARCHITECTURE.md): how the parts work and why they are built this way
- [Design](docs/DESIGN.md): colour, type and motion rules
- [Status](docs/STATUS.md): what is decided, what is still open
- [Deploying](docs/DEPLOY.md): what happens after a merge, rollback and releases

Corrections and ideas are welcome. Start with [how to contribute](.github/CONTRIBUTING.md).

## Credits

Made by [Şıxı İbrahimov](https://github.com/1brah1m0f) and [Avaz Asgarov](https://github.com/AvazAsgarov). Şıxı laid the foundation, Avaz built on it.

The event is organised by Odlar Yurdu University, OYU Startup and Incubation Center and the AWS Student Builder Group at OYU. Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). The typeface is Geologica, under the SIL Open Font License 1.1.

## Licence

The project has no licence yet, so the code is public to read but not free to reuse. The logos and photos belong to their owners. Please ask before using any of it elsewhere.
