import { initFederation } from '@angular-architects/native-federation';
import { applyFailParam } from './app/instruments';

const manifestUrl =
  location.hostname === 'localhost'
    ? 'federation.manifest.local.json'
    : 'federation.manifest.prod.json';

// An unreachable remoteEntry.json is only logged and skipped by initFederation
// (non-strict mode), so a broken instrument never blocks the shell from starting.
// GitHub Pages caches files for 10 minutes; revalidate so a new deployment shows up at once.
fetch(manifestUrl, { cache: 'no-cache' })
  .then((response) => response.json())
  .then((manifest) =>
    initFederation(applyFailParam(manifest, location.search), {
      hostRemoteEntry: { url: './remoteEntry.json' },
    }),
  )
  .catch((err) => {
    console.error(err);
    return null;
  })
  .then((federation) =>
    import('./bootstrap').then((m) => m.bootstrap(federation)),
  )
  .catch((err) => console.error(err));
