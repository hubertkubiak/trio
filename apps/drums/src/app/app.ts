import { ChangeDetectionStrategy, Component } from '@angular/core';
import DrumsInstrument from './instrument/drums';

@Component({
  selector: 'trio-root',
  imports: [DrumsInstrument],
  templateUrl: './app.html',
  styleUrl: './app.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {}
