# Design

How the site looks and why. For how it is built, see [ARCHITECTURE.md](ARCHITECTURE.md).

## The idea

The page has two graphic languages and no others.

1. **Dots.** The land on the hero globe is made of dots. The same dots draw the schedule pictures, the initials of a speaker without a photo, the crowd in About, the microphone in Speakers, the walking route and the parks on the map, the 404 page, the fire on the Flame Towers and the site icon. If a section needs a picture, try dots first.
2. **The Baku skyline**, a thin line drawing of Ismailiyya Palace, the Maiden Tower, the Flame Towers and the Heydar Aliyev Center. It appears in the hero and on the link cover.

The hero joins them: the globe rises behind the city like a moon, with lines from Baku to AWS regions.

## Colour

Tokens are in `:root` in `src/styles/global.css`.

| Token | Value | Use |
|---|---|---|
| `--ink` | `#131416` | Text, dark sections, main buttons, strong rules |
| `--or-light` | `#fb8a1c` | The orange section, the main button on dark, the schedule line and its chosen stop, a session in the plan, the route on the map, text selection, focus ring on dark |
| `--or` | `#f04e00` | Small accents. No stylesheet uses the token now. The same value is written directly where a canvas or SVG needs it: dots near the pointer on light, the people in front in the crowd, the fire, the venue on the map, the site icon |
| `--grey` | `#e8e8e4` | Venue section, behind photos |
| `--line` | `#13141633` | Thin rules on light backgrounds |
| `--ring` | `--ink`, `--or-light` inside `.dark` | Focus outline |

Fixed greys: `#c9cace` for secondary text on dark, `#767774` for words in About that are not read yet, `#d8d8d2` for buildings on the map. `#767774` also draws "WHO IS NEXT?", so that it stays quieter than the real logos.

WCAG contrast, computed from the hex values. Normal text needs 4.5, large text and interface parts need 3.

| Pair | Ratio | Allowed for |
|---|---|---|
| Ink on white | 18.43 | Everything |
| Ink on `--grey` | 15.00 | Everything |
| Ink on `--or-light` | 7.68 | Everything, and the reverse |
| Ink on `--or` | 5.09 | Everything |
| `#c9cace` on ink | 11.25 | Everything |
| `#767774` on white | 4.51 | Everything |
| `#b93a00` on white (FAQ hover) | 5.73 | Everything |
| `--or` on white | 3.62 | Large text and interface parts only |
| `--or` on `--grey` | 2.95 | Decoration only. The venue on the map also has a white edge and a label |
| `--or-light` on white, white on `--or-light` | 2.40 | Never for text |

Text on orange is ink, never white.

## Type

One family, Geologica, self-hosted as a variable font in `public/fonts/`.

- Body: 17px, line height 1.5, weight 400. Secondary text is 15px. Below that there are only the map credit and, on phones, the street names on the map (13px).
- `h1` and `h2`: weight 600, letter spacing -0.045em, line height 1. The hero title and the closing heading use 700.
- `h2`: `clamp(34px, 4.4vw, 66px)`. The closing heading grows to 150px.
- Distances and minutes use `tabular-nums`.
- Hierarchy comes from size and weight. Sentence case everywhere.

## Shape and spacing

- Radius: 6px for buttons, 5px for photos, 4px for small labels. No pills.
- Side margin: `--pad`, 4.4vw with a minimum of 18px. From 1760px the content stops at 1600px.
- Section padding: `.band`, `clamp(64px, 7.5vw, 120px)`. A section may reduce one side to sit closer to its neighbour.
- Lists are separated by rules (1px `--line` or 2px ink), not by boxes.
- No shadows. Labels on the map have a light outline so that they can be read over streets.
- Buttons are at least 52px high; smaller controls are at least 44px.

## Section order

| Section | Background | Why here |
|---|---|---|
| Hero | Ink | What it is about, that it is free, when, where, and how to join |
| About | White | Who runs it, who it is for, and what you find there |
| Schedule | Ink | What happens, when and in which hall |
| Come | Light orange | The countdown and the main button, for people who have seen enough |
| Speakers | White | Who talks, and how to become one. An open microphone in dots stands in the frame of a photo beside the call: a place, not a made-up person. While there is one speaker, both get half of the row |
| Sponsors | White | Who supports it, and what a sponsor gets |
| Venue | Grey | How to walk there from the metro |
| FAQ | White | What is still unclear |
| Share card | Grey | For people who are coming: tell others |
| Closing, footer | Ink | One last way to join, beside the large Flame Towers |

Dark opens, centres and closes the page. Orange appears once, right after the schedule, and the schedule's orange line runs into it. Do not put two dark sections side by side, and do not add a second orange one. Speakers and Sponsors are both white and are separated by space.

Before you add a section, ask which existing one could hold the content. Version 3 halved the page by merging sections that said the same thing twice.

## One main button

The same button is in the header, the hero, the orange section and the closing. Its words are decided in one place and say what happens now: "Get the date on Luhive" while the day is open, "Follow on Luhive" when the day is known, "Register" when registration opens. Do not give one of them other words.

Only one is on the screen at a time. On a wide screen the one in the header steps back while another is in view, and the links glide to the margin. They move with a transform, so nothing else changes its place. Up to 1000px the header shows the name of the event, and the button takes its place when no other one is in view. Pages without another main button keep the header as it is. Without JavaScript the header keeps its button and the menu.

Beside the button at the top a sentence says what Luhive is. The buttons for speakers and sponsors are not main buttons: each says what it is for, and the text beside it says where the message goes. The one for speakers is outlined, so that it does not compete.

## About

- The picture is a crowd of about 200 dots. One dot is one person, orange is somebody who stands in front: a speaker, a helper, a company.
- It shows a plan of the three halls. For the other two facts the same people walk into another shape, `</>` and `?`. They walk, the picture is never swapped. That is what makes it different from the picture in the schedule.
- The fact that the crowd shows has the strong rule above it.
- It has no number beside it. Do not add one.

## Schedule

- While the times are a draft, the page says so once, under the heading.
- Time, name and description are visible without a click. "You will learn" shows for the session you look at, not for all at once.
- The times are stops on one orange line. An orange session is in the visitor's plan, and orange means nothing else there.
- A mouse chooses by pointing, a keyboard with Tab. On a phone a small picture stays under the header and follows the scroll. On a very low screen it scrolls away.
- "Save as an image" stands under the heading for the whole schedule, and in the plan once there is one.
- "Clear" offers "Undo" for seven seconds.

## Share card

- The visitor's name is the hero of every card. The event comes second, the logos last.
- Each design has one idea and its own picture: globe, dotted name, skyline, line-up, photo, ticket, countdown, invitation. A new design needs a new idea, not a new colour.
- The cards use the colours, the typeface and the dots of the page.
- It opens with the dotted name in orange, because it changes with every letter somebody types.
- On a phone the button to share stays at the bottom, but only once the card is in view. Nothing that appears later may push the card: the field for a friend opens below it, and the page scrolls up by what is hidden behind the button.
- The globe and the invitation move for 5 seconds after they appear or are touched, then rest.

## Motion on load and scroll

| Moment | What happens | How |
|---|---|---|
| Hero, on load | Once, the globe and the city rise into place in 850ms. The `h1` is there from the first frame and is never hidden | CSS animation, no JavaScript |
| Hero | The globe sets behind the city | CSS, `animation-timeline: scroll()` |
| About | Words darken one after another as you read | CSS, a named `view-timeline`; each word has an index `--i` |
| About | The crowd comes in once and takes its seats. It walks again when a mouse points at a fact; on a phone, when a fact reaches the reading line | `scripts/crowd.ts`, about a second, then still |
| Schedule | The orange line grows along the times. On a phone the picture changes with the session under it | CSS, a named `view-timeline`; an `IntersectionObserver` for the picture |
| Venue | The first time the map is seen, the route draws itself in 2.4 seconds, a walker goes along, and the university lights up | CSS animation, started by an `IntersectionObserver`. Choosing the other station plays its route |
| Closing | The Flame Towers catch fire from the bottom up. Once they are fully in view, the flag plays one time, under 5 seconds, and the fire stands still again | A scroll listener, `scripts/flames.ts` |

The CSS scroll ones sit inside `@supports (animation-timeline: ...)` and `@media (prefers-reduced-motion: no-preference)`. Without either, the finished state shows. With reduced motion the load entrance is off, the schedule line and the route are complete at once, and the closing towers show a still fire.

## Motion rules

- Motion needs a cause: scroll, pointer, click, a key or a changed value. There are three exceptions: the hero entrance on load, the hero globe, which keeps turning and has a pause button, and the countdown, which beats once a second while it is on the screen. Do not add a fourth.
- An idle page is still, apart from the globe and the countdown. What a cause starts must come to rest: the route in under 3 seconds, the closing show in under 5, the towers in the hero in 11, the crowd in 2.
- Interface transitions last 0.15 to 0.35s with `--ease`. The map takes 0.7s to move to another route.
- Hover styles go behind `@media(hover:hover)`, so that a tap does not leave them stuck on a phone.
- Jumps: up to one and a half screens the page scrolls smoothly. Further away the screen goes dark for a moment and opens at the new place. Do not use `scroll-behavior: smooth` for the whole page; it drags the visitor through every section and stutters.
- With reduced motion, the globe starts paused, dots change without easing and ignore the pointer, jumps are instant, and `global.css` turns off CSS animations and transitions.
- One scroll moment per section at most; in About the words and the crowd are one, both follow the reading. Speakers, Sponsors and FAQ have none, and that is intended.

## Countdown

- The days stand in a line, set in our own typeface: today in front in solid ink, the others behind it in outline, the event at the far end. Nothing else on the page looks into the distance like this. The numbers shrink faster than the steps between them, so that none covers its neighbour, and the far outlines are thinner and browner.
- The distance is real. Every midnight in Baku the front number leaves and the word at the end is larger. On the last day it stands right behind the 1.
- Every second a push runs from the event to today. It arrives when the clock changes.
- The first look starts at the event and runs back to today. "Run to April", or a click on the line, goes there and back in 3.6 seconds.
- The clock counts to the next midnight, because the days are calendar days. Do not put hours to the event next to them: the two would not agree.
- The clock is a detail: small, after the button.
- While the day is open it says that it counts to the first of the month.
- With reduced motion the line and the clock stand still, and the clock has no seconds.

## Map

- The whole route, both labels and the university are in view at every width. In a narrow column the drawing gets smaller than its frame, and its edges are soft.
- On a phone the map stands between the choice of the station and the steps, so that a pressed step is seen on it.

## High contrast

With forced colours the system removes shadows and backgrounds, which draw our outlines and show what is chosen. `global.css` gives the buttons a real border and the chosen one the system's highlight. A new control with a pressed state needs `aria-pressed`, then it works by itself.

## Games

There are two: "Keep Baku online" in the hero and the flying cloud on the 404 page.

- A game starts when somebody presses its button, never by itself. Closing it puts the page back as it was.
- It uses the city and the colours that are already there. Orange marks what is lit; the cloud is a white line drawing.
- It is short, can be played with one finger or the keyboard, and Escape ends it.
- The one in the hero says something about the event: servers fail, good systems recover. Do not add a game that only passes the time.

## Logos

- Transparent background. No box, plate, border or shadow behind a logo.
- The organisers' logos are only on dark and use the white set. A sponsor's logo is on white.
- Do not recolour a sponsor's logo to fit the page. Use a version the sponsor provides.
- Logos should look equally heavy, not equally high. The sponsor wall works the height out from `w` and `h` in `src/data/sponsors.ts`: a wide logo gets less height. Crop empty space around the logo.
- `Logos.astro` holds the organisers. Sponsors come from `src/data/sponsors.ts`; the steps are in [CONTENT.md](CONTENT.md).

## Words

- Plain sentences, the way a student would say them. Short, direct, "you" and "we".
- Say what is not known yet: "exact day soon".
- Nothing invented: no made-up numbers, quotes, sponsors or topics. Only confirmed speakers.
- Buttons say what happens: "Copy address", "Get the date on Luhive".
- No slogans, no exclamation marks to create excitement.

## Do not add

- Gradient blobs, glows, mesh backgrounds
- Glass cards or blurred panels
- Small uppercase labels above headings
- Fade-in or slide-up on every section
- Grids of identical cards with an icon, a title and a line of text
- Emoji as icons
- Placeholder people, "Speaker TBA" cards, stock portraits
- A third graphic language: illustrations, 3D shapes, icon packs
