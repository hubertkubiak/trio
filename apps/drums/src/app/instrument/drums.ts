import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  signal,
} from '@angular/core';
import { Clock } from '@trio/clock';
import { createPattern, InstrumentPanel, StepGrid } from '@trio/step-grid';
import { DrumKit } from './drum-kit';

@Component({
  selector: 'trio-drums',
  imports: [InstrumentPanel, StepGrid],
  template: `
    <trio-instrument-panel heading="Perkusja" accent="#f6b44b">
      <trio-step-grid
        [rows]="rows"
        [(pattern)]="pattern"
        [currentStep]="clock.currentStep()"
      />
    </trio-instrument-panel>
  `,
  // Grid lets the panel stretch to the height of its neighbours in the shell.
  styles: ':host { display: grid; }',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class DrumsInstrument {
  protected readonly clock = inject(Clock);
  protected readonly rows = ['Stopa', 'Werbel', 'Hi-hat'] as const;
  protected readonly pattern = signal(
    createPattern(3, 8, [
      [0, 0],
      [0, 4],
      [1, 2],
      [1, 6],
      ...Array.from({ length: 8 }, (_, step): [number, number] => [2, step]),
    ]),
  );

  private kit: DrumKit | null = null;

  constructor() {
    const unsubscribe = this.clock.onStep((step, time) => {
      this.kit ??= new DrumKit(this.clock.output);
      const [kick, snare, hat] = this.pattern();
      if (kick[step]) this.kit.kick(time);
      if (snare[step]) this.kit.snare(time);
      if (hat[step]) this.kit.hat(time);
    });
    inject(DestroyRef).onDestroy(unsubscribe);
  }
}
