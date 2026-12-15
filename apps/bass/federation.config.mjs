import {
  withNativeFederation,
  fromPackageJson,
} from '@angular-architects/native-federation/config';

export default withNativeFederation({
  name: 'bass',

  exposes: {
    './Instrument': './apps/bass/src/app/instrument/bass.ts',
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
