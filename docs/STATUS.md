# Status

As of 2 January 2027. Update this page when something here changes.

## Where things stand

- **The live site** shows version 2, the redesign that was merged on 27 December 2026. Only its "Source code" link is out of date: it still opens the old repository. The fix is on `main` and goes live with the next deployment.
- **The repository** moved with its full history from `1brah1m0f/aws-scd-baku` to `AvazAsgarov/aws-scd-baku`. All work continues here.
- **The Vercel project** still belongs to `1brah1m0f` and is not connected to this repository, so merging does not deploy. It is moving to `AvazAsgarov`: see [the steps](DEPLOY.md#moving-the-vercel-project).
- **Checks** are the type check and the build. There are no automated tests.
- **Next version:** work on version 3 has started. It moves to TypeScript 7, which passes both checks.

Şıxı İbrahimov ([1brah1m0f](https://github.com/1brah1m0f)) and Avaz Asgarov ([AvazAsgarov](https://github.com/AvazAsgarov)) make the site. Şıxı laid the foundation, Avaz built on it.

## Still open

| What | Where it goes | Waiting for |
| --- | --- | --- |
| Exact date | [`date`](CONTENT.md#date) | Organisers |
| Speakers and topics. One speaker is listed, Avaz Asgarov, without a topic | [`lib/speakers.ts`](CONTENT.md#new-speaker) | Organisers |
| Final programme. Times and topics may change | [`lib/event.ts` and `lib/text.ts`](CONTENT.md#schedule) | Organisers |
| The event's own page on Luhive. The button opens the general OYU page for now | [`registerUrl`](CONTENT.md#registration-link) | Organisers |
| A form or email address for sponsors. The button opens Instagram for now | [`sponsorUrl`](CONTENT.md#sponsor-link) | Organisers |
| An answer from AWS. There is none yet | | AWS |
| Ownership of the Vercel project | [Vercel](DEPLOY.md#moving-the-vercel-project) | Both makers |
| A check on a real iPhone (Safari) and in Firefox | [Checklist](DEPLOY.md#check-the-live-site) | Code |
| A licence. There is no `LICENSE` file | Root of the repository | Both makers |

## Already decided

| Decision | Why |
| --- | --- |
| The site is in English only | Each text is kept in one language. The old Azerbaijani wording is [in the history](ARCHITECTURE.md#history) |
| No sample speakers | A visitor could take an invented name for a real speaker. Only people who have confirmed are listed |
| Visitors cannot type or upload anything in the sponsor section | It only invites. "WHO IS NEXT?" is a picture, not a text field, and companies get in touch through the button |
| Sponsors are Luhive, Replit Baku and Azerbaijan Startup Community | All three have confirmed. A new one is added after confirming |

Design decisions are in [DESIGN.md](DESIGN.md), technical ones in [ARCHITECTURE.md](ARCHITECTURE.md#performance-decisions).
