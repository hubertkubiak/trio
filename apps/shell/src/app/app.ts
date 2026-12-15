import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Clock, MAX_BPM, MIN_BPM } from '@trio/clock';
import { INSTRUMENTS } from './instruments';
import { InstrumentSlot } from './instrument-slot/instrument-slot';

@Component({
  selector: 'trio-root',
  imports: [InstrumentSlot],
  templateUrl: './app.html',
  styleUrl: './app.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  protected readonly clock = inject(Clock);
  protected readonly instruments = INSTRUMENTS;
  protected readonly minBpm = MIN_BPM;
  protected readonly maxBpm = MAX_BPM;

  protected toggle(): void {
    if (this.clock.isPlaying()) {
      this.clock.stop();
    } else {
      void this.clock.start();
    }
  }

  protected onTempo(event: Event): void {
    this.clock.setTempo((event.target as HTMLInputElement).valueAsNumber);
  }
}
