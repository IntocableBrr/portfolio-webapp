# Deployment and AWS migration

## Current production and proposed cutover

The current settings below are the supplied production baseline. Verify them
in AWS before making changes. The migration targets the existing resources in
`us-east-2`.

| Component       | Current production                                                                                                                                                    | Proposed                                                                                                                                    |
| --------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| Amplify Hosting | `IntocableBrr/portfolio-webapp`, `master`, automatic builds. Publishes `dist/portfolio-webapp`.                                                                       | Same Amplify app. Connect `JacobRosaDev/portfolio`, build `main` from `apps/webapp`, and publish `apps/webapp/dist`.                        |
| App Runner      | `IntocableBrr/portfolio-api`, `main`, repository root, connection `github-portfolio-api`, automatic deployments. Node.js 22, `npm install`, `npm run dev`, port 5000. | Same service and endpoint. Use `JacobRosaDev/portfolio`, `main`, source directory `apps/api`, and the compiled Node.js 22 API on port 5000. |
| RDS PostgreSQL  | Production database used by App Runner.                                                                                                                               | Keep the database, data, and authorized network path. Verify schema and TLS compatibility before cutover.                                   |
| Route 53        | Registration and DNS for `jacobrosadev.com`.                                                                                                                          | Keep the registration and hosted zone. Map the existing Amplify custom domain to the verified `main` deployment.                            |

The public API remains at
`https://cypv2sgp8z.us-east-2.awsapprunner.com`. Preserve the App Runner service
identity so existing clients can continue to use that URL.

## Final GitHub repository structure

- `JacobRosaDev/portfolio` is the active full-stack monorepo. Transfer and
  rename the existing `IntocableBrr/portfolio-webapp` repository in GitHub
  to retain its Git history, issues, and pull requests.
- `JacobRosaDev/portfolio-api` is the archived original backend repository.
  Transfer it after successful production verification and the rollback window.

## Independent builds

| App directory | Commands run in that directory                          | Deployment artifact                                    |
| ------------- | ------------------------------------------------------- | ------------------------------------------------------ |
| `apps/webapp` | `npm ci`, then `npm run build`                          | Static Vite site in `apps/webapp/dist`                 |
| `apps/api`    | `npm ci`, then `npm run build`. Start with `npm start`. | `apps/api/dist/server.js` and API runtime dependencies |

Each app owns its lockfile. Nx is optional for workspace tasks. Its frontend
build overrides the output to `dist/portfolio-webapp`, and its API build
delegates to the app's npm script. As part of the branch transition, track a
separate update of `nx.json` from `defaultBase: master` to `main` for
change detection with `nx affected`.

Root `compose.yaml` is for [local development](../README.md#local-development-with-docker-compose).
It starts the API and a separate PostgreSQL instance with localhost port
bindings and development credentials. Vite runs natively. The Compose SQL
initializes an empty local volume. Production continues to use RDS and its
existing schema.

## Production configuration

- **Frontend build.** Set `VITE_API_BASE_URL=https://cypv2sgp8z.us-east-2.awsapprunner.com`
  on Amplify's `main` branch. The client appends `/api/contact`. Vite embeds
  the URL in the public bundle, and a change requires a rebuild.
- **API runtime.** Set `NODE_ENV=production` and supply `DB_HOST`, `DB_PORT`,
  `DB_NAME`, `DB_USER`, and `DB_PASSWORD` at runtime. Keep credentials in
  AWS Secrets Manager or SSM Parameter Store and map their values to the
  expected variable names. Verify the App Runner instance role can read the
  mapped secrets and decrypt them when applicable. Redeploy after rotating
  injected secrets. Keep secrets out of source, build logs, and images.
  [App Runner environment variables](https://docs.aws.amazon.com/apprunner/latest/dg/env-variable-manage.html).
- **CORS.** Set `CORS_ALLOWED_ORIGINS` to the exact frontend origins that
  submit the form, including `https://jacobrosadev.com`. Add `www` or a preview
  origin only if it serves the form and needs this API. Use a comma-separated
  list of scheme, host, and any non-default port.
- **Database TLS.** Use `DB_SSL_MODE=verify-full` with the RDS endpoint hostname
  and the applicable `us-east-2` CA bundle as PEM content in `DB_SSL_CA`.
  The API accepts real newlines or literal `\n` separators. Confirm the RDS CA
  and `rds.force_ssl` before deployment. The API also supports `require`, which
  encrypts without verifying the server, and `disable` for local PostgreSQL.
  [RDS CA bundles](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/UsingWithRDS.SSL.html)
  and [RDS PostgreSQL TLS](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/PostgreSQL.Concepts.General.SSL.html).

## Proposed AWS build settings

### Amplify

Set `AMPLIFY_MONOREPO_APP_ROOT=apps/webapp` and use the following build
specification. `buildPath: /` starts at the repository root, the npm commands
select the frontend package, and the artifact path is relative to the build
root. Confirm the existing app's build image has a compatible Node version
and that the effective build specification matches the following.
[Amplify monorepo settings](https://docs.aws.amazon.com/amplify/hosting/userguide/monorepo-configuration.html).

```yaml
version: 1
applications:
  - appRoot: apps/webapp
    frontend:
      buildPath: /
      phases:
        preBuild:
          commands:
            - npm --prefix apps/webapp ci
        build:
          commands:
            - npm --prefix apps/webapp run build
      artifacts:
        baseDirectory: apps/webapp/dist
        files:
          - '**/*'
```

### App Runner

Use managed Node.js 22 with source directory `/apps/api` from the repository
root. Use build command `npm ci && npm run build`, start command `npm start`,
and service port `5000`. The build needs TypeScript from dev dependencies,
so keep production dependency omission out of the build environment. App
Runner provides `PORT` from the service port. Confirm build and startup logs
show the app-local install and compiled entry point. Keep the existing VPC
connector, security groups, health check settings, and instance role unless
verification identifies a required change.
[App Runner source directories and builds](https://docs.aws.amazon.com/apprunner/latest/dg/service-source-code.html)
and [environment variables](https://docs.aws.amazon.com/apprunner/latest/dg/env-variable.html).

## Cutover checklist

1. **Record the rollback baseline.** Capture last known good deploy jobs and
   commit SHAs, repository connections and branch settings, build specs,
   domain mappings and DNS records, App Runner service settings, and secret
   references. Save the effective Amplify build specification and environment
   settings for `master`. Tag the deployed frontend and backend commits for
   rollback. Retain the original frontend `master` branch and backup tags
   throughout the rollback window. Confirm the existing RDS backups and
   restore point.
2. **Disable both automatic deployments before moving repositories or branches.**
   Turn off Amplify automatic builds and App Runner automatic deployments.
   Check for queued or running deployments and let them finish or stop them
   before transferring either repository or changing a production branch.
   Keep both triggers off through the manual cutover and smoke checks.
3. **Verify access and database compatibility.** Confirm that the destination
   owner can accept both transfers and that the target names are available.
   In AWS, confirm in-place repository updates and the Amplify `main`
   branch/domain association are available for
   these resources. If either change would require replacing a resource or
   losing the current URL, pause before cutover. From the API network path,
   verify the RDS endpoint and port, TLS handshake, and the runtime user's
   effective privileges. Compare the live `contact_messages` table, column
   types and defaults, constraints, and privileges with the API's reads and
   inserts. The Compose initialization SQL is a development reference.
   [Amplify repository permissions](https://docs.aws.amazon.com/amplify/hosting/userguide/setting-up-GitHub-access.html),
   [Amplify UpdateApp](https://docs.aws.amazon.com/amplify/latest/APIReference/API_UpdateApp.html),
   and [App Runner UpdateService](https://docs.aws.amazon.com/cli/latest/reference/apprunner/update-service.html).
4. **Transfer the frontend repository and prepare `main`.** Transfer and rename
   the existing frontend repository in GitHub. Verify its history, issues,
   pull requests, `master`, and backup tags at `JacobRosaDev/portfolio`.
   Reconcile commits added to either original repository since migration work
   began. Publish the monorepo on `main` using a history-preserving merge or
   fast-forward. Check the deployed frontend and backend commit SHAs with
   `git merge-base --is-ancestor <production-sha> main` for each source. The
   current backend subtree already retains its import commit's history.
   Set `main` as the GitHub default branch and verify its branch protections.
   Authorize the Amplify GitHub App for the new owner and repository. Verify
   whether `github-portfolio-api` can authorize the new repository under
   `JacobRosaDev`. If it still depends on `IntocableBrr`, authorize a replacement
   and attach it to the existing App Runner service at API cutover. Use the
   canonical repository URL directly for both services and for Git remotes.
   [GitHub repository transfers](https://docs.github.com/en/repositories/creating-and-managing-repositories/transferring-a-repository).
5. **Deploy the API first.** Update the existing App Runner service in place and
   confirm it is healthy at the same public URL. Verify PostgreSQL
   connectivity from the app logs and an approved end-to-end check. A `200`
   from `GET /` confirms HTTP reachability only. Check the contact preflight
   from the production origin, invalid input (`400`), and one authorized
   synthetic submission (`200` and a corresponding database row). Exercise
   `429` limits with test data in a non-production environment.
6. **Deploy the frontend and switch traffic.** Reconnect the existing
   Amplify app, build `main` manually, and verify the hosted build before
   mapping the existing custom hostname(s) to `main`. Preserve the Route 53
   registration and hosted zone. Verify the DNS target, HTTPS certificate,
   expected redirects, static assets, and contact form on
   `https://jacobrosadev.com`. Check that the browser calls the same App
   Runner endpoint. Re-enable automatic deployments and confirm each app's
   trigger behavior. App Runner scopes automatic deployments to its source
   directory. Verify Amplify's behavior on backend-only changes before
   relying on path filtering.
   [Amplify domain mapping](https://docs.aws.amazon.com/cli/latest/reference/amplify/update-domain-association.html)
   and [App Runner deployment triggers](https://docs.aws.amazon.com/apprunner/latest/dg/manage-deploy.html).
7. **Retire the original backend repository.** After successful production
   verification and the rollback window, confirm that AWS no longer uses the
   legacy backend source. Transfer `IntocableBrr/portfolio-api` to
   `JacobRosaDev/portfolio-api`. Remove obsolete repository access and
   integrations before archiving it so permissions can still be edited.
   [GitHub repository archiving](https://docs.github.com/en/repositories/archiving-a-github-repository/archiving-repositories).
8. **Remove old access and complete the final audit.** After the rollback
   window, revoke obsolete `IntocableBrr` collaborators, GitHub App grants,
   deploy keys, and webhooks for these repositories. Remove old AWS source
   connections once you confirm no services still use them. Audit active
   application code, documentation, package metadata and lockfiles, Git
   remotes, GitHub repository settings, AWS deployment configurations, and
   CI/CD workflows for outdated owner names, URLs, or credentials. Start with
   the GitHub links in `projects.tsx` and `form.tsx` and the local Git remotes.
   Point links to transferred pull requests directly at their new URLs. Verify
   that both AWS apps deploy from `JacobRosaDev/portfolio` on `main`,
   that the original backend repo is archived under `JacobRosaDev`, and
   that no active application, repository, or infrastructure depends on
   `IntocableBrr` or on GitHub redirects. Retain historical commits, pull
   requests, and migration records without rewriting Git history.

## Rollback

Disable automatic deployments for both apps. For a frontend rollback, keep
Amplify connected to `JacobRosaDev/portfolio` and deploy its legacy `master`
branch at the recorded release. Use the backup tag to verify the commit or
pin a rollback branch if needed. Restore the original Amplify build spec
and saved environment settings. The original spec runs
`npm ci --cache .npm --prefer-offline`, then `npm run build`, and publishes
`dist/portfolio-webapp`. Remove `AMPLIFY_MONOREPO_APP_ROOT` from the effective
rollback configuration and confirm the build runs from the repository root.
Restore the prior custom-domain mapping to the verified legacy deployment.
Use the canonical URL of the transferred repository directly. If the API
fails, restore the existing App Runner service's prior source, connection,
build/start settings, and
runtime configuration, then redeploy the recorded release from the original
`main` or a rollback branch pinned to that commit. If both fail, restore the
API before validating the frontend. Recheck the domain, API URL, and contact
flow. Application rollback leaves RDS data in place.

## Cloud portability

Deploy the frontend's static artifact to any static host with the public API
URL set at build time. For a native backend, use Node.js 22 and the API commands
above. For a container host, build with `docker build -t portfolio-api ./apps/api`
and deploy the resulting image. Both modes need runtime configuration, ingress
on the selected `PORT`, and network access to PostgreSQL over verified TLS.
The standalone Dockerfile is independent of Compose and Nx.
