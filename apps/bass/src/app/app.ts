import { ChangeDetectionStrategy, Component } from '@angular/core';
import BassInstrument from './instrument/bass';

@Component({
  selector: 'trio-root',
  imports: [BassInstrument],
  templateUrl: './app.html',
  styleUrl: './app.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {}
