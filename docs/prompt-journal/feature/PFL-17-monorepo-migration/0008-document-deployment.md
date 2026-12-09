# Prompt 0008 — Document Deployment

**Date:** 2026-12-09  
**Branch:** feature/PFL-17-monorepo-migration  
**Status:** Completed

## Original Prompt

Create `docs/deployment.md` documenting the monorepo's deployment architecture and migration procedure.

Cover the following:

- Independent frontend and backend builds and deployments, with Nx as optional workspace orchestration.
- Environment variables, secret management, CORS, and database SSL configuration.
- Local Docker Compose development versus production deployment.
- Existing AWS infrastructure in `us-east-2`: Amplify, App Runner, RDS PostgreSQL, and Route 53.
- Amplify's transition to `apps/webapp`, including the build commands and artifact directory.
- App Runner's transition to `apps/api`, using Node.js 22, `npm ci`, `npm run build`, `npm start`, and port 5000.
- Migration to `JacobRosaDev/portfolio` and transition from `master` to `main` as the production branch.
- Deployment order, verification, rollback procedures, and preservation of the existing domain, database, and API endpoint.
- Cloud portability, including native and containerized backend deployment options.

**Current AWS infrastructure and configuration:**

- AWS region: `us-east-2`
- Domain: `jacobrosadev.com`
- Domain registration and DNS: Route 53
- Frontend hosting: AWS Amplify
- Frontend repository: `IntocableBrr/portfolio-webapp`
- Frontend production branch: `master`
- Backend hosting: AWS App Runner
- Backend repository: `IntocableBrr/portfolio-api`
- Backend production branch: `main`
- Backend source directory: repository root
- Backend runtime: Node.js 22
- Backend build command: `npm install`
- Backend start command: `npm run dev`
- Backend port: `5000`
- Backend endpoint: `https://cypv2sgp8z.us-east-2.awsapprunner.com`
- Backend GitHub connection: `github-portfolio-api`
- Database: AWS RDS PostgreSQL
- Deployment triggers: automatic for both applications

The current Amplify build specification is:
[Omitted configuration block. It installs with npm ci and a local npm cache, runs npm run build, publishes dist/portfolio-webapp, and caches .npm.]

**Migration requirements:**

- Preserve existing infrastructure rather than recreate it.
- Maintain independent application deployment capabilities without requiring Nx.
- Preserve Git history by avoiding squash merges during the migration.
- Verify the production RDS schema, TLS requirements, CORS configuration, environment variables, and AWS repository connections before cutover.
- Do not assume that the local database schema exactly matches production.
- Archive the original backend repository only after successful production verification.

Review the current repository configuration before documenting commands and paths. Clearly distinguish existing infrastructure from proposed changes and flag anything requiring manual AWS verification.

Keep the documentation concise, practical, and maintainable. Do not duplicate the README unnecessarily or include actual secrets.

Do not modify application code, AWS infrastructure, Git remotes, or branches. Do not commit or push.

## Continuation Prompt

Update `docs/deployment.md` with the following corrections and migration requirements:

- Clarify that the existing frontend repository will be transferred and renamed to `JacobRosaDev/portfolio`, preserving its Git history, issues, and pull requests.
- Disable automatic deployments for both AWS applications before transferring repositories or changing production branches.
- Retain the original `master` branch and backup tags during the rollback window. Update the frontend rollback procedure to use the transferred repository's legacy branch, original build specification, and environment settings, including removal of the monorepo app root configuration. Do not rely on GitHub repository redirects.
- After successful production verification and the rollback window, transfer the original backend repository to `JacobRosaDev/portfolio-api` and archive it.
- Remove obsolete GitHub permissions and AWS connections associated with the IntocableBrr account after the rollback window.
- Include a final audit of active source code, documentation, package metadata, Git remotes, repository settings, AWS deployment configurations, and CI/CD workflows for outdated account references.
- Ensure no active application, repository, or infrastructure dependency remains associated with IntocableBrr. Preserve historical commits, pull requests, and migration records without rewriting Git history.

The final repository structure must be:

- `JacobRosaDev/portfolio`: active full-stack monorepo.
- `JacobRosaDev/portfolio-api`: archived original backend repository.

Keep the rest of the deployment documentation unchanged.

This is a continuation of Prompt 0008. Update the existing `0008-document-deployment.md` prompt journal to reflect these corrections and verification results. Journal 0009 has already been manually deleted. Do not recreate it, create another prompt journal entry, or increment the prompt number.

Do not modify application code, execute repository transfers, change infrastructure, commit, or push.

## Codex Actions

Reviewed the app manifests, lockfile locations, Nx targets, Vite settings,
API configuration, Dockerfile, Compose setup, and migration history.
Checked applicable AWS documentation and wrote the deployment runbook using
the supplied AWS baseline.

Updated the cutover and rollback procedure to transfer the frontend repo in
place, pause both AWS deployment triggers before transfer, and deploy the
legacy frontend branch from its canonical repository URL during rollback.
Documented the backend transfer and archiving, access removal, final audit,
and target repository structure.

## Files Changed

- Created `docs/deployment.md`.

## Decisions

- Use app-local npm builds for both deployments. Document the root-relative
  standalone Vite artifact path for Amplify and the API source directory
  for App Runner.
- Preserve the Amplify app, App Runner service URL, Route 53 domain and
  hosted zone, and production RDS data. Require manual checks for repository
  connections, domain mapping, runtime settings, and production schema and TLS.
- Preserve Git ancestry and keep the original repositories available during
  verification and rollback.
- Preserve frontend issues and pull requests with a GitHub transfer. Keep
  `master` and release tags through the rollback window. Restore the original
  Amplify build and environment configuration for a legacy deployment.
- Retain historical records and retire the original backend repo and
  remaining old account dependencies after the rollback window.

## Verification

- Standalone frontend and API builds passed. Confirmed the frontend HTML and
  test API URL in the Vite output and the compiled API entry point.
- The frontend build initially hit a sandbox read restriction and passed on
  an approved retry. Confirmed that the original backend import commit is an
  ancestor of the current branch.
- Prettier and Git whitespace checks passed. Checked AWS service behavior
  against AWS documentation without querying the production account or API.
- For the continuation, checked GitHub's transfer and archival behavior and
  reviewed the runbook sequence, rollback settings, and audit coverage.
  A read-only scan found legacy references in `projects.tsx` and `form.tsx`
  and confirmed a local remote still points to the old account. The runbook
  lists these as migration cleanup. Confirmed journal 0009 is absent.
- Prettier and Git whitespace checks passed after the corrections. No build
  or live AWS verification was run for the documentation-only update.

## Outcome

The runbook documents build settings, cutover, verification, rollback,
and hosting portability. Live AWS configuration and the production database
remain manual verification items. No infrastructure or Git operations were
performed during either turn. The final audit and account cleanup are
documented migration tasks.
