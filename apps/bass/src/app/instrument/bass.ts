import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'trio-bass',
  template: '<section class="instrument"><h2>bass</h2></section>',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class BassInstrument {}
