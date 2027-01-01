# Deploying

The site runs on Vercel at https://aws-scd-baku.vercel.app. Deploying needs access to the Vercel project; access to GitHub is not enough. There are no environment variables or secrets.

Until the project has [moved](#moving-the-vercel-project) and is [connected to GitHub](#connecting-github), someone with access deploys by hand.

## Deploying by hand

Once per computer:

```bash
git clone https://github.com/AvazAsgarov/aws-scd-baku.git
cd aws-scd-baku
npx vercel login
npx vercel link
```

When `link` asks for a project, choose the **existing** one that has the address `aws-scd-baku.vercel.app`. A new project would open at another address and leave the old one unchanged. If it is not in the list, your account has no access to it.

For every deployment:

```bash
git switch main
git pull
git status
npm ci
npm run typecheck
npm run build
npx vercel --prod
```

`git status` must say "nothing to commit, working tree clean". Vercel uploads the folder on your computer, not the code on GitHub, so unfinished changes would go live too.

`npx vercel` without `--prod` gives you a preview link and leaves the live site alone.

## Moving the Vercel project

The project belongs to the Vercel account of `1brah1m0f`. Vercel can move a project to an account with a different owner through a claim link. The site stays online and keeps its address.

1. The current owner creates a transfer request, with the project's name in place of `<project>`:

   ```bash
   npx vercel login
   npx vercel api /projects/<project>/transfer-request -X POST
   ```

2. The answer contains a `code` that is valid for 24 hours. The current owner sends this link privately, because anyone who has it can take the project:

   ```
   https://vercel.com/claim-deployment?code=<code>
   ```

3. The new owner opens the link, signs in, chooses their team and presses **Transfer**. It takes between 10 seconds and 10 minutes, and nobody can deploy during that time.
4. The new owner [connects GitHub](#connecting-github), then runs `npx vercel link` again on their computer.

More: [Vercel, transferring a project](https://vercel.com/docs/projects/transferring-projects).

## Connecting GitHub

After this, every merge to `main` deploys by itself and every pull request gets a preview link.

The repository belongs to a personal GitHub account, so **only its owner can connect it**. A collaborator cannot. That is why the Vercel project moves first.

1. In the Vercel project, open **Settings**, then **Git**.
2. If another repository is connected, press **Disconnect**.
3. Choose GitHub and connect `AvazAsgarov/aws-scd-baku`. If it is not in the list, give Vercel's GitHub app access to it.
4. Under **Settings**, **Environments**, **Production**, check that the branch is `main`.
5. Merge a small change and look for it under **Deployments**. Connecting does not deploy the code that is already there.

Pushes by collaborators deploy too, as long as the repository is public. If it becomes private on Vercel's Hobby plan, only commits by the owner of the Vercel account deploy. A preview for a pull request from a fork needs approval from a member of the Vercel project.

More: [Vercel and Git](https://vercel.com/docs/git).

## Check the live site

Open it in a private window:

- [ ] The [home page](https://aws-scd-baku.vercel.app) opens and shows your change.
- [ ] The globe turns and its pause button works.
- [ ] "Join on Luhive" opens the right page.
- [ ] A chosen session goes into the plan and is still there after a reload.
- [ ] The share card and the schedule image download.
- [ ] Speaker photos, sponsor logos and the map are visible.
- [ ] "Source code" opens this repository.
- [ ] The [code of conduct](https://aws-scd-baku.vercel.app/rules) opens, and a wrong address shows the 404 page.
- [ ] On a phone the menu works and the page does not scroll sideways.
- [ ] The browser console has no errors. "Hello from Baku" is meant to be there.

An old logo or photo means the browser kept its copy. Give the new file another name; [ARCHITECTURE.md](ARCHITECTURE.md#caching) explains why.

## Rolling back

If a new version is broken, bring the old one back first and look for the cause afterwards.

1. On the project's page in Vercel, press **Instant Rollback** in the **Production Deployment** box.
2. Choose the previous version, then **Continue** and **Confirm Rollback**.

Or from the terminal, with the address from the **Deployments** list:

```bash
npx vercel rollback <deployment-url>
```

The Hobby plan can go back one version only. Then fix the problem, or undo the pull request with GitHub's **Revert** button.

**After a rollback, Vercel stops putting new versions on the main address.** When the fix is ready, press **Manage** on the project's page, choose the new version and **Confirm**, or run:

```bash
npx vercel promote <deployment-url>
```

More: [Vercel, Instant Rollback](https://vercel.com/docs/instant-rollback).

## Releasing a version

What changed in each version is on the [Releases page](https://github.com/AvazAsgarov/aws-scd-baku/releases). There is no changelog file.

1. Pick the number. Text and fixes: `2.0.1`. Something new for visitors: `2.1.0`. A rebuilt site: `3.0.0`.
2. Change it in a branch, then open and merge a pull request. The command updates `package.json` and `package-lock.json` together:

   ```bash
   git switch main
   git pull
   git switch -c release-2.0.1
   npm version 2.0.1 --no-git-tag-version
   ```

3. Deploy and go through the [checklist](#check-the-live-site). If GitHub is connected, the merge has already deployed it.
4. If the live site is right, tag it:

   ```bash
   git switch main
   git pull
   git tag v2.0.1
   git push origin v2.0.1
   ```

5. On GitHub, [draft a release](https://github.com/AvazAsgarov/aws-scd-baku/releases/new) from the tag. **Generate release notes** lists the merged pull requests. Keep what visitors will notice and say it in plain words.
