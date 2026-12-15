import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Clock } from '@trio/clock';

@Component({
  selector: 'trio-keys',
  template:
    '<section class="instrument"><h2>keys</h2><p>{{ clock.currentStep() }}</p></section>',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class KeysInstrument {
  protected readonly clock = inject(Clock);
}
