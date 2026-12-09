# Prompt 0006 — Add API Docker Support

**Date:** 2026-12-09  
**Branch:** feature/PFL-17-monorepo-migration  
**Status:** Completed

## Original Prompt

Add optional Docker support to the backend to improve deployment portability.

- Create a production-ready, multi-stage Dockerfile in `apps/api`.
- Use Node.js 22 to maintain compatibility with the current AWS runtime.
- Use `npm ci` for reproducible dependency installation.
- Compile TypeScript during the build stage and include only production dependencies and compiled output in the runtime image.
- Run the application as a non-root user.
- Preserve the configurable `PORT`, with 5000 as the default.
- Create a `.dockerignore` that excludes environment files, local dependencies, build artifacts, and unnecessary files.
- Ensure configuration and secrets are supplied at runtime, not embedded in the image.
- Update the README with Docker build and run instructions.

Keep the backend independently deployable through its existing npm commands. The Docker build context must be limited to `apps/api` without requiring Nx or root workspace dependencies.

Do not add Docker Compose, containerize the frontend, change application logic, upgrade dependencies, or modify AWS configuration.

Docker is not installed on this machine. Perform available static verification and verify that the native backend build still succeeds. Clearly report any container verification that could not be performed.

Do not commit or push.

## Codex Actions

Added a multi-stage Node.js 22 API Dockerfile and a restrictive Docker build
context. Documented image build and runtime configuration. Kept the existing
standalone npm workflow and application code unchanged.

## Files Changed

- Created `apps/api/Dockerfile` and `apps/api/.dockerignore`.
- Updated `README.md`.

## Decisions

- Limited the image build context to the API files needed for compilation and
  production runtime dependencies.
- Supply secrets and environment configuration at container startup.

## Verification

- Native API build passed with `npm run build`.
- README Prettier check and `git diff --check` passed.
- Docker is unavailable in this environment, so image build and container
  runtime verification could not be performed.

## Outcome

The API can be built as a standalone Node.js 22 image from `apps/api`, while
its existing npm commands remain available. Container verification remains
unperformed because Docker is not installed.
