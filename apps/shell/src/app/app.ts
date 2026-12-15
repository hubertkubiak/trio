import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Clock } from '@trio/clock';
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

  protected toggle(): void {
    if (this.clock.isPlaying()) {
      this.clock.stop();
    } else {
      this.clock.start();
    }
  }
}
