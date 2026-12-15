import { initFederation } from '@angular-architects/native-federation';

const manifestUrl =
  location.hostname === 'localhost'
    ? 'federation.manifest.local.json'
    : 'federation.manifest.prod.json';

// An unreachable remoteEntry.json is skipped by initFederation (non-strict mode),
// so a broken instrument never blocks the shell from starting.
fetch(manifestUrl)
  .then((response) => response.json())
  .then((manifest) =>
    initFederation(manifest, {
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
