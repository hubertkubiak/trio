import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'trio-keys',
  template: '<section class="instrument"><h2>keys</h2></section>',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class KeysInstrument {}
