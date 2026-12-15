import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Clock } from '@trio/clock';
import DrumsInstrument from './instrument/drums';

/** Solo mode: the instrument on its own, with a small transport button. */
@Component({
  selector: 'trio-root',
  imports: [DrumsInstrument],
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
