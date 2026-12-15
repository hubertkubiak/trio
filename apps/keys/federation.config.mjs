import {
  withNativeFederation,
  fromPackageJson,
} from '@angular-architects/native-federation/config';

export default withNativeFederation({
  name: 'keys',

  exposes: {
    './Instrument': './apps/keys/src/app/instrument/keys.ts',
  },

  shared: fromPackageJson().patch(['@angular/*'], {
    includeSecondaries: { keepAll: true },
  }),

  sharedMappings: ['@trio/clock', '@trio/step-grid'],

  skip: ['rxjs/ajax', 'rxjs/fetch', 'rxjs/testing', 'rxjs/webSocket'],

  features: {
    denseChunking: true,
    denseExternals: true,
    strictImports: false,
  },
});
