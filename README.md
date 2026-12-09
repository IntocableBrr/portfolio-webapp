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

## Nx orchestration

From the repository root, install the orchestrator and both app packages.

```sh
npm ci
npm --prefix apps/webapp ci
npm --prefix apps/api ci
npx nx show projects
```

The root npm commands select the frontend explicitly.

```sh
npm start
npm run build
npm test
```

Nx delegates frontend commands to the app's scripts and overrides the production
output to `dist/portfolio-webapp`. Use `npx nx preview portfolio-webapp` to preview
that build. Lint and type checking are available as `npx nx lint portfolio-webapp`
and `npx nx typecheck portfolio-webapp`.

Nx runs the backend scripts from `apps/api`. The start target builds the API first.

```sh
npx nx build portfolio-api
npx nx run portfolio-api:start
npx nx run portfolio-api:dev
```

Project discovery and builds can run independently of the database.
