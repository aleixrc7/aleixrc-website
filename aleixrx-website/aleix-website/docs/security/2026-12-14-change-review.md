# Security audit: Change review, 2026-12-14

## 1. Summary

| Item | Value |
| --- | --- |
| Mode | Change review |
| Target | Branch `feature-init-project` (HEAD `704ae68`), **uncommitted working tree**. Scope limited to the remediation of `2026-12-14-full-audit.md`: `package.json`, new `package-lock.json`, new `.npmrc`, `next.config.ts`, and the version string in `CLAUDE.md`. The other modified source files predate these fixes and were covered by the full audit, so they were not re-reviewed |
| Environment | Local production build (`npm run build`, then `next start -p 3100`). The audit server was stopped at the end. Port 3000 was not touched |
| Deployment target | None yet, so no production or passive checks were run |

**Tools used**

| Area | Tool | Result |
| --- | --- | --- |
| Dependencies | `npm audit --omit=dev` and `npm audit` (in the project, against the new lockfile) | 0 vulnerabilities in both |
| Supply chain | `npm audit signatures`, lockfile inspection with a Node script, `npm ls --all`, `npm explain` | 345 packages with verified registry signatures, 74 with attestations. All 352 `resolved` URLs on `https://registry.npmjs.org/`, all with `sha512` integrity. No git, tarball, `file:` or `link:` deps. One install script (dev only, see review notes). `npm ls --all` clean |
| Secrets | gitleaks `dir` (Docker `zricethezav/gitleaks:latest`, `--redact`) on the changed files, plus manual grep | No leaks. gitleaks skips `package-lock.json` by its default allowlist, so the lockfile was checked manually: the only non-registry hosts are `funding` URLs (github.com, opencollective.com, tidelift.com, patreon.com, feross.org, eslint.org) |
| Build | `npm run build`, `npm run lint` | Build passes on Next.js 16.5.1 (Turbopack), all 4 routes static. Lint passes. No `*.map` in `.next/static` |
| CSP in the browser | Headless Chrome via the DevTools protocol (script kept outside the repo), listening for `securitypolicyviolation`, console errors and failed requests on `/`, `/skills`, `/projects`, a 404, a client-side navigation and the theme/language buttons | 0 CSP violations, 0 blocked requests, only same-origin requests. Theme script, hydration, avatar image, client navigation (RSC fetches) and the theme toggle all work |
| DAST | OWASP ZAP baseline (Docker `ghcr.io/zaproxy/zaproxy:stable`) against `http://host.docker.internal:3100` | 0 FAIL, 3 WARN, 65 PASS (full audit: 0 FAIL, 7 WARN, 61 PASS) |
| Headers | `curl -sI` on `/`, `/skills`, `/projects`, `/does-not-exist`, a `/_next/static` JS and CSS chunk, a missing `/_next/static` file, `/_next/image` and `/favicon.ico` | All security headers present on every response. `X-Powered-By` absent |

**Findings per severity (new in this review)**

| Critical | High | Medium | Low | Informational |
| --- | --- | --- | --- | --- |
| 0 | 0 | 0 | 1 | 1 |

All five targeted findings (SEC-001, 002, 003, 005, 006) are fixed in the working tree. The fixes are **not committed yet**, so they don't protect anything until they are committed and deployed.

## 2. Findings

### SEC-012: CSP `script-src 'unsafe-inline'` trade-off is not documented

- **Severity:** Low
- **Affected:** `next.config.ts:7` (`script-src 'self' 'unsafe-inline'`); response header `Content-Security-Policy` on every HTML route. ZAP `CSP: script-src unsafe-inline [10055]` x10
- **Description:** The policy uses option (b) from the SEC-002 recommendation: `'unsafe-inline'` on a fully static site. That choice is correct for this app. Every page contains 8 to 10 inline scripts: `themeInitScript`, the Turbopack bootstrap (`<script id="_R_">`) and the `self.__next_f.push(...)` RSC payloads. Those payloads change per page and per build, so a single static hash list in the header isn't practical. A nonce needs `proxy.ts` and turns every page into dynamic rendering, which adds the server-side surface this project avoids. The experimental `experimental.sri` option only adds `integrity` to external chunks and does not cover the inline payloads, so it would not allow removing `'unsafe-inline'` either.

  The SEC-002 recommendation asked for this trade-off to be **documented**, and the checklist requires that whenever `'unsafe-inline'` is kept. No doc in the repo mentions it (`grep -ri "unsafe-inline\|content-security" docs CLAUDE.md README.md`, excluding `docs/security/`, returns nothing). The code-comment ban in `CLAUDE.md` means the rationale can't live in `next.config.ts`. Without a written rationale, a future change could keep `'unsafe-inline'` while adding a real injection sink (an `innerHTML`, a markdown renderer, a third-party script), and nobody would notice that the CSP no longer limits script execution.
- **Steps to reproduce:**
  ```sh
  npm run build && npx next start -p 3100
  curl -sI http://localhost:3100/ | grep -i content-security-policy     # script-src 'self' 'unsafe-inline'
  curl -s http://localhost:3100/ | grep -o '<script>' | wc -l           # inline scripts present
  ```
- **Realistic impact:** None today. The app has no XSS sink (full audit review notes, unchanged by this diff), and the rest of the policy (`default-src 'self'`, `object-src 'none'`, `base-uri 'self'`, `form-action 'self'`, `connect-src 'self'`, `frame-ancestors 'none'`) still blocks loading external scripts, exfiltration with `fetch`, `<base>` hijacking and framing. The risk is a future regression that nobody notices.
- **Recommended fix:** Add a short "Security headers" section to `docs/ARCHITECTURE.md` that lists the headers, explains why `script-src` keeps `'unsafe-inline'` (static rendering, inline RSC payloads, no nonce without `proxy.ts`), and says to revisit it if any of these happen: the site gets dynamic rendering or a proxy, any HTML or markdown rendering from data, or any third-party script. **Owner:** `frontend-developer` agent.

### SEC-013: Minor CSP and Permissions-Policy tightening

- **Severity:** Informational
- **Affected:** `next.config.ts:9` and `:25`
- **Description:** I checked each directive against the real HTML, CSS and JS of the build:
  - `img-src ... data:` **is needed**: the Bootstrap CSS chunk (`0fxi_h-xzasxo.css`) uses `data:image/svg+xml` URIs for its icons. Keep it.
  - `img-src ... blob:` is **not used**. No image is created from a `blob:` URL, the app has no upload or canvas, and the image test showed no blob requests. It can be removed. The impact is negligible because a `blob:` URL can only be created by script that already runs on the page.
  - `upgrade-insecure-requests` is missing. The Next.js 16.5 CSP guide includes it in both of its sample policies. Today it has no effect because every resource is same-origin, but it guards against a future `http://` asset. It only helps in production over HTTPS.
  - `style-src 'unsafe-inline'` **is needed**: React `style` props are rendered as `style="..."` attributes (avatar, skill bar widths), and the built-in 404 page uses an inline `<style>`. Keep it.
  - `Permissions-Policy: interest-cohort=()` refers to FLoC, which Chrome has retired. It is harmless, but Chromium may log "Unrecognized feature" for it (this run didn't capture that message). Its replacement is `browsing-topics=()`.
- **Recommended fix (optional):** Change `img-src` to `'self' data:`, add `upgrade-insecure-requests` (production only, like `'unsafe-eval'` is dev only, so `http://localhost` keeps working), and replace `interest-cohort=()` with `browsing-topics=()`. Re-run the header check and the browser CSP check afterwards. **Owner:** `frontend-developer` agent.

### Discarded or accepted tool output

- **ZAP `Cross-Origin-Embedder-Policy Header Missing or Invalid [90004]` x13:** COEP/COOP/CORP only matter for cross-origin isolation (`SharedArrayBuffer`). Not needed for this site. `Cross-Origin-Opener-Policy: same-origin` is still optional hardening, as noted in SEC-006. Not a finding.
- **ZAP `Non-Storable Content [10049]` x8:** a cacheability notice for the 404 (`no-store`) and `Vary`-dependent responses. Not a security issue.
- **CSP header also sent on JS/CSS/favicon responses:** harmless. The Next.js guide suggests excluding `_next/static`, `_next/image` and `favicon.ico` from the matcher to save bytes. That is optional.

### Review notes (checked, no finding)

- **`package.json`:** `next` and `eslint-config-next` are pinned exactly to `16.5.1`, and `react`/`react-dom` stay at `19.2.4`. No dependency was added or removed. Installed tree: `next@16.5.1` with `postcss@8.5.23` and `sharp@0.35.6` (both above the vulnerable versions in SEC-001), `bootstrap@5.3.8`.
- **`package-lock.json`:** `lockfileVersion` 3, 352 packages. Its root entry matches `package.json`. The only package with `hasInstallScript` is `unrs-resolver@1.12.2`. It is **dev only**: `eslint-config-next` → `eslint-import-resolver-typescript` → `unrs-resolver`. Its `postinstall` is `node postinstall.js`, which only calls `napi-postinstall`'s `checkAndPreparePackage` to pick the native binding for the platform. That is expected, and it doesn't run in a production-only install. `sharp@0.35.x` ships prebuilt optional binaries and has no install script.
- **`.npmrc`:** 18 bytes, exactly `package-lock=true` plus a newline. No `_authToken`, `_auth`, credentials, custom registry or `ignore-scripts` override. The effective config in the project is `registry=https://registry.npmjs.org/` and `package-lock=true`. It overrides the user's global `package-lock=false`, which is the intent. Neither `.npmrc` nor `package-lock.json` is git-ignored, so both will be committed. Don't put auth tokens in this project `.npmrc` in the future, because it is public; use the user-level `~/.npmrc` for those.
- **`next.config.ts`:** no `images.remotePatterns`/`domains`, no `productionBrowserSourceMaps`, no rewrites or redirects. `'unsafe-eval'` is added only when `NODE_ENV === "development"`; the production header has no `'unsafe-eval'` (verified). The `/(.*)` matcher covers `/` and every other path, including 404s and `/_next/static`.
- **`/_next/image`:** Next keeps its own strict CSP on optimizer responses (`script-src 'none'; frame-src 'none'; sandbox;` plus `Content-Disposition: attachment`) instead of the app policy, and the other security headers are still added. It still rejects absolute external URLs (400) and path traversal (404). It is not an open proxy.
- **HSTS:** `max-age=63072000` without `includeSubDomains` (intentional until the domain is confirmed). Browsers ignore HSTS over plain HTTP, so it can only be checked after deployment over HTTPS.
- **`CLAUDE.md`:** the version string now matches the installed `next@16.5.1`. The new "Secrets & sensitive data" section contains no secrets.

## 3. Follow-up

Status against `2026-12-14-full-audit.md`. "Fixed" means fixed in the uncommitted working tree and verified on the local production build. It still has to be committed (and deployed).

| Id | Title | Previous severity | Status |
| --- | --- | --- | --- |
| SEC-001 | `next@16.2.6` known critical/high vulnerabilities | High | **Fixed.** `next@16.5.1`, `postcss@8.5.23`, `sharp@0.35.6`. `npm audit` and `npm audit --omit=dev` both report 0 vulnerabilities |
| SEC-002 | No CSP and no clickjacking protection | Medium | **Fixed.** CSP with `default-src 'self'`, `object-src 'none'`, `base-uri 'self'`, `form-action 'self'`, `frame-ancestors 'none'`, plus `X-Frame-Options: DENY`, on every route. No violations in the browser. Residual: SEC-012 (trade-off not documented), SEC-013 (optional tightening) |
| SEC-003 | No lockfile committed | Medium | **Fixed (pending commit).** `package-lock.json` exists and is consistent, `.npmrc` forces lockfile generation. Commit both files and use `npm ci` in CI and in the deployment |
| SEC-004 | Personal email in commit author metadata | Medium | **Downgraded to Informational / accepted.** The user confirmed the address is their public contact address, not private data. Optional: still enable GitHub's "Keep my email addresses private" to reduce scraping |
| SEC-005 | `X-Powered-By: Next.js` exposed | Low | **Fixed.** `poweredByHeader: false`; the header is absent on every response checked |
| SEC-006 | Missing `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, HSTS | Low | **Fixed.** All four present on every response. HSTS effectiveness still has to be verified over HTTPS after deployment |
| SEC-007 | `.env*` / `settings.local.json` not ignored outside the app folder | Low | Not in the scope of this change. Still open |
| SEC-008 | Absolute local path in `CLAUDE.md` | Informational | Not in the scope of this change. Still open (the path is still present in `CLAUDE.md`) |
| SEC-009 | Storage access not guarded against `SecurityError` | Informational | Not in the scope of this change. Not re-checked |
| SEC-010 | Third-party AI skill/plugin at the repo root | Informational | Not in the scope of this change. Unchanged |
| SEC-011 | GitHub repository protections not verified | Informational | Open (user action) |

## 4. Out of scope or not tested

- **Source files modified before the fixes** (`src/**`, `eslint.config.mjs`, `globals.css`): excluded by the scope of this review. They were covered by the full audit.
- **Git-history secret scan:** the changes are uncommitted, so there are no new commits to scan. gitleaks ran on the changed files directly. Run `gitleaks git . --redact --log-opts="master..HEAD"` again once they are committed.
- **Production and passive checks** (TLS, HSTS over HTTPS, hosting headers that might duplicate or override `next.config.ts`, DNS): there is no deployment target yet. If the site ends up as a static export (`output: "export"`), `headers()` in `next.config.ts` **does not apply**, and every header must be configured on the host instead.
- **ZAP:** baseline (passive) mode only, no active scan.
- **Semgrep:** not re-run. The diff adds no application code paths, only configuration that was reviewed by hand.
- **Port 3000:** not touched. When the audit server was stopped, nothing was listening on port 3000. Its state at the start of this review was not recorded.
- **Build cache:** `npm run build` regenerated the git-ignored `.next/` folder, which the full audit had also done. If a server on port 3000 serves from this same folder, it now serves the rebuilt output.

## 5. CI proposals

1. **`npm ci` + `npm audit --omit=dev --audit-level=high`** on every pull request. Now possible because the lockfile exists. Add `npm audit signatures` as a supply-chain check.
2. **Lockfile lint:** fail if `package-lock.json` contains a `resolved` host other than `registry.npmjs.org`, or a new `hasInstallScript` package (for example with `lockfile-lint` run through `npx`, without adding it as a dependency).
3. **Header check against the build:** `npm run build && next start -p 3100 &`, then assert that `Content-Security-Policy` (containing `frame-ancestors 'none'` and `object-src 'none'`, with no `'unsafe-eval'`), `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy` and `Strict-Transport-Security` are present and `X-Powered-By` is absent on `/`, `/skills`, `/projects` and a 404.
4. **CSP smoke test:** a headless-browser test that loads each route and fails on any `securitypolicyviolation` event. This catches a future change (such as a new font, image host or script) that the CSP would silently break.
5. **Dependabot** for npm, so that the exact `next` pin is bumped when new advisories appear.
6. **gitleaks** on pull requests (as proposed in the full audit).
