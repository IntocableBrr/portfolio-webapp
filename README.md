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
`tsx src/server.ts` script, without file watching. The API reads its existing
environment configuration from its working directory and attempts a database
connection at startup. Use a development database for local runtime checks.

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
