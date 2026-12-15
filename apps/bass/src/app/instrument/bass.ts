import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  signal,
} from '@angular/core';
import { Clock, envelope, stepDuration } from '@trio/clock';
import { createPattern, InstrumentPanel, StepGrid } from '@trio/step-grid';

// Highest note on top, like on a piano roll.
const NOTES = [
  { label: 'G3', frequency: 196 },
  { label: 'E3', frequency: 164.81 },
  { label: 'D3', frequency: 146.83 },
  { label: 'C3', frequency: 130.81 },
  { label: 'A2', frequency: 110 },
] as const;

@Component({
  selector: 'trio-bass',
  imports: [InstrumentPanel, StepGrid],
  template: `
    <trio-instrument-panel heading="Bas" accent="#ef6f5e">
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
export default class BassInstrument {
  protected readonly clock = inject(Clock);
  protected readonly rows = NOTES.map((note) => note.label);
  protected readonly pattern = signal(
    createPattern(NOTES.length, 8, [
      [4, 0],
      [3, 2],
      [1, 4],
      [0, 6],
    ]),
  );

  constructor() {
    const unsubscribe = this.clock.onStep((step, time) => {
      const row = this.pattern().findIndex((cells) => cells[step]);
      if (row !== -1) {
        this.play(NOTES[row].frequency, time);
      }
    });
    inject(DestroyRef).onDestroy(unsubscribe);
  }

  private play(frequency: number, time: number): void {
    const output = this.clock.output;
    const context = output.context;
    const length = stepDuration(this.clock.bpm()) * 0.9;

    const osc = context.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.value = frequency;

    const filter = context.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 500;
    filter.Q.value = 3;

    osc
      .connect(filter)
      .connect(envelope(context, time, 0.35, 0.01, length))
      .connect(output);
    osc.start(time);
    osc.stop(time + length + 0.05);
  }
}
