# PortfolioWebapp

The Nx repository contains two independently managed applications.

| Nx project         | Directory     | Standalone build output |
| ------------------ | ------------- | ----------------------- |
| `portfolio-webapp` | `apps/webapp` | `apps/webapp/dist`      |
| `portfolio-api`    | `apps/api`    | `apps/api/dist`         |

Each application owns its manifest, lockfile, dependencies, and configuration.
The root package provides Nx orchestration and Prettier. Install each package
from its own lockfile. On Windows, use `npm.cmd` and `npx.cmd` if PowerShell
blocks their `.ps1` launchers.

## Frontend environment

Copy `apps/webapp/.env.example` to `apps/webapp/.env.local` to use the local API
at `http://localhost:5000`. Set `VITE_API_BASE_URL` to the API's absolute HTTP or
HTTPS base URL. The frontend appends `/api/contact`, so leave that route out of
the value. An optional base path and trailing slash are supported.

For a deployed frontend, set the variable in the frontend build environment.
Vite reads the same app directory for standalone and Nx builds. Restart the dev
server or rebuild after changing the value. Vite includes this URL in the public
frontend bundle, so use a URL without credentials. If the URL is missing or
invalid, the site loads normally and the contact form shows its existing error
message on submission.

## Backend environment

Copy `apps/api/.env.example` to `apps/api/.env` and fill in your local
PostgreSQL credentials. The API loads `.env` from its working directory at
startup. Hosting environment variables take precedence over the file.

| Variable               | Value                                                                                                                                                                                     |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `PORT`                 | API listen port. Defaults to `5000`.                                                                                                                                                      |
| `DB_HOST`              | Required PostgreSQL hostname. Use the hostname on the certificate with `verify-full`.                                                                                                     |
| `DB_PORT`              | PostgreSQL port. Defaults to `5432`.                                                                                                                                                      |
| `DB_NAME`              | Required database name.                                                                                                                                                                   |
| `DB_USER`              | Required database user.                                                                                                                                                                   |
| `DB_PASSWORD`          | Required database password.                                                                                                                                                               |
| `DB_SSL_MODE`          | `verify-full` (default) verifies the certificate chain and hostname. `require` encrypts the connection and skips certificate verification. `disable` allows local PostgreSQL without TLS. |
| `DB_SSL_CA`            | Optional PEM CA certificate or bundle for `verify-full`. Accepts real newlines or literal `\n` separators. When unset, Node.js uses its default trusted CAs.                              |
| `CORS_ALLOWED_ORIGINS` | Comma-separated HTTP(S) frontend origins, including any non-default ports. An empty list grants no cross-origin browser access.                                                           |

The example allows the Vite development server at `http://localhost:4200`.
For a deployment, set `CORS_ALLOWED_ORIGINS` to the deployed frontend
origins, for example `https://jacobrosadev.com`. Enter origins without paths,
query strings, or wildcards. Requests without an `Origin` header, such as
health checks, continue to work.

For the existing AWS deployment, retain the `DB_*` connection settings and
the hosting service's `PORT`. For verified TLS, set `DB_SSL_CA` to your
database provider's CA bundle when its CA is outside Node.js's default trust
store. Use `DB_SSL_MODE=require` if you need to preserve the previous
encrypted connection behavior while configuring certificate trust.

## Backend Docker image

Build the API image with `apps/api` as the build context. The Dockerfile uses
Node.js 22, installs dependencies with `npm ci`, compiles TypeScript in a
separate stage, and runs the compiled API as the unprivileged `node` user.

```sh
docker build -t portfolio-api ./apps/api
```

Provide database settings and allowed origins when starting the container.
The image contains no environment file or credentials.

```sh
docker run --rm -p 5000:5000 \
  -e DB_HOST=host.docker.internal \
  -e DB_PORT=5432 \
  -e DB_NAME=portfolio_dev \
  -e DB_USER=portfolio_dev \
  -e DB_PASSWORD=replace-with-local-password \
  -e DB_SSL_MODE=disable \
  -e CORS_ALLOWED_ORIGINS=http://localhost:4200 \
  portfolio-api
```

The container listens on `PORT=5000` by default. Set `PORT` at runtime and
publish the matching container port when using a different port. Configure
`DB_SSL_MODE` and any `DB_SSL_CA` according to the backend environment
settings above.

## Local development with Docker Compose

Start Docker Desktop or a local Docker Engine with Compose v2. Run Compose
commands from the repository root. Start PostgreSQL and build the API image
using the existing Dockerfile under `apps/api`.

```sh
docker compose up --build --wait
```

The API is available at `http://localhost:5000` and waits for PostgreSQL to
accept TCP connections. PostgreSQL is published at `127.0.0.1:5433` and the
API uses the internal address `db:5432`. Both published ports bind to IPv4
loopback. The stack uses fixed development credentials and creates the contact
table on the first start with an empty database volume.

Copy `apps/webapp/.env.example` to `apps/webapp/.env.local` if you do not
already have a local file, and set `VITE_API_BASE_URL=http://localhost:5000`.
Run Vite natively from `apps/webapp`.

```sh
npm ci
npm start
```

### Run the API without a container

From the repository root, stop the API container if it is running and start
only PostgreSQL.

```sh
docker compose stop api
docker compose up --wait db
```

Copy `apps/api/.env.example` to `apps/api/.env` if needed and use these local
values. Run the native API in a shell with no inherited deployment settings,
since shell environment variables take precedence over the file.

```dotenv
PORT=5000
DB_HOST=127.0.0.1
DB_PORT=5433
DB_NAME=portfolio_dev
DB_USER=portfolio_dev
DB_PASSWORD=portfolio_dev_only
DB_SSL_MODE=disable
CORS_ALLOWED_ORIGINS=http://localhost:4200,http://127.0.0.1:4200
```

From `apps/api`, run `npm ci` and `npm run dev`. Stop the native API with
Ctrl+C before switching back to the container on port 5000.

### Shut down or reset the local database

Run `docker compose down` from the repository root to remove the containers
and keep the database volume. Stop any native API or Vite process with Ctrl+C.

For a fresh database, the following commands delete the Compose project's
database volume and all local contact messages. The next start creates the
schema again from `apps/api/dev/init.sql`. To reset in database-only mode,
use `docker compose up --wait db` for the final command.

```sh
docker compose down --volumes
docker compose up --build --wait
```

## Standalone applications

Run these commands inside `apps/webapp` to install the frontend, build it, and
start its development server at `http://localhost:4200`.

```sh
npm ci
npm run build
npm start
```

Use `npm run preview` to serve the standalone production build locally.

Run these commands inside `apps/api` to install, build, and run the backend.

```sh
npm ci
npm run build
npm start
```

Use `npm run dev` to run the API directly from TypeScript. It uses the existing
`tsx src/server.ts` script, without file watching. The API validates its
configuration and attempts a database connection at startup. Use a development
database for local runtime checks.

## Automated tests

Run `npm test` from either application directory after installing its dependencies.
From the repository root, `npm test` runs tests for both apps; use
`npm run test:webapp` or `npm run test:api` to run one app. The frontend uses
Vitest and mocks network requests.

The API suite requires a running local Docker engine with Linux containers
and the `docker` CLI on PATH. The first run may pull `postgres:16-bookworm`.
Each run uses a disposable PostgreSQL container with generated credentials and
a random loopback port. It loads the development schema into that container
and removes the container and its anonymous storage at the end of the run.
The API test process receives its database settings from the suite.

## Continuous integration

GitHub Actions runs separate frontend and backend jobs on Ubuntu with Node.js
22 for pull requests targeting and pushes to `develop`, `master`, and `main`.
Each job installs from its app's lockfile with `npm ci` and caches npm
downloads by that lockfile. The frontend runs TypeScript, ESLint, Vitest, and
the production build. The backend runs the production TypeScript build as part
of `npm test`, including the disposable PostgreSQL suite, then builds its
Docker image. CI uses mocked frontend requests and a local test database.
Amplify and App Runner continue to manage deployments.

## Nx orchestration

From the repository root, install the orchestrator and both app packages.

```sh
npm ci
npm --prefix apps/webapp ci
npm --prefix apps/api ci
npx nx show projects
```

The root npm commands support both applications. The default start command
starts the frontend; use the named commands to select an application or task.

```sh
npm start
npm run start:webapp
npm run start:api
npm run build
npm run build:webapp
npm run build:api
npm test
npm run test:webapp
npm run test:api
```

The combined build and test commands run the matching target for both projects.
The named build and test commands run only the selected project. Nx delegates
frontend commands to the app's scripts and overrides the production output to
`dist/portfolio-webapp`. Use `npx nx preview portfolio-webapp` to preview that
build. Lint and type checking are available as `npx nx lint portfolio-webapp`
and `npx nx typecheck portfolio-webapp`.

`npm run start:api` starts the API through its Nx `dev` target. The API requires
its environment variables and a reachable PostgreSQL database. Copy
`apps/api/.env.example` to `apps/api/.env`, then set the connection values for
your database. For local PostgreSQL through Compose, start the database with
`docker compose up --wait db` and use the local values documented under
[Run the API without a container](#run-the-api-without-a-container). The API
test target also requires Docker with Linux containers because it starts a
disposable PostgreSQL container. See [Backend environment](#backend-environment)
for the required settings.

Nx runs the backend scripts from `apps/api`. The production start target builds
the API first.

```sh
npx nx build portfolio-api
npx nx run portfolio-api:start
npx nx run portfolio-api:dev
```

Project discovery and builds can run independently of the database.
