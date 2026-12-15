import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  signal,
} from '@angular/core';
import { Clock, stepDuration } from '@trio/clock';
import { createPattern, InstrumentPanel, StepGrid } from '@trio/step-grid';

const A3 = 220;
const B3 = 246.94;
const C4 = 261.63;
const D4 = 293.66;
const E4 = 329.63;
const F4 = 349.23;
const G3 = 196;

const CHORDS = [
  { label: 'Am', notes: [A3, C4, E4] },
  { label: 'F', notes: [A3, C4, F4] },
  { label: 'C', notes: [G3, C4, E4] },
  { label: 'G', notes: [G3, B3, D4] },
] as const;

const CHORD_STEPS = 2;
const ATTACK = 0.04;
const VOICE_PEAK = 0.08;

@Component({
  selector: 'trio-keys',
  imports: [InstrumentPanel, StepGrid],
  template: `
    <trio-instrument-panel heading="Klawisze" accent="#7cc6b8">
      <trio-step-grid
        [rows]="rows"
        [(pattern)]="pattern"
        [currentStep]="clock.currentStep()"
        [exclusive]="true"
      />
    </trio-instrument-panel>
  `,
  // Grid lets the panel stretch to the height of its neighbours in the shell.
  styles: ':host { display: grid; }',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class KeysInstrument {
  protected readonly clock = inject(Clock);
  protected readonly rows = CHORDS.map((chord) => chord.label);
  protected readonly pattern = signal(
    createPattern(CHORDS.length, 8, [
      [0, 0],
      [1, 2],
      [2, 4],
      [3, 6],
    ]),
  );

  constructor() {
    const unsubscribe = this.clock.onStep((step, time) => {
      const row = this.pattern().findIndex((cells) => cells[step]);
      if (row !== -1) {
        this.play(CHORDS[row].notes, time);
      }
    });
    inject(DestroyRef).onDestroy(unsubscribe);
  }

  private play(notes: readonly number[], time: number): void {
    const output = this.clock.output;
    const context = output.context;
    const end = time + stepDuration(this.clock.bpm()) * CHORD_STEPS;
    const releaseStart = Math.max(time + ATTACK, end - 0.12);

    // Soft attack, a held chord, then a short fade before the end of the second step.
    const gain = context.createGain();
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(VOICE_PEAK, time + ATTACK);
    gain.gain.setValueAtTime(VOICE_PEAK, releaseStart);
    gain.gain.exponentialRampToValueAtTime(0.0001, end);
    gain.connect(output);

    for (const frequency of notes) {
      const osc = context.createOscillator();
      osc.type = 'triangle';
      osc.frequency.value = frequency;
      osc.connect(gain);
      osc.start(time);
      osc.stop(end + 0.02);
    }
  }
}
