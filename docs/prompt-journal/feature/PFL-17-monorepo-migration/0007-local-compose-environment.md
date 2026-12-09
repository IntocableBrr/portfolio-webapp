# Prompt 0007 — Local Compose Environment

**Date:** 2026-12-09  
**Branch:** feature/PFL-17-monorepo-migration  
**Status:** Completed

## Original Prompt

Implement a lightweight local development environment using Docker Compose.

- Add a `compose.yaml` file at the repository root with the API and PostgreSQL services.
- Reuse the existing backend Dockerfile.
- Configure a persistent PostgreSQL volume, database health check, and API startup dependency.
- Add a database initialization script based on the existing backend queries and required schema.
- Use development-only credentials and configuration, completely isolated from production AWS settings.
- Bind exposed ports to localhost and support running the backend natively against the local database.
- Keep the frontend running natively through Vite.
- Update the README with setup, startup, shutdown, and database reset instructions.

Preserve existing application functionality and independent deployment options. Do not introduce unnecessary dependencies, modify production infrastructure, or containerize the frontend.

Docker Desktop and Docker Compose are now installed and working. Verify the containers start successfully, database connectivity works, and the contact endpoint correctly handles valid submissions, validation errors, and rate limits using the local database.

Do not access the production database. Report changes, architectural decisions, and verification results. Do not commit or push.

## Codex Actions

Added the local Compose stack and initialized PostgreSQL from a schema derived
from the contact queries. Documented startup, native development, shutdown,
and volume reset. Built and exercised the stack in an isolated Compose project.

## Files Changed

- Created `compose.yaml` and `apps/api/dev/init.sql`.
- Updated `README.md`.

## Decisions

- Used the existing standalone API Dockerfile and PostgreSQL 16. Published
  the API and database only on IPv4 loopback, using port 5433 on the host
  alongside PostgreSQL's standard internal port.
- Used fixed development credentials. The API waits for PostgreSQL's TCP
  health check and reaches it by the Compose service name.
- Matched the contact query columns and indexed IP and normalized email with
  submission time. A named volume keeps contact submissions across shutdown.

## Verification

- Compose configuration parsed, the API image built, and both services became
  healthy. The API logged a successful PostgreSQL connection.
- Verified insertion and normalization, frontend CORS, both validation errors,
  and the IP cooldown, IP window, and email window rate limits.
- Verified persistence across shutdown, a successful native API submission to
  the database-only service, and an empty initialized table after volume reset.
- Native API build, Prettier, and Git whitespace checks passed.

## Outcome

The local stack supports containerized and native API development with native
Vite. Removed the isolated verification containers and volume afterward.
Verification used the local database exclusively.
