import type { NativeFederationResult } from '@angular-architects/native-federation';
import { InjectionToken } from '@angular/core';

export const FEDERATION = new InjectionToken<NativeFederationResult | null>(
  'FEDERATION',
);

export const INSTRUMENTS = ['drums', 'bass', 'keys'] as const;
export type InstrumentName = (typeof INSTRUMENTS)[number];
