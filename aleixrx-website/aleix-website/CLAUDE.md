# CLAUDE.md

Guidance for working in this repository. See `aleixrx-website/aleix-website/docs/` for the
authoritative specs — this file summarizes them and adds operational detail.

## What this is

Personal CV / portfolio website for Aleix Rodriguez. A **SPA-like** site built with Next.js
(App Router), React, TypeScript and Bootstrap. Content is static — no backend, no API.

## ⚠️ Next.js version

This project uses **Next.js 16.5.1** and **React 19.2.4**, which are newer than the model's
training data and contain **breaking changes** in APIs, conventions, and file layout.

## Agents workflow

Project subagents live in `.claude/agents/`:

- `frontend-developer` — senior front-end developer; implements and refactors code.
- `code-reviewer` — read-only reviewer of the `frontend-developer`'s changes.

**Rule:** whenever the user asks for work done by the `frontend-developer` agent, once it
finishes, **always ask the user whether they want the `code-reviewer` agent to analyze the
changes**. Only run the review if the user says yes. Relay the reviewer's findings to the user
(must change / should improve / optimize) and do not apply fixes unless the user asks.

## Project location

The app does **not** live at the repo root. It is nested:

```
C:\dev\Projects\aleixrc-website\aleixrc-website\   <- repo root (you are here)
└─ aleixrx-website\aleix-website\                  <- the actual Next.js app
```

Run all `npm` commands from `aleixrx-website/aleix-website/`.

## Commands

From `aleixrx-website/aleix-website/`:

- `npm run dev` — start the dev server (http://localhost:3000)
- `npm run build` — production build
- `npm run start` — serve the production build
- `npm run lint` — ESLint (`eslint-config-next`)

> No test runner is configured in `package.json` yet, even though the docs call for TDD
> (see "Testing" below). If you add tests, you must first add the tooling (e.g. Vitest/Jest +
> React Testing Library) and a `test` script — and get that dependency change approved first.

## Stack

- **Next.js 16** (App Router, `src/app`)
- **React 19**
- **TypeScript 5** (`strict: true`)
- **Bootstrap 5.3** for styling
- Path alias: `@/*` → `./src/*`

Dependencies are kept minimal. **Do not add new libraries without explicit approval.**

## Architecture

Three-layer structure under `aleixrx-website/aleix-website/src/`:

```
src/
  app/                 Routing + page composition only (no business logic)
    layout.tsx         Wraps pages in ThemeProvider → I18nProvider → AppShell
    page.tsx           "/"        → Dashboard (About me)
    skills/page.tsx    "/skills"  → Skills
    projects/page.tsx  "/projects"→ Projects
    globals.css

  features/            One module per section; self-contained
    dashboard/  skills/  projects/
      components/       Feature-specific UI
      model/            Types + pure data (e.g. skills/model/skills.ts)
      index.ts          Public surface (barrel export)

  shared/              Reusable, feature-agnostic
    components/layout/  AppShell, Header, Sidebar, Footer
    components/{i18n,theme}/  LanguageSwitcher, ThemeToggle
    lib/data/           Static typed data (nav, profile)
    lib/i18n/           I18nProvider + dictionaries (en/es)
    lib/theme/          ThemeProvider (light/dark)
    types/              Shared types (e.g. nav)
```

### Layering rules (enforce strictly)

- `app/` may import from `features/*` and `shared/*`.
- `features/*` may import from `shared/*`, but **not** from other features.
- `shared/*` **must not** import from `features/*`.
- Domain/`model` code must be **pure** and must not depend on React.

### Data strategy (no API)

All content is local and typed. Static data lives in `shared/lib/data/*.ts` or a feature's
`model/*.ts`, exported as typed structures (e.g. `Skill[]`, `NavItem[]`). Keep it simple —
avoid speculative repository abstractions.

### i18n & theme

- Two locales, `en` (default) and `es`, defined in `shared/lib/i18n/dictionaries.ts` as a flat
  key map. Add a key to **both** `en` and `es` (the `es` type is pinned to `keyof typeof en`,
  so a missing key is a type error). Consume strings via the I18n context, not hardcoded text.
- Light/dark theme is provided by `ThemeProvider`; `layout.tsx` sets `suppressHydrationWarning`.

## Conventions

- **Never write comments in code** (no inline, block or JSDoc comments) unless the user
  explicitly asks for a comment. Code must explain itself through clear naming and structure.
- Components `PascalCase` (`Sidebar.tsx`), hooks `useThing.ts`, pure modules `thing.ts`.
- One job per component; split components over ~150 lines.
- Presentational components take data via props and emit events via callbacks — no data/business
  logic inside UI. Lift orchestration into a feature-level hook instead of prop-drilling.
- TypeScript strict at module boundaries; avoid `any` (if truly unavoidable, ask the user first instead of leaving a TODO comment).
- Bootstrap: use classes consistently, prefer semantic HTML, keep layouts responsive.

### Accessibility baseline

Every input has a label or `aria-label`; use semantic elements (`nav`/`main`/`aside`/`header`);
buttons have text or `aria-label`; focus states stay visible.

### Secrets & sensitive data

This is a **public repository**: anything committed stays in the GitHub commit history, even if
it is later deleted. Therefore:

- **Never** commit API keys, tokens, passwords, private keys, credentials, connection strings or
  any other sensitive/personal data (private emails, phone numbers, addresses) to the project.
- Do not hardcode secrets in source, config files (`next.config.ts`, etc.), docs or tests.
- If a secret is ever needed, load it from environment variables via a local `.env*` file that
  is git-ignored, and never commit that file. Only `NEXT_PUBLIC_*` values reach the browser, so
  never put a secret behind that prefix.
- Before committing, check the diff for sensitive data. If a secret is ever committed, treat it
  as compromised: rotate/revoke it immediately — removing it in a new commit is not enough.

## Testing (TDD-friendly, once tooling exists)

Intended workflow: write a failing test → minimal implementation → refactor. Prefer
behavior-driven React Testing Library tests; unit-test pure `model` logic without the DOM.
Co-locate tests (`Component.test.tsx`, `mapper.test.ts`). Don't assert on Bootstrap class names
unless they're core behavior.

## Definition of done (per task)

- [ ] Types correct, no `any`
- [ ] Follows the folder/layering rules above
- [ ] Compiles (`npm run build`) and lint passes (`npm run lint`)
- [ ] No dead code or unused exports/abstractions
- [ ] Sidebar + navigation still works; UI stays accessible and responsive
- [ ] i18n keys added to both `en` and `es`
- [ ] No API keys, passwords or other sensitive data in the diff

## Reference docs

- `aleixrx-website/aleix-website/docs/PROJECT_BRIEF.md` — goal, stack, scope, MVP
- `aleixrx-website/aleix-website/docs/ARCHITECTURE.md` — layering, data, state, testing
- `aleixrx-website/aleix-website/docs/CONVENTIONS.md` — code style, UI, a11y, checklist
- `aleixrx-website/aleix-website/AGENTS.md` — the Next.js-16 "read the docs first" rule
