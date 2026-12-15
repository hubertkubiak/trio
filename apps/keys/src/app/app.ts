import { ChangeDetectionStrategy, Component } from '@angular/core';
import KeysInstrument from './instrument/keys';

@Component({
  selector: 'trio-root',
  imports: [KeysInstrument],
  templateUrl: './app.html',
  styleUrl: './app.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {}
