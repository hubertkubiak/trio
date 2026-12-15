import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'trio-drums',
  template: '<section class="instrument"><h2>drums</h2></section>',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class DrumsInstrument {}
