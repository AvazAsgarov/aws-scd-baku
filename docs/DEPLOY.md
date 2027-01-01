# Deploying

The site is at https://aws-scd-oyu.vercel.app. It runs on Vercel, in Avaz Asgarov's account, and the Vercel project is connected to this repository:

- A merge to `main` goes live by itself.
- Every pull request gets a preview link. Look at it before you merge.

There is nothing to run by hand, and there are no secrets to set.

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
- [ ] On a phone the menu works and the page does not scroll sideways.
- [ ] The browser console has no errors. "Hello from Baku" is meant to be there.

An old logo or photo means the browser kept its copy. Give the new file another name; [ARCHITECTURE.md](ARCHITECTURE.md#caching-and-security) explains why.

If a merge does not show up, look at **Deployments** in the Vercel project. A failed build leaves the previous version online.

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
| Site address | `url` in `src/data/event.ts`. Canonical links, previews, the sitemap and `robots.txt` take it from there |
| Visitor numbers | **Analytics** in the Vercel project |
| Loading speed for real visitors | **Speed Insights** in the Vercel project |

The analytics scripts use no cookies and are only added to builds on Vercel, so a local build does not have them.

The repository belongs to a personal GitHub account. If the connection to Vercel ever has to be made again, the owner of the repository has to do it, because Vercel does not let a collaborator connect it. Pushes by collaborators deploy as long as the repository is public. A preview for a pull request from a fork waits until a member of the Vercel project allows it.

More: [Vercel and Git](https://vercel.com/docs/git).
