<h1 align="center">Trio</h1>
<p align="center">A band in which every musician is a separate micro-frontend.</p>

<p align="center">
  <img alt="Angular" src="https://img.shields.io/badge/Angular-0F0F11?style=for-the-badge&logo=angular&logoColor=white">
  <img alt="Nx" src="https://img.shields.io/badge/Nx-143055?style=for-the-badge&logo=nx&logoColor=white">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white">
  <img alt="Sass" src="https://img.shields.io/badge/Sass-CC6699?style=for-the-badge&logo=sass&logoColor=white">
  <img alt="Vitest" src="https://img.shields.io/badge/Vitest-6E9F18?style=for-the-badge&logo=vitest&logoColor=white">
  <img alt="Cypress" src="https://img.shields.io/badge/Cypress-17202C?style=for-the-badge&logo=cypress&logoColor=white">
  <img alt="GitHub Actions" src="https://img.shields.io/badge/GitHub_Actions-2088FF?style=for-the-badge&logo=githubactions&logoColor=white">
  <img alt="GitHub Pages" src="https://img.shields.io/badge/GitHub_Pages-222222?style=for-the-badge&logo=githubpages&logoColor=white">
</p>

<p align="center">
  <a href="https://github.com/hubertkubiak/trio/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/hubertkubiak/trio/actions/workflows/ci.yml/badge.svg"></a>
</p>

<h3 align="center"><a href="https://hubertkubiak.github.io/trio/">Play the demo</a></h3>

<p align="center">
  <img alt="Trio: drums, bass and keys playing together" src="docs/screenshot.png" width="900">
</p>

Trio is a micro-frontend demo: a band in which each musician is a separate Angular application. A shell loads three remotes (drums, bass and keys) at runtime with Native Federation, and all of them play in sync from one shared clock built on the Web Audio API. Each instrument is a separate build served from its own folder on GitHub Pages, and when one of them is down, the rest of the band keeps playing. The user interface is in Polish.

## What is interesting here

- **One shared clock.** The `clock` library is shared through federation as a singleton, so the shell and all three instruments use a single instance. It schedules steps ahead against `AudioContext.currentTime` instead of playing sounds from `setInterval`, which keeps the rhythm steady, also when the tempo changes.
- **Failure isolation.** Each instrument loads on its own. When one does not respond, a message takes its place and the rest of the band keeps playing. You can see it in production: [`/?fail=bass`](https://hubertkubiak.github.io/trio/?fail=bass).
- **Independent builds.** The shell does not import any instrument code; it only knows their addresses from a manifest. Each app is a separate build in a separate folder, so a change to the bass leaves the drums and keys files untouched.

## Architecture

```mermaid
flowchart LR
  subgraph shell["shell :4200"]
    bar["Bar: Play/Stop, tempo"]
    manifest["federation.manifest.*.json"]
  end

  drums["drums :4201<br/>Drums"]
  bass["bass :4202<br/>Bass"]
  keys["keys :4203<br/>Keys"]

  subgraph libs["Shared libraries (singleton)"]
    clock["clock<br/>tempo, steps, AudioContext"]
    grid["step-grid<br/>grid and CSS variables"]
  end

  manifest -- "remoteEntry.json" --> drums
  manifest -- "remoteEntry.json" --> bass
  manifest -- "remoteEntry.json" --> keys
  shell --> clock
  drums --> clock
  bass --> clock
  keys --> clock
  drums --> grid
  bass --> grid
  keys --> grid
```

The shell does not import the instruments: it only knows their addresses from the manifest. Project boundaries are enforced by `@nx/enforce-module-boundaries` (tags `type:shell`, `type:instrument`, `type:lib`).

## Modules

| Module | Role | Port | Solo version |
|---|---|---|---|
| `shell` | stage: control bar, instrument loading | 4200 | [/trio/](https://hubertkubiak.github.io/trio/) |
| `drums` | drums: kick, snare, hi-hat | 4201 | [/trio/drums/](https://hubertkubiak.github.io/trio/drums/) |
| `bass` | bass: five notes, sawtooth through a low-pass filter | 4202 | [/trio/bass/](https://hubertkubiak.github.io/trio/bass/) |
| `keys` | keys: four chords on triangle waves | 4203 | [/trio/keys/](https://hubertkubiak.github.io/trio/keys/) |
| `clock` | library: tempo, start/stop, current step, `AudioContext` | | |
| `step-grid` | library: step grid, instrument panel, CSS variables | | |
| `shell-e2e` | Cypress tests | | |

## Running locally

Requires the Node version from `.node-version`.

```bash
npm ci
npm start
```

`npm start` runs all four apps. The shell is at <http://localhost:4200>, and each instrument runs solo on its own port.

### Tests

```bash
npx nx test clock                       # Vitest: the clock
npx nx run-many -t lint                 # ESLint and module boundaries
npx nx e2e shell-e2e --browser=chrome   # Cypress: the shell with three instruments
```

The E2E tests start the servers themselves if they are not running. With `CI=true` they test production builds. Chrome is required because the tests turn on a flag that allows audio without a user gesture.

### Versions

| Package | Version |
|---|---|
| Angular | 22.3 |
| Nx | 24.1 |
| `@angular-architects/native-federation` | 22.3 |

Native Federation needs the same major and minor version as Angular. The Nx 24.1 generators install Angular 22.2, but `@nx/angular` accepts any version below 23, so Angular was raised to 22.3 to match the latest Native Federation.

`.npmrc` sets `legacy-peer-deps=true`. Without it, npm resolves optional WebAssembly dependencies differently on Windows and Linux, and `npm ci` in CI rejects the lock file.

## Deploying to GitHub Pages

The app is only static files, so it needs no server. It deploys straight from `main`, with no separate branch for build output: after every push, once lint, tests, build and E2E pass, the `deploy` job in [`ci.yml`](.github/workflows/ci.yml) builds the four apps with the `github-pages` configuration (each with its own `baseHref`), assembles them into one site and publishes it as a GitHub Pages artifact.

| Path | App |
|---|---|
| `/trio/` | `shell` |
| `/trio/drums/` | `drums` |
| `/trio/bass/` | `bass` |
| `/trio/keys/` | `keys` |

One-time repository setting: **Settings → Pages → Build and deployment → Source: GitHub Actions**.

Details:

- The shell and the instruments share one domain, so no CORS setup is needed.
- GitHub Pages does not allow custom headers and caches files for 10 minutes. The shell revalidates the manifest and adds a `cacheTag` to every `remoteEntry.json`, so a new deployment shows up right away.

## Decisions

**Why Native Federation.** Nx 24 removed the Module Federation generators for Angular and points to Native Federation instead. It is built on browser standards (ES modules and import maps) and on the Angular CLI esbuild build, without webpack.

**Why GitHub Pages.** Trio is purely static files, so hosting next to the repository is enough: no external account, addresses known in advance, and deployment straight from `main` after a green CI run. Each app is still a separate build in its own folder. Pages publishes the whole site at once, though, so every deployment builds all four. Unchanged apps produce the same files as before, but if the instruments had to ship fully on their own (their own release cycle, their own rollback), separate hosting, such as four static sites, would be the better fit.

**Why synthesis instead of samples.** Every sound is made from oscillators and noise with the Web Audio API. There are no audio files to download, and the remotes have no assets with relative paths that would break once embedded in the shell.
