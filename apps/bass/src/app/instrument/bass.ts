import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Clock } from '@trio/clock';

@Component({
  selector: 'trio-bass',
  template:
    '<section class="instrument"><h2>bass</h2><p>{{ clock.currentStep() }}</p></section>',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class BassInstrument {
  protected readonly clock = inject(Clock);
}
