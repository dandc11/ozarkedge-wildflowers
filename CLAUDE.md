# Ozarkedge Wildflowers

Next.js 16 (App Router) site about native Arkansas wildflowers. Sanity.io CMS, PostCSS, deployed on Vercel. **JS-first — TypeScript is used only where convenient (Server Actions in `app/actions.ts`, migration scripts under `migrations/`). No Tailwind CSS. Tailwind was fully removed — do not add Tailwind classes.**

## Commands

```bash
npm run dev          # Start dev server
npm run build        # Production build
npm test             # Run tests (Jest)
npm run test:watch   # Jest in watch mode
npm run lint         # ESLint
npm run lint:fix     # Prettier + ESLint fix
```

## Architecture

- **Sanity Studio** is hosted by Sanity at `https://ozarkedgewildflowers.sanity.studio` (not embedded in the Next.js app). Deploy Studio changes with `npx sanity deploy`. See `docs/SANITY_HOSTED_STUDIO.md`.
- **React Server Components by default.** Only add `'use client'` when hooks or browser APIs are required.
- **Missing data** — Check `data?._id` and call `notFound()` from `next/navigation` when absent. Use fallback pattern: `queryResponse?.data?.[0] ?? null`.

## Key Conventions

**Data fetching** — Always use `sanityFetch` from `sanity/lib/sanity.live.js`. Never bare `client.fetch`. Pass `perspective` and `stega` based on `draftMode()`.

**GROQ queries** — Centralize in `sanity/lib/queries.js` using `GET_*_QUERY` naming. Use fragment functions from `sanity/lib/queryFragments.js`.

**Images** — Use `<ResponsiveImage>` (server/static) or `<InteractiveImage>` (client/lightbox). Never Next.js `<Image>` directly. Always include `lqip` and `palette` in image queries.

**Styles** — All styles go in `/styles/`. Never inline styles in components (data-driven values bridge through inline custom properties). Use PostCSS, CSS nesting, and CSS variables from `styles/variables.css`, `styles/colors.css`, and `styles/seasons.css`. **[DESIGN.md](DESIGN.md) is the canonical design-system reference** (tokens, tiers, season model, usage rules). Any change/addition/removal of tokens or major style patterns must update DESIGN.md in the same PR.

**Stega cleaning** — Use `stegaClean()` only for non-editable DOM values (class names, URLs, keys, data attributes). Never clean user-visible text — it needs steganography markers for Visual Editing.

**Draft content & automated preview tools** — Draft-only Sanity content (unpublished edits) is invisible to automated browser/preview tooling, since the default `sanityFetch` perspective is `published` and Draft Mode requires hitting `/api/draft-mode/enable` with a secret from `.env.local`. Never read or expose that secret to enable Draft Mode programmatically. When verifying UI changes that depend on unpublished content, ask the developer for a screenshot instead.

## Skills

Canonical Agent Skills live in `.claude/skills/*/SKILL.md`. `.github/skills/*/SKILL.md` are symlinks to the same files, kept in sync automatically so GitHub Copilot CLI (which also scans `.github/skills/`) sees identical content — never edit a `.github/skills/` file directly, edit the `.claude/skills/` original.

- **image-components** — three-tier image architecture (`ResponsiveImage`/`InteractiveImage`/never raw `<Image>`) and required GROQ image metadata
- **sanity-migrations** — safe migration authoring/execution workflow
- **testing** — Jest + RTL conventions and Sanity mock data workflow
- **groq-queries** — query naming, fragments, dereferencing, and polymorphic Portable Text projection
- **github-issue-and-branch-workflow** — issue templates/labels and the CI-enforced branch/PR naming rules
- **pr-self-review** — repo-specific pre-PR checklist (pattern compliance, a11y, styles, security, testing)
- **claude-design-workflow** — the Claude Code ↔ Claude Design loop for design-system work: divergent/convergent split, thin-brief handoff, four approval gates, DESIGN.md (design.md convention) as shared source of truth

## Code Style

- ES2022+: `const` by default, async/await, optional chaining, nullish coalescing, JSDoc for exported functions.
- Naming: camelCase for functions/variables, PascalCase for components, UPPER_SNAKE_CASE for constants, kebab-case for CSS classes.

## Security

- Never attach or reference `.env.local` in AI chat context. Rotate immediately if credentials are exposed.
- Mux API credentials are stored in the Sanity dataset (`secrets.mux`), not in env vars.
- **Never put proper names or personally identifying information (real people's names, emails, phone numbers, addresses) in code, comments, docs, or skills.** Refer to people by role instead (e.g. "the content editor", "the project owner"). Sanity/GitHub **identifiers** (member ids like `pdGwIDhXG`, `sanityUserId`, usernames) are fine — they're opaque and non-identifying. This does not apply to legitimate site content (e.g. a wildflower's common name, image alt text) or to dataset backups, which faithfully snapshot that content.

## Git Workflow

- Branch format: `{type}/issue-{NUMBER}-{slug}` (`{type}` ∈ `feature` default, `research`, `fix`) — created at **pickup time** (when work actually starts), not when the issue is opened, so the branch forks from current `main` instead of going stale. **Claude-authored branches add a leading `claude/` prefix** for provenance; **human branches stay bare** (CI accepts either). Claude creates the branch itself per `.claude/skills/github-issue-and-branch-workflow/SKILL.md` — the single source of truth for the exact regex and CI behavior.
- PR title format: `Closes #{NUMBER}: Description` or `Fixes #{NUMBER}: Description`. The `validate-pr-linking` Action **requires** the title to start with `Closes #N`/`Fixes #N` where `N` matches the issue number in the branch name — a non-conforming title (e.g. `… (part of #N)`) fails the check. This means **one issue per PR**: for sub-tasks of an umbrella issue, open a dedicated issue (so its own `Closes #N` is accurate) rather than pointing multiple PRs at the umbrella. **Exception — fixes to merged work:** when code review, testing or the project owner's acceptance testing finds problems in work an issue already shipped, fix them under the original issue instead of opening a new one. Leave a comment on that issue listing what is being fixed, and open a second PR titled `Fixes #N: …` from a new branch for the same issue (e.g. `claude/fix/issue-{N}-review-fixes`). A closed issue is fine: the branch check only warns.
- Always assign `dandc11` when creating issues; use the `/create-issue` prompt for issue creation
- New issues are automatically added to the [Ozarkedge project board](https://github.com/users/dandc11/projects/1) by the `add-issues-to-project` Action — no manual step needed
- Every new issue must get an appropriate label from the existing set (`bug`, `enhancement`, `documentation`, `devops`, `dependencies`, `sanity`, `audit`, `research`, `question`, `Studio`, `help wanted`) — don't leave issues unlabeled
- Workflow: issue created → (when picked up) branch created off current `main` (`claude/{type}/issue-{N}-{slug}` for Claude, bare for humans) → commit/push → PR titled `Closes #{N}` → merge
- **Wait for Copilot's review before calling a PR ready.** After opening a PR, Claude watches it (PR activity subscription or auto-fix) until Copilot's review arrives, usually 2–6 minutes. Claude then fixes or answers its comments in the same PR, so review fixes don't need a follow-up issue after merge. **Cap the wait at 15 minutes:** automatic Copilot reviews may no longer run, so if no Copilot review or `copilot-pull-request-reviewer` check run has appeared by then, report the PR as ready and say that no review arrived. Never hold a PR open waiting on a review that may not come.

See `docs/BRANCH_AUTOMATION_SETUP.md` for full automation details.

## Docs

- [Design system reference (canonical)](DESIGN.md)
- [CSS engineering guidelines](docs/CSS_GUIDELINES.md)
- [Testing guide](docs/TESTING_GUIDE.md)
- [Sanity Live + Draft Mode](docs/SANITY_LIVE_DRAFT_MODE.md)
- [Caching & revalidation (#326)](docs/CACHING.md)
- [Sanity Hosted Studio](docs/SANITY_HOSTED_STUDIO.md)
- [Sanity Migrations](.claude/skills/sanity-migrations/SKILL.md) (skill)
- [Backup & rollback runbook](docs/BACKUP_AND_ROLLBACK.md)
- [Branch automation setup](docs/BRANCH_AUTOMATION_SETUP.md)
- [Plant relationships queries](docs/PLANT_RELATIONSHIPS_QUERIES.md)
- [Dev dataset (#301)](docs/DEV_DATASET.md)
- [TypeScript migration plan (#310)](docs/TYPESCRIPT_MIGRATION_PLAN.md)
- [Design system plan (#197)](docs/DESIGN_SYSTEM_PLAN.md)
