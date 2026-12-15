import {
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  input,
  model,
} from '@angular/core';

export type Pattern = boolean[][];

/** Builds an empty pattern and switches on the given [row, step] cells (steps are 0-based). */
export function createPattern(
  rows: number,
  steps: number,
  on: [number, number][] = [],
): Pattern {
  const pattern = Array.from({ length: rows }, () =>
    Array<boolean>(steps).fill(false),
  );
  for (const [row, step] of on) {
    pattern[row][step] = true;
  }
  return pattern;
}

@Component({
  selector: 'trio-step-grid',
  templateUrl: './step-grid.html',
  styleUrl: './step-grid.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StepGrid {
  /** Row labels shown to the user, e.g. "Stopa". */
  readonly rows = input.required<readonly string[]>();
  readonly pattern = model.required<Pattern>();
  readonly currentStep = input<number | null>(null);
  /** When true, switching a cell on switches off the other rows in that step. */
  readonly exclusive = input(false);

  protected readonly steps = computed(() =>
    Array.from({ length: this.pattern()[0]?.length ?? 0 }, (_, i) => i),
  );

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  protected toggle(row: number, step: number): void {
    const exclusive = this.exclusive();
    this.pattern.update((pattern) =>
      pattern.map((cells, r) =>
        cells.map((on, s) => {
          if (s !== step) {
            return on;
          }
          if (r === row) {
            return !on;
          }
          return exclusive ? false : on;
        }),
      ),
    );
  }

  protected onKeydown(event: KeyboardEvent, row: number, step: number): void {
    const moves: Record<string, [number, number]> = {
      ArrowUp: [-1, 0],
      ArrowDown: [1, 0],
      ArrowLeft: [0, -1],
      ArrowRight: [0, 1],
    };
    const move = moves[event.key];
    if (!move) {
      return;
    }
    event.preventDefault();
    const rowCount = this.rows().length;
    const stepCount = this.steps().length;
    const nextRow = (row + move[0] + rowCount) % rowCount;
    const nextStep = (step + move[1] + stepCount) % stepCount;
    this.host.nativeElement
      .querySelector<HTMLButtonElement>(
        `[data-row="${nextRow}"][data-step="${nextStep}"]`,
      )
      ?.focus();
  }
}
