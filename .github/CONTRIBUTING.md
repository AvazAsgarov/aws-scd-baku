# Contributing

Thank you for helping. There are three ways in:

- **You have a name, a logo or a correction, but don't want to touch code.** [Open an issue](https://github.com/AvazAsgarov/aws-scd-baku/issues/new/choose) and we will add it.
- **You want to change text, a speaker or a sponsor yourself.** The [content guide](../docs/CONTENT.md) has every step.
- **You want to change how the site works or looks.** Read on. [STATUS.md](../docs/STATUS.md) says what is open and what has already been decided.

## Before you start

Look through the [issues](https://github.com/AvazAsgarov/aws-scd-baku/issues), or open one for your idea. Comment "I'll take this" so that nobody does the same work twice, and assign yourself if you have write access. If someone already has it, ask them first. If you have to stop, say so in the issue. Small fixes such as a typo need no issue.

## Making a change

1. [Run the site](../README.md#run-it) on your computer. Without write access, fork the repository first and clone your fork.
2. Branch from an up-to-date `main`. Nobody pushes to `main` directly.

   ```bash
   git switch main
   git pull
   git switch -c content/sponsor-acme
   ```

3. Make the change and look at it on a wide screen and at phone width.
4. Run the three checks. GitHub runs the same ones on your pull request.

   ```bash
   npm run typecheck
   npm run build
   npm run check:site
   ```

5. Commit, push and open a pull request to `main`. Vercel adds a link to a preview of the site with your change.

   ```bash
   git add -A
   git commit -m "Add Acme to sponsors"
   git push -u origin content/sponsor-acme
   ```

Start the branch name with `content/`, `design/`, `fix/`, `feature/` or `docs/`, in lower case with hyphens: `fix/menu-on-iphone`.

## What we look for

- One topic per pull request, with before and after screenshots if the page looks different. Open a draft if it is not finished.
- A title in plain English that says what changed: `Fix menu on small phones`. Release notes are written from these titles.
- Only confirmed speakers, sponsors, numbers and dates, and only images we have permission to use.
- Site text in `src/data/`, not inside components. Site text, code comments and documents in English.
- No new packages without agreement in an issue.
- Updated documents, if you changed something they describe. Facts about the event are in the [README](../README.md) too; the [content guide](../docs/CONTENT.md#when-something-new-arrives) lists every place.

[DESIGN.md](../docs/DESIGN.md) has the rules for how the site looks, and [ARCHITECTURE.md](../docs/ARCHITECTURE.md) explains the code. If you work with an AI tool, point it at [AGENTS.md](../AGENTS.md) and read what it wrote before you send it. You answer for the result.

## Review and merge

Someone other than the author reviews every change; [CODEOWNERS](CODEOWNERS) says who is asked. Reviewers open the preview themselves and explain why something should change. When the checks are green and the review is approved, use **Squash and merge** and delete the branch. The change is live a minute or two later.

Each kind of decision has one role behind it. One person can hold several.

| Role | Decides |
| --- | --- |
| Content | Date, speakers, sponsors, programme and wording, confirmed with the organisers |
| Design | Look, motion and the rules in DESIGN.md |
| Code | Structure, packages and speed |
| Release | Version numbers, release notes, Vercel and rollback. The steps are in [DEPLOY.md](../docs/DEPLOY.md) |

If people disagree, write it down in the issue and the matching role decides. To reopen an earlier decision, start with an issue.

## When there is a conflict

It is usually in `src/data/text.ts` or `src/data/event.ts`, because everybody edits those. On a fork, press **Sync fork** on GitHub first and use your fork's `main`.

```bash
git fetch origin
git merge origin/main
```

Keep what is needed from both sides and remove the `<<<<<<<` and `>>>>>>>` markers. If you don't understand someone else's lines, ask before deleting them. Then run the checks, commit and push.

Two kinds of files should never be merged by hand:

- **`package-lock.json`**: fix `package.json`, then run `git checkout origin/main -- package-lock.json` and `npm install`.
- **Generated files** (`public/baki.svg`, `public/cover.jpg`, `public/map.svg`, `src/assets/map.json`): fix the script, then run `npm run assets` or `npm run map`. The SVG files in `docs/images/` come from `node docs/images/make.mjs`.
