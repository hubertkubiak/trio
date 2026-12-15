/**
 * Gain node with a short attack and exponential release starting at `time`.
 * Every note goes through one, which avoids clicks at its edges.
 */
export function envelope(
  context: BaseAudioContext,
  time: number,
  peak: number,
  attack: number,
  release: number,
): GainNode {
  const gain = context.createGain();
  gain.gain.setValueAtTime(0.0001, time);
  gain.gain.exponentialRampToValueAtTime(peak, time + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, time + attack + release);
  return gain;
}
