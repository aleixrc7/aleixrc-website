# Security audit: Full audit, 2026-12-14

## 1. Summary

| Item | Value |
| --- | --- |
| Mode | Full audit |
| Target | Branch `feature-init-project`, HEAD `704ae68`, plus the uncommitted working tree (18 modified files, untracked `agents/`, `.claude/agents/security.md`, `src/shared/components/i18n/Flags.tsx`, `src/shared/lib/theme/theme.ts`). Git history: all branches (`master`, `develop`, `feature-init-project`, their `origin/*` counterparts) plus the 4 local stashes |
| Environment | Local production build (`npm run build`, then `next start -p 3100`). Port 3000 was already taken by another `next start` process the user had started, so the audit used port 3100 and left that process alone. The audit server was stopped at the end |
| Deployment target | None yet, so no production or passive checks were run |

**Tools used**

| Area | Tool | Result |
| --- | --- | --- |
| Secrets (history) | gitleaks (Docker `zricethezav/gitleaks:latest`), `git log --all --reflog` plus the 4 stashes, `--redact` | 16 commits scanned, no leaks |
| Secrets (working tree) | gitleaks `dir` mode | 11 hits, all in the git-ignored `.next/` build cache (generated per build preview/encryption keys and a minified source map). Not committed and not served to browsers, so discarded as false positives for the repo |
| Secrets/PII (manual) | `git log --all -p` grep for keys, tokens, `NEXT_PUBLIC_`, private keys, connection strings, emails, phone numbers, `mailto:`, `tel:`, local paths | No secrets. Commit author metadata, see SEC-004 |
| Image metadata | exiftool 10.80 (Docker `umnelevator/exiftool`) | `aleixCV.jpg` is a single blob (`f865173`) committed twice (repo root and `src/shared/lib/data/`). JFIF only: no EXIF, GPS, XMP, IPTC, device serials or thumbnails. Public SVGs have no `<script>`, event handlers or external `href`s |
| SAST | Semgrep (Docker `semgrep/semgrep`, `--metrics=off`), `p/typescript`, `p/react`, `p/nextjs`, `p/secrets`, run on tracked and untracked files | 0 findings |
| Lint | `npm run lint` | Passes, no output |
| Dependencies | `npm audit` against a temporary lockfile generated outside the repo (`npm install --package-lock-only --ignore-scripts`) | 1 critical, 2 high (all via `next`), see SEC-001 |
| Build output | `npm run build`, inspection of `.next/` | Build passes. All 4 routes static. No `*.map` in `.next/static`, no `NEXT_PUBLIC_*` values, no local paths in client chunks or HTML. No middleware/proxy, no route handlers apart from the built-in `favicon.ico` |
| DAST | OWASP ZAP baseline (Docker `ghcr.io/zaproxy/zaproxy:stable`) against `http://host.docker.internal:3100` | 0 FAIL, 7 WARN, 61 PASS |
| Headers | `curl -sI` on `/`, `/skills`, `/projects`, `/does-not-exist` | See SEC-002, SEC-005, SEC-006 |

**Findings per severity**

| Critical | High | Medium | Low | Informational |
| --- | --- | --- | --- | --- |
| 0 | 1 | 3 | 3 | 4 |

## 2. Findings

### SEC-001: `next@16.2.6` has known critical and high vulnerabilities (with transitive `postcss` and `sharp`)

- **Severity:** High
- **Affected:** `package.json` (`"next": "16.2.6"`); transitive `postcss@8.4.31` (nested in `next`) and `sharp@0.34.5` (optional dependency of `next`, used by the image optimizer)
- **Description:** `npm audit` reports `next` as critical, with fixes in `>=16.4.5` (npm suggests `16.5.1`, a non-major upgrade). The advisories that matter most for this app:
  - GHSA-2464-fhr4-w9xw: unauthenticated RCE in the Image Optimization API with SVG files (critical, `<=16.4.0`)
  - GHSA-2xp9-vwfh-vxw4: unauthenticated RCE in the Image Optimization API with AVIF files (critical, `<16.3.3`)
  - GHSA-p293-qw3h-jr36: unauthenticated RCE on Windows-hosted servers (critical, `<16.3.3`). The local server runs on Windows
  - GHSA-cjq9-62q9-8jv4: SSRF in Image Optimization (high, `<16.3.8`)
  - GHSA-q8wf-6r8g-63ch and GHSA-7qx7-33qx-rqx2: SVG denial of service and SVG rejection bypass in image optimization (moderate)
  - `sharp` advisories inherited from libvips, libheif and librsvg (high): GHSA-f88m-g3jw-g9cj, GHSA-rgj7-g3m4-5g8c, GHSA-wq5f-xc86-pv6w
  - `postcss` advisories (high, build time only): GHSA-6g55-p6wh-862q, GHSA-r28c-9q8g-f849

  Several other advisories (Server Actions, `use cache`, middleware bypass, rewrites, `next/og`, ISR cache poisoning) don't apply today because the app has none of those features, but they would as soon as any is added.
- **Why it matters here:** `Header.tsx` renders the avatar with `next/image`, so the `/_next/image` optimizer is live on any server running `next start`. It is restricted to local images (no `remotePatterns`), which narrows the attack surface but doesn't remove it: the optimizer still parses images with `sharp`/libvips.
- **Steps to reproduce:**
  ```sh
  mkdir <temp-dir> && cp package.json <temp-dir>/ && cd <temp-dir>
  npm install --package-lock-only --ignore-scripts
  npm audit --omit=dev
  curl -s -o /dev/null -w '%{http_code}\n' "http://localhost:3100/_next/image?url=%2F_next%2Fstatic%2Fmedia%2F<avatar-file>.jpg&w=64&q=75"   # 200: optimizer is live
  ```
- **Realistic impact:** If the site is self-hosted with `next start` (especially on Windows), an unauthenticated attacker could get remote code execution or SSRF on the host. If it is deployed as a static export or on a platform that patches the runtime, the impact is much lower, but the build-time `postcss` issues and the dependency drift remain.
- **Recommended fix:** Upgrade `next` and `eslint-config-next` to the latest patched 16.x (at least `16.4.5`, ideally `16.5.1` or newer) and re-run `npm audit`. Commit the lockfile (SEC-003) so the patched transitive versions are pinned. If the site ends up fully static, consider `output: "export"` with `images.unoptimized`, which removes the image optimizer and the server from production altogether. **Owner:** `frontend-developer` agent (needs the user's approval for the version change).

### SEC-002: No Content-Security-Policy and no clickjacking protection

- **Severity:** Medium
- **Affected:** `next.config.ts` (empty config, no `headers()`); every route: `/`, `/skills`, `/projects`, 404
- **Description:** Responses have no `Content-Security-Policy`, no `X-Frame-Options` and no `frame-ancestors`. ZAP: `Content Security Policy (CSP) Header Not Set [10038]` x5, `Missing Anti-clickjacking Header [10020]` x4.
- **Steps to reproduce:**
  ```sh
  npm run build && npx next start -p 3100
  curl -sI http://localhost:3100/ | grep -iE 'content-security-policy|x-frame-options'   # nothing returned
  ```
- **Realistic impact:** There is no XSS sink today (see the review notes below), so CSP is defence in depth. Without it, any future injection bug, or a compromised dependency, can load and exfiltrate freely. Without frame protection the site can be framed by any origin (clickjacking/UI redress). The risk is limited because the site has no authenticated actions.
- **Recommended fix:** Add `headers()` in `next.config.ts` (or the hosting config) with at least `default-src 'self'; script-src 'self' <see note>; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'`, plus `X-Frame-Options: DENY`.
  - **Note on the inline scripts:** Besides `themeInitScript`, the App Router emits several inline `self.__next_f.push(...)` RSC payload scripts in every page. A hash for `themeInitScript` alone is not enough. The options are: (a) a per-request nonce via `proxy.ts`, which turns the static pages into dynamic rendering and adds a server-side surface; or (b) `script-src 'self' 'unsafe-inline'` on a fully static site, accepting and documenting the trade-off, while still getting `object-src`, `base-uri`, `frame-ancestors` and `connect-src` protection. For a static portfolio, (b) with a documented trade-off is reasonable. Check the Next.js 16 CSP guide in `node_modules/next/dist/docs/` before implementing.
  - **Owner:** `frontend-developer` agent.

### SEC-003: No lockfile committed

- **Severity:** Medium
- **Affected:** `aleixrx-website/aleix-website/package-lock.json` is missing, in the working tree and in every commit of the history
- **Description:** Without a lockfile, builds are not reproducible, `npm audit` can't run in the project, and every install can pull different transitive versions. Drift is already visible: the local `node_modules` has `bootstrap@5.3.8`, while a fresh resolution today gives `5.3.9`. Ranges like `^5.3.3`, `^9`, `^5`, `^19` and `^20` float.
- **Steps to reproduce:** `git log --all --format=%h -- '*package-lock.json'` (empty); `npm audit` in the app folder fails with `ENOLOCK`.
- **Realistic impact:** Supply-chain exposure (a compromised or broken new minor/patch release gets installed silently), unauditable dependencies and non-reproducible deployments.
- **Recommended fix:** Run `npm install` in the app folder, commit the resulting `package-lock.json`, and use `npm ci` in CI and in the deployment. **Owner:** `frontend-developer` agent (the user must approve the lockfile commit).

### SEC-004: Personal email address in the author metadata of pushed commits

- **Severity:** Medium (see rationale)
- **Affected:** Author and committer email of 15 commits (13 already pushed to `origin/develop` and `origin/feature-init-project`, e.g. `5559081` through `704ae68`). Only the first commit, `f4f73ec`, uses the GitHub `noreply` address. The address itself is deliberately not reproduced in this report
- **Description:** The local `git config user.email` is a personal webmail address. Git commit metadata in a public repository is visible to anyone (`git log`, GitHub API, `.patch` URLs) and is routinely harvested by scrapers. There is no other personal data (phone, home address, ID) in the source, dictionaries, docs or history.
- **Severity rationale:** If the owner treats this address as private, the severity table classes it as critical ("private personal data in the history"). If the owner already publishes it as a CV contact, it is informational. It is already public on the remote, so a history rewrite would only reduce future exposure. Medium reflects that uncertainty. **The owner should confirm which case applies.**
- **Steps to reproduce:** `git log --remotes --format='%ae' | sort | uniq -c`
- **Realistic impact:** Spam, phishing and OSINT correlation with other accounts.
- **Recommended fix:** In GitHub, enable "Keep my email addresses private" and "Block command line pushes that expose my email". Set `git config user.email <id>+aleixrc7@users.noreply.github.com` for this repo. If the owner considers the address private, rewrite the history with `git filter-repo --mailmap` and force-push, coordinating with any clones. The agent did not and will not perform the rewrite. **Owner:** user.

### SEC-005: `X-Powered-By: Next.js` header exposed

- **Severity:** Low
- **Affected:** All responses; `next.config.ts` has no `poweredByHeader: false`
- **Steps to reproduce:** `curl -sI http://localhost:3100/ | grep -i x-powered-by`
- **Realistic impact:** Framework fingerprinting makes it easier to target framework advisories such as SEC-001.
- **Recommended fix:** Set `poweredByHeader: false` in `next.config.ts`. **Owner:** `frontend-developer` agent.

### SEC-006: Missing `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy` (and HSTS for production)

- **Severity:** Low
- **Affected:** All routes (ZAP `10021` x5, `10063` x5; `Referrer-Policy` absent)
- **Steps to reproduce:** `curl -sI http://localhost:3100/skills`
- **Realistic impact:** MIME sniffing of served assets, a full referrer sent on future outbound links, and browser features left enabled that the site never uses.
- **Recommended fix:** In the same `headers()` block as SEC-002, add `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()`. In production add `Strict-Transport-Security: max-age=63072000` (add `includeSubDomains` once the domain is confirmed). `Cross-Origin-Opener-Policy: same-origin` is optional hardening (ZAP `90004` is advisory only for this site). **Owner:** `frontend-developer` agent (HSTS may be set by the host instead: user).

### SEC-007: `.env*` and `.claude/settings.local.json` are not git-ignored outside the app folder

- **Severity:** Low
- **Affected:** The repo root has no `.gitignore`. Only `aleixrx-website/aleix-website/.gitignore` exists, and it doesn't cover `.claude/settings.local.json`
- **Description:** `git check-ignore` confirms that `<root>/.env`, `<root>/.claude/settings.local.json` and `aleixrx-website/aleix-website/.claude/settings.local.json` are **not** ignored. Claude Code writes per-user permissions, and sometimes MCP or env settings, to `settings.local.json`. A `git add -A` from the root would commit them. Nothing of this kind is committed today.
- **Steps to reproduce:** From the repo root: `git check-ignore -v --no-index .env .claude/settings.local.json aleixrx-website/aleix-website/.claude/settings.local.json` (no output means not ignored).
- **Recommended fix:** Add a root `.gitignore` with `.env*`, `*.pem`, `**/.claude/settings.local.json`, `node_modules/`, `.next/`, and add `.claude/settings.local.json` to the app `.gitignore`. **Owner:** user (repo root) and `frontend-developer` agent (app `.gitignore`).

### SEC-008: Absolute local path in committed `CLAUDE.md`

- **Severity:** Informational
- **Affected:** `aleixrx-website/aleix-website/CLAUDE.md:33`, introduced in commit `704ae68`
- **Description:** The doc contains the absolute Windows path of the developer's checkout. It reveals no username or secret, only the local folder layout.
- **Recommended fix:** Replace it with a relative description (`<repo root>/`). **Owner:** `frontend-developer` agent.

### SEC-009: Locale/theme storage access not guarded against `SecurityError`

- **Severity:** Informational
- **Affected:** `src/shared/lib/i18n/I18nProvider.tsx:43` (`getSnapshot` reads `localStorage` with no `try/catch`), `:63`; `src/shared/lib/theme/ThemeProvider.tsx:33`
- **Description:** Values read from storage are correctly validated against allowlists (`isLocale`, `isTheme`) and only used as dictionary keys after validation, so there is no injection risk. But browsers that block storage (e.g. "block all cookies") throw `SecurityError` on `localStorage` access. That would make the root provider's render throw and take down the whole page for those visitors. The inline `themeInitScript` already handles this case correctly.
- **Recommended fix:** Wrap the storage reads and writes in `try/catch` and fall back to `defaultLocale`/`defaultTheme`. **Owner:** `frontend-developer` agent.

### SEC-010: Third-party AI skill and plugin committed at the repo root

- **Severity:** Informational
- **Affected:** `.agents/skills/frontend-design/SKILL.md` (from `anthropics/skills`, pinned in `skills-lock.json`), `.claude/settings.json` (`enabledPlugins: example-skills@anthropic-agent-skills`)
- **Description:** Reviewed. The skill is 42 lines of design guidance with no shell commands, URLs, data-exfiltration or "ignore instructions" content. The plugin entry has no credentials. Both come from the Anthropic organisation. The agent definitions in `.claude/agents/` and the untracked `agents/` (identical copies) contain no tokens, MCP credentials or personal paths.
- **Recommended fix:** Keep reviewing skill and plugin diffs on every update (they can instruct agents that run in this repo). Consider removing the duplicate untracked `agents/` folder to avoid divergent agent definitions. **Owner:** user.

### SEC-011: GitHub repository protections not verified

- **Severity:** Informational
- **Description:** GitHub settings could not be checked (the agent does not query or change third-party services). Recommended: secret scanning with push protection, Dependabot alerts and security updates, private vulnerability reporting, and branch protection on `master` once CI or collaborators exist.
- **Owner:** user.

### Review notes (checked, no finding)

- `dangerouslySetInnerHTML` is used only in `src/app/layout.tsx:26` for `themeInitScript` (`src/shared/lib/theme/theme.ts:11`). That script is built from compile-time constants via `JSON.stringify`, reads `localStorage` and validates it against `"light"`/`"dark"` before use, and only calls `setAttribute`.
- There is no `innerHTML`, `eval`, `new Function`, `document.write` or string-based timer. No URL, query or hash values are read or rendered. i18n strings are rendered as React text. `navigator.language` is sliced and validated with `isLocale`.
- There are no external links, third-party scripts, fonts, analytics or embeds. Inline SVG flags (`Flags.tsx`) are static and `aria-hidden`.
- `next.config.ts` has no `images.remotePatterns`/`domains`. The optimizer rejects absolute external URLs (`"url" parameter is not allowed`), path traversal (`../package.json` returns 400) and SVGs (`image type is not allowed`), so it is not an open proxy.
- There are no `route.ts`, `"use server"`, middleware/proxy or API routes. The middleware manifest is empty.
- `productionBrowserSourceMaps` is not set and there are no `.map` files under `.next/static`. The 404 page shows no stack trace or internal paths (ZAP `10023` and `90022` PASS).
- No `.env*`, `*.pem` or key files appear anywhere in the history. The 4 local stashes (never pushed) were scanned too and are clean.

## 3. Follow-up

This is the first report in `docs/security/`. There are no earlier findings to track.

## 4. Out of scope or not tested

- **Production and passive checks** (TLS, HSTS in place, DNS/dangling records, hosting headers): there is no deployment target yet.
- **Hosting-specific configuration** (Vercel/GitHub Pages env vars, preview deployments): the host is not chosen yet.
- **GitHub repository settings:** not queried, by the rules of engagement.
- **The pre-existing server on port 3000** (a `next start` process started by the user, PID 7708) was not scanned or stopped. All dynamic tests used the audit's own build on port 3100.
- **ZAP** ran in baseline (passive) mode only. No active scan was run.
- **exiftool:** an older Docker build (10.80) was used because no local binary is installed. It covers EXIF/GPS/XMP/IPTC for JPEG.
- **`npm audit` results** come from a temporary lockfile resolved today outside the repo. They may differ slightly from the exact versions installed in the local `node_modules`.

## 5. CI proposals

1. **gitleaks** on every push and pull request (`gitleaks/gitleaks-action`, full history on `master`).
2. **`npm ci` + `npm audit --omit=dev --audit-level=high`** on every pull request (requires SEC-003).
3. **Dependabot** (or Renovate) for npm and GitHub Actions, weekly.
4. **Semgrep** with `p/typescript p/react p/nextjs p/secrets` on pull requests.
5. **Header check against the build:** `npm run build && next start &` then a script asserting `Content-Security-Policy`, `X-Frame-Options`/`frame-ancestors`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy` are present and `X-Powered-By` is absent.
6. **Image metadata check:** fail if any committed `*.jpg|*.jpeg|*.png|*.webp` contains GPS/EXIF (`exiftool -if '$GPSLatitude or $SerialNumber' ...`).
7. **Pre-commit hook** (local): gitleaks `protect --staged`.
