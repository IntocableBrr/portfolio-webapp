# Prompt 0013 — Review Dependency Security

**Date:** 2026-12-09  
**Branch:** feature/PFL-17-monorepo-migration  
**Status:** Completed

## Original Prompt

Perform a targeted security review of the dependency vulnerabilities identified in Prompt 0012.

- Investigate the production dependency findings involving body-parser, proxy-addr, path-to-regexp, qs, and React Router.
- Identify installed versions, dependency paths, patched versions, exploitability within this application, and the smallest compatible remediation.
- Review the existing X-Forwarded-For handling and identify any risks to IP-based rate limiting.
- Distinguish production runtime risks from development and CI tooling risks.

Do not upgrade dependencies, run npm audit fix, introduce overrides, or modify application code yet. Do not assume an advisory is exploitable solely because npm reports it.

Present a concise remediation plan for approval, prioritizing genuine production risks. Preserve all existing application functionality, appearance, and behavior.

Do not access production services or modify AWS infrastructure.

Record this review as Prompt 0013 in the existing prompt journal directory. Do not commit or push.

## Codex Actions

Traced installed production dependencies with npm and checked the lockfile
ranges, advisory fixes, Express defaults, route declarations, frontend
entry point, and proxy-based rate limiting. Reviewed public App Runner and
Express proxy documentation.

## Files Changed

None.

## Decisions

- Prioritize `body-parser` 2.2.2 under Express 5.2.1. The invalid-limit
  issue fixed in 2.3.0 does not apply to the default 100 KB limit. The
  compressed JSON parser is active before contact limits and warrants an
  in-range refresh to 2.4.0 or newer. Production ingress behavior is unverified.
- `proxy-addr` 2.0.7 is fixed in 2.0.8. Express proxy trust is disabled and
  the handler reads the header directly, so the advisory's subnet condition
  is absent. Verify the ingress trust boundary independently, then propose
  validated, canonical client addresses with socket fallback for direct traffic.
- `router` 2.2.0 brings `path-to-regexp` 8.3.0. Fixed literal API paths
  lack the patterns implicated by the advisories. Refresh to 8.4.0 or newer
  within the existing range when updating the API lockfile.
- Express and body-parser share `qs` 6.15.0. The fixes are 6.15.2, 6.16.0,
  and 6.16.1 across the reported advisories. The API uses default simple
  query parsing and JSON input, with no implicated qs parse or stringify path.
  Refresh to 6.16.1 or newer within the existing range.
- `react-router-dom` 6.30.3 brings `react-router` 6.30.3 and
  `@remix-run/router` 1.23.2. The open-redirect backports include
  6.30.4 with 1.23.3 and 6.30.6. Later React Router advisories require
  7.18.0 or 7.18.3 on v7, so a v6 patch alone leaves findings.
  The app only mounts BrowserRouter. The affected routing, redirect, and
  SSR paths are absent. Prefer removal of the unused provider and
  dependency after approval and browser navigation checks.
- Keep Nx, Vite, Vitest, and ESLint findings in a tooling follow-up.
  The static frontend deploy and API runtime do not ship these tools.

## Verification

- npm dependency trees and lockfile metadata confirmed versions, ancestry,
  and compatible semver ranges. Matched advisory prerequisites to checked-in
  code and installed Express and body-parser defaults.
- No runtime vulnerability tests, live requests, dependency changes, or
  configuration changes were made. Git whitespace check passed.

## Outcome

The review identified reachable compressed body parsing as the first
dependency remediation and trustworthy client address selection as a separate
production concern. The proposed changes await approval. App Runner header
handling still needs verification in a non-production environment or through
an approved ingress configuration review.
