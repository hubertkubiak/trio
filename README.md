<h1 align="center">Trio</h1>
<p align="center">Zespół, w którym każdy muzyk jest osobnym mikrofrontendem.</p>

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

<h3 align="center"><a href="https://hubertkubiak.github.io/trio/">Zagraj w demo</a></h3>

<p align="center">
  <img alt="Trio: perkusja, bas i klawisze grające razem" src="docs/screenshot.png" width="900">
</p>

**In English.** Trio is a micro-frontend demo: a band in which each musician is a separate Angular application. A shell loads three remotes (drums, bass and keys) at runtime with Native Federation, and all of them play in sync from one shared clock built on the Web Audio API. Each instrument is a separate build served from its own folder on GitHub Pages, and when one of them is down, the rest of the band keeps playing.

## Co tu jest ciekawego

- **Wspólny zegar.** Biblioteka `clock` jest współdzielona przez federację jako singleton, więc shell i trzy instrumenty używają jednej instancji. Zegar planuje kroki z wyprzedzeniem według `AudioContext.currentTime`, a nie odtwarza dźwięku z `setInterval`, dzięki czemu rytm jest równy także przy zmianie tempa.
- **Odporność na awarie.** Każdy instrument ładuje się niezależnie. Gdy któryś nie odpowiada, w jego miejscu pojawia się komunikat, a reszta zespołu gra dalej. Można to zobaczyć na produkcji: [`/?fail=bass`](https://hubertkubiak.github.io/trio/?fail=bass).
- **Niezależne buildy.** Shell nie importuje kodu instrumentów, zna tylko adresy z manifestu. Każda aplikacja jest osobnym buildem w osobnym folderze, więc zmiana w basie nie zmienia plików perkusji ani klawiszy.

## Architektura

```mermaid
flowchart LR
  subgraph shell["shell :4200"]
    bar["Pasek: Graj/Stop, tempo"]
    manifest["federation.manifest.*.json"]
  end

  drums["drums :4201<br/>Perkusja"]
  bass["bass :4202<br/>Bas"]
  keys["keys :4203<br/>Klawisze"]

  subgraph libs["Biblioteki współdzielone (singleton)"]
    clock["clock<br/>tempo, kroki, AudioContext"]
    grid["step-grid<br/>siatka i zmienne CSS"]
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

Shell nie importuje instrumentów: zna tylko ich adresy z manifestu. Granice między projektami pilnuje reguła `@nx/enforce-module-boundaries` (tagi `type:shell`, `type:instrument`, `type:lib`).

## Moduły

| Moduł | Rola | Port | Wersja solo |
|---|---|---|---|
| `shell` | scena: pasek sterowania, ładowanie instrumentów | 4200 | [/trio/](https://hubertkubiak.github.io/trio/) |
| `drums` | perkusja: stopa, werbel, hi-hat | 4201 | [/trio/drums/](https://hubertkubiak.github.io/trio/drums/) |
| `bass` | bas: pięć nut, piła przez filtr dolnoprzepustowy | 4202 | [/trio/bass/](https://hubertkubiak.github.io/trio/bass/) |
| `keys` | klawisze: cztery akordy na falach trójkątnych | 4203 | [/trio/keys/](https://hubertkubiak.github.io/trio/keys/) |
| `clock` | biblioteka: tempo, start/stop, bieżący krok, `AudioContext` | | |
| `step-grid` | biblioteka: siatka kroków, panel instrumentu, zmienne CSS | | |
| `shell-e2e` | testy Cypress | | |

## Uruchomienie lokalne

Wymagany Node w wersji z pliku `.node-version`.

```bash
npm ci
npm start
```

`npm start` uruchamia wszystkie cztery aplikacje. Shell jest pod <http://localhost:4200>, każdy instrument solo pod swoim portem.

### Testy

```bash
npx nx test clock                       # Vitest: zegar
npx nx run-many -t lint                 # ESLint i granice modułów
npx nx e2e shell-e2e --browser=chrome   # Cypress: shell z trzema instrumentami
```

E2E same uruchamiają serwery, jeśli nie działają. Z `CI=true` testują buildy produkcyjne. Chrome jest potrzebny, bo testy włączają flagę pozwalającą na dźwięk bez gestu użytkownika.

### Wersje

| Pakiet | Wersja |
|---|---|
| Angular | 22.3 |
| Nx | 24.1 |
| `@angular-architects/native-federation` | 22.3 |

Native Federation wymaga tej samej wersji major i minor co Angular. Generatory Nx 24.1 instalują Angulara 22.2, ale `@nx/angular` akceptuje każdą wersję poniżej 23, więc Angular został podniesiony do 22.3, żeby pasował do najnowszego Native Federation.

`.npmrc` ustawia `legacy-peer-deps=true`. Bez tego npm rozwiązuje opcjonalne zależności WebAssembly inaczej na Windowsie i na Linuksie, a `npm ci` w CI odrzuca lockfile.

## Wdrożenie na GitHub Pages

Aplikacja to same pliki statyczne, więc nie potrzebuje serwera. Wdrożenie idzie prosto z `main`, bez osobnej gałęzi z plikami: po każdym pushu, gdy lint, testy, build i E2E przejdą, job `deploy` w [`ci.yml`](.github/workflows/ci.yml) buduje cztery aplikacje w konfiguracji `github-pages` (z odpowiednim `baseHref`), składa je w jedną stronę i publikuje jako artefakt GitHub Pages.

| Ścieżka | Aplikacja |
|---|---|
| `/trio/` | `shell` |
| `/trio/drums/` | `drums` |
| `/trio/bass/` | `bass` |
| `/trio/keys/` | `keys` |

Jednorazowo w ustawieniach repozytorium: **Settings → Pages → Build and deployment → Source: GitHub Actions**.

Szczegóły:

- Shell i instrumenty są w jednej domenie, więc nie trzeba konfigurować CORS.
- GitHub Pages nie pozwala ustawić nagłówków i cache'uje pliki przez 10 minut. Shell pobiera manifest z rewalidacją, a do każdego `remoteEntry.json` dokleja znacznik `cacheTag`, więc po wdrożeniu od razu widać nową wersję.

## Decyzje

**Dlaczego Native Federation.** Nx 24 usunął generatory Module Federation dla Angulara i odsyła do Native Federation. Działa ona na standardach przeglądarki (moduły ES i import maps) i na buildzie esbuild z Angular CLI, bez webpacka.

**Dlaczego GitHub Pages.** Trio to wyłącznie pliki statyczne, więc wystarczy hosting przy repozytorium: bez zewnętrznego konta, z adresami znanymi z góry i wdrożeniem prosto z `main` po zielonym CI. Każda aplikacja nadal jest osobnym buildem w osobnym folderze. Pages publikuje jednak całą stronę naraz, więc przy każdym wdrożeniu budują się wszystkie cztery. Niezmienione aplikacje dają te same pliki co wcześniej, ale gdyby instrumenty miały wdrażać się całkiem osobno (własny cykl, własne wycofanie), lepsze byłyby osobne hostingi, na przykład cztery serwisy statyczne.

**Dlaczego synteza zamiast sampli.** Wszystkie dźwięki powstają z oscylatorów i szumu w Web Audio API. Nie ma plików audio do pobrania, a remote'y nie mają zasobów ze ścieżkami względnymi, które psułyby się po osadzeniu w shellu.
