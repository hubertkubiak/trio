import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Clock } from '@trio/clock';

@Component({
  selector: 'trio-drums',
  template:
    '<section class="instrument"><h2>drums</h2><p>{{ clock.currentStep() }}</p></section>',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class DrumsInstrument {
  protected readonly clock = inject(Clock);
}
