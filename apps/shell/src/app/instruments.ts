// Kept free of imports: main.ts reads it before federation (and Angular) is initialised.
export const INSTRUMENTS = ['drums', 'bass', 'keys'] as const;
export type InstrumentName = (typeof INSTRUMENTS)[number];

export interface InstrumentInfo {
  heading: string;
  accent: string;
  failure: string;
}

export const INSTRUMENT_INFO: Record<InstrumentName, InstrumentInfo> = {
  drums: {
    heading: 'Perkusja',
    accent: '#f6b44b',
    failure: 'Perkusista zaspał.',
  },
  bass: { heading: 'Bas', accent: '#ef6f5e', failure: 'Basista nie dojechał.' },
  keys: {
    heading: 'Klawisze',
    accent: '#7cc6b8',
    failure: 'Klawiszowiec szuka zasilacza.',
  },
};

export function isInstrumentName(
  value: string | null,
): value is InstrumentName {
  return (INSTRUMENTS as readonly (string | null)[]).includes(value);
}

/**
 * `?fail=bass` points that instrument at a file that does not exist,
 * so the failure state can be shown on production. Unknown names are ignored.
 */
export function applyFailParam(
  manifest: Record<string, string>,
  search: string,
): Record<string, string> {
  const name = new URLSearchParams(search).get('fail');
  if (!isInstrumentName(name) || !manifest[name]) {
    return manifest;
  }
  return {
    ...manifest,
    [name]: new URL('/missing/remoteEntry.json', manifest[name]).href,
  };
}
