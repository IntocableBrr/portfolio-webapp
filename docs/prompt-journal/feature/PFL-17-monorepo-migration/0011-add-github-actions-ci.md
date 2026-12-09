# Prompt 0011 — Add GitHub Actions CI

**Date:** 2026-12-09  
**Branch:** feature/PFL-17-monorepo-migration  
**Status:** Completed

## Original Prompt

Implement a lightweight GitHub Actions CI workflow for the monorepo.

Create `.github/workflows/ci.yml` with independent frontend and backend jobs running on Ubuntu with Node.js 22.

Frontend:

- Install dependencies using `npm ci`.
- Run TypeScript checks, ESLint, automated tests, and the production build.

Backend:

- Install dependencies using `npm ci`.
- Run the automated tests, including the existing disposable PostgreSQL integration tests.
- Verify the production build and Docker image build.

General requirements:

- Use each application's own working directory and lockfile for dependency installation and caching.
- Run CI on pull requests and pushes to `develop`, `master`, and `main` to support the upcoming production branch transition.
- Use minimal GitHub Actions permissions and cancel superseded workflow runs.
- Ensure tests never access production services, credentials, or databases.
- Keep Nx optional and preserve independent application builds.
- Do not introduce deployment automation. AWS Amplify and App Runner will continue managing deployments.
- Do not modify application functionality, add dependencies, expand test coverage, or introduce unnecessary infrastructure.

Update the README with a concise explanation of the CI workflow.

Verify the workflow configuration and execute its equivalent checks locally. Distinguish local verification from checks that require execution on GitHub.

Record this implementation as Prompt 0011 in the existing prompt journal directory.

Do not commit or push.

## Codex Actions

Added independent Ubuntu CI jobs with Node.js 22 and documented their
checks and deployment boundaries in the README.

## Files Changed

- Created `.github/workflows/ci.yml`.
- Updated `README.md`.

## Decisions

- Run app-local npm commands and cache npm downloads by each app's lockfile.
- Use read-only repository access, avoid persisting checkout credentials,
  and cancel superseded runs for the same workflow and ref.
- Use the API test script's existing TypeScript build and disposable
  PostgreSQL container. Build the API image from the API directory.

## Verification

- Parsed the workflow YAML and checked the branch filters, permissions,
  concurrency, job independence, Node.js version, lockfile paths, and
  command lists. Prettier and Git whitespace checks passed.
- On local Node.js 22.13.1, the backend lockfile install, production build,
  and all 19 tests passed. The Linux Docker image built successfully and
  no disposable test containers remained.
- On local Node.js 22.13.1, the frontend lockfile install, TypeScript,
  ESLint, all eight Vitest tests, and the production build passed.
- npm reported existing dependency audit findings in both lockfile installs
  and in the API runtime image. Dependency remediation was outside this
  workflow change.

## Outcome

The app checks passed on Windows with Node.js 22 and Docker Desktop. GitHub
event delivery, concurrency cancellation, hosted Ubuntu execution, and cache
behavior remain to be verified by GitHub Actions. No workflow was pushed or
run on GitHub.
