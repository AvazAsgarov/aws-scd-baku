# Status

As of 2 January 2027. Update this page when something here changes.

## Where things stand

- **Version 3** is the current version: a shorter page, built with Astro instead of Next.js. The [Releases page](https://github.com/AvazAsgarov/aws-scd-baku/releases) says what changed for visitors.
- **The site** is at https://aws-scd-oyu.vercel.app, in Avaz Asgarov's Vercel account. A merge to `main` goes live by itself. Web Analytics and Speed Insights are on.
- **The schedule is a draft.** Times and halls are on the page, marked as a draft, without speakers. Personal plans, the schedule image, the share card and the countdown are on the site. [How they work](ARCHITECTURE.md#schedule-and-share-card)
- **Two small games** are on the site: "Keep Baku online" in the hero and a flying cloud on the 404 page. [How they work](ARCHITECTURE.md#games)
- **The README** is the page of the event on GitHub: a live countdown, the facts, the draft schedule and "Where we are". [What to change when something new arrives](CONTENT.md#when-something-new-arrives)
- **Registration** is not open. The main button says "Get the date on Luhive" and opens our general Luhive page.

[Şıxı İbrahimov](https://github.com/1brah1m0f) and [Avaz Asgarov](https://github.com/AvazAsgarov) make the site. Şıxı laid the foundation, Avaz built on it.

## Still open

| What | Where it goes | Waiting for |
| --- | --- | --- |
| Exact date | [`date`](CONTENT.md#date) | Organisers |
| Registration on the event's own Luhive page | [`registerUrl`](CONTENT.md#registration) | Organisers |
| Final times and halls | [`src/data/schedule.ts`](CONTENT.md#schedule) | Organisers |
| Speakers and topics. One speaker is listed, Avaz Asgarov, without a topic | [`src/data/speakers.ts`](CONTENT.md#new-speaker) | Organisers |
| An email address for speakers and sponsors. The buttons open Instagram for now | [`contactEmail`](CONTENT.md#contact-address) | Organisers |
| An answer from AWS. There is none yet | | AWS |
| Google Search Console | [`googleVerification`](CONTENT.md#google-search-console) | Owner of the site |
| A check on a real iPhone | [Checklist](DEPLOY.md#check-the-live-site) | Code |
| Final pictures for the README. Simple ones stand in `docs/images/` | `docs/images/` | Code |
| A look at the countdown on GitHub once it is live, also in the phone app | [Checklist](DEPLOY.md#check-the-live-site) | Merge of version 3 |
| A licence. There is no `LICENSE` file | Root of the repository | Both makers |

## Already decided

| Decision | Why |
| --- | --- |
| The site is in English only | Each text is kept in one language. The old Azerbaijani wording is [in the history](ARCHITECTURE.md#history) |
| Nothing is shown as settled before it is | Times are marked as a draft, and the page says "exact day soon" and "topic coming soon" |
| The countdown in the README is a server function | A file drawn once a day would have no clock and could be a day late. This one is right when the page opens. The site itself stays static |
| No sample speakers | A visitor could take an invented name for a real speaker. Only people who have confirmed are listed |
| Visitors cannot type or upload anything in the sponsor section | It only invites. Companies get in touch through the button |
| Sponsors are Luhive, Replit Baku and Azerbaijan Startup Community | All three have confirmed. A new one is added after confirming |

Design decisions are in [DESIGN.md](DESIGN.md), technical ones in [ARCHITECTURE.md](ARCHITECTURE.md#performance-decisions).
