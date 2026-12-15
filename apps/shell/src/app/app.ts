import { ChangeDetectionStrategy, Component } from '@angular/core';
import { INSTRUMENTS } from './federation';
import { InstrumentSlot } from './instrument-slot/instrument-slot';

@Component({
  selector: 'trio-root',
  imports: [InstrumentSlot],
  templateUrl: './app.html',
  styleUrl: './app.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  protected readonly instruments = INSTRUMENTS;
}
