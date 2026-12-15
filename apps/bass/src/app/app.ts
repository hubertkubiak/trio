import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Clock } from '@trio/clock';
import BassInstrument from './instrument/bass';

/** Solo mode: the instrument on its own, with a small transport button. */
@Component({
  selector: 'trio-root',
  imports: [BassInstrument],
  templateUrl: './app.html',
  styleUrl: './app.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  protected readonly clock = inject(Clock);

  protected toggle(): void {
    if (this.clock.isPlaying()) {
      this.clock.stop();
    } else {
      void this.clock.start();
    }
  }
}
