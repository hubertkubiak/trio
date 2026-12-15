import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Frame shared by every instrument: title, accent colour and the CSS variables the grid uses. */
@Component({
  selector: 'trio-instrument-panel',
  template: `
    <section class="panel" [attr.aria-label]="heading()">
      <header class="panel-header">
        <span class="lamp" aria-hidden="true"></span>
        <h2>{{ heading() }}</h2>
        <ng-content select="[panelActions]" />
      </header>
      <ng-content />
    </section>
  `,
  styleUrl: './instrument-panel.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[style.--trio-accent]': 'accent()' },
})
export class InstrumentPanel {
  readonly heading = input.required<string>();
  readonly accent = input('#f6b44b');
}
