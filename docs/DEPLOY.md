# Deploying

The site is at https://aws-scd-oyu.vercel.app. It runs on Vercel, in Avaz Asgarov's account, and the Vercel project is connected to this repository:

- A merge to `main` goes live by itself.
- Every pull request gets a preview link. Look at it before you merge.

There is nothing to run by hand, and there are no secrets to set. The site is static files. The only code that runs on the server is [the countdown in the README](#the-countdown-in-the-readme).

## Check the live site

A minute or two after a merge, open the site in a private window:

- [ ] The [home page](https://aws-scd-oyu.vercel.app) opens and shows your change.
- [ ] The globe turns and its pause button works.
- [ ] The main button opens the right page.
- [ ] Pointing at a session changes the dot picture, and pressing it adds it to "My plan".
- [ ] "Save as an image" and the share card download a picture. On a phone they open the share sheet.
- [ ] Both walking routes show on the map, and "Copy address" works.
- [ ] The game starts, can be played to the end and closes.
- [ ] Speaker photos and sponsor logos are visible.
- [ ] The [code of conduct](https://aws-scd-oyu.vercel.app/rules) opens, and a wrong address shows the 404 page.
- [ ] The [countdown picture](https://aws-scd-oyu.vercel.app/api/countdown) shows the same number of days as the site, and its seconds run. It does the same in the [README](https://github.com/AvazAsgarov/aws-scd-baku).
- [ ] On a phone the menu works and the page does not scroll sideways.
- [ ] The browser console has no errors. "Hello from Baku" is meant to be there.

An old logo or photo means the browser kept its copy. Give the new file another name; [ARCHITECTURE.md](ARCHITECTURE.md#caching-and-security) explains why.

If a merge does not show up, look at **Deployments** in the Vercel project. A failed build leaves the previous version online.

## The countdown in the README

The picture at the top of the README comes from two Vercel Functions. Vercel finds them in `api/` by itself, next to the static site. Files there that start with `_` are not addresses.

| File | What it is |
| --- | --- |
| `api/countdown.ts` | `/api/countdown`, the picture |
| `api/countdown-still.ts` | `/api/countdown-still`, the same without the clock, for people who asked their device for less motion. The README chooses it with `<picture>`, because a browser does not pass that wish on to a picture |
| `api/_type.ts`, `api/_glyphs.ts` | Sets words as shapes, and the shapes. `docs/images/glyphs.py` writes them from the site's font |
| `api/tsconfig.json` | Turns `.ts` in imports into `.js` for Vercel. Without it the function builds and then fails when somebody opens it |

**How it can run without scripts.** GitHub shows pictures through its own proxy, which allows CSS inside an SVG, but no scripts and no fonts. So the function works out the time left when it is asked. Every digit of the clock is a strip of digits behind a small window, and CSS moves the strip by one step at the right second. The numbers and words are shapes.

**What it counts.** The same as the site: days to the first of the month while `date` in `src/data/event.ts` is empty, then days to the day. They are calendar days in Baku, and the clock counts to the next midnight. On the day it says "We meet today", afterwards "Thank you for coming" with the date. The words are in the function, so look at it when you change those on the site.

**How it stays true.** The answer forbids every copy (`no-store`), and the proxy passes this on. If somebody leaves the page open, the next day steps forward at midnight by itself, three times. After that the picture shows the month or the day without a number. If a proxy kept an old copy in spite of the headers, the picture could not know it, and would be late by the age of that copy. Then ask for a new one with the address of the picture on the GitHub page, it starts with `camo`:

```bash
curl -X PURGE https://camo.githubusercontent.com/...
```

**Cost and safety.** A picture takes under a millisecond and about 12 KB. The functions read nothing from a request but its method, and answer anything except GET and HEAD with 405. They need no secrets and no environment.

**To look at it** without a deploy, run this and open the file in a browser. Any moment can be given:

```bash
node -e "import('./api/countdown.ts').then((m) => process.stdout.write(m.picture(Date.parse('2027-03-31T23:59:50+04:00'))))" > countdown.svg
```

`npx tsc -p api` checks the types. CI runs it too.

## Rolling back

If a new version is broken, bring the old one back first and look for the cause afterwards. You need access to the Vercel project.

1. On the project's page in Vercel, press **Instant Rollback** in the **Production Deployment** box.
2. Choose the previous version, then **Continue** and **Confirm Rollback**.

The Hobby plan can go back one version only. Then fix the problem, or undo the pull request with GitHub's **Revert** button.

**After a rollback, Vercel stops putting new versions on the main address.** When the fix is ready, press **Manage** on the project's page, choose the new version and **Confirm**.

Without access to Vercel, **Revert** on GitHub also brings the old version back. It takes as long as a normal build.

More: [Vercel, Instant Rollback](https://vercel.com/docs/instant-rollback).

## Releasing a version

What changed in each version is on the [Releases page](https://github.com/AvazAsgarov/aws-scd-baku/releases). There is no changelog file. Small content changes don't need a version.

1. Pick the number. Text and fixes: `3.0.1`. Something new for visitors: `3.1.0`. A rebuilt site: `4.0.0`.
2. Change it in the pull request that finishes the work. The command updates `package.json` and `package-lock.json` together:

   ```bash
   npm version 3.0.1 --no-git-tag-version
   ```

3. Merge, and go through the [checklist](#check-the-live-site).
4. If the live site is right, tag it:

   ```bash
   git switch main
   git pull
   git tag v3.0.1
   git push origin v3.0.1
   ```

5. On GitHub, [draft a release](https://github.com/AvazAsgarov/aws-scd-baku/releases/new) from the tag. **Generate release notes** lists the merged pull requests. Keep what visitors will notice and say it in plain words.

## How Vercel is set up

| What | Where |
| --- | --- |
| Build commands, redirects and response headers | `vercel.json` |
| Node.js version | `engines` in `package.json`. CI uses the same |
| Server code | `api/`, two functions for the countdown in the README |
| Site address | `url` in `src/data/event.ts`. Canonical links, previews, the sitemap and `robots.txt` take it from there |
| Visitor numbers | **Analytics** in the Vercel project |
| Loading speed for real visitors | **Speed Insights** in the Vercel project |

The analytics scripts use no cookies and are only added to builds on Vercel, so a local build does not have them.

The repository belongs to a personal GitHub account. If the connection to Vercel ever has to be made again, the owner of the repository has to do it, because Vercel does not let a collaborator connect it. Pushes by collaborators deploy as long as the repository is public. A preview for a pull request from a fork waits until a member of the Vercel project allows it.

More: [Vercel and Git](https://vercel.com/docs/git).
