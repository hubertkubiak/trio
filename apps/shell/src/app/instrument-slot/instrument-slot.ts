import { NgComponentOutlet } from '@angular/common';
import { InstrumentPanel } from '@trio/step-grid';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  input,
  OnInit,
  signal,
  Type,
} from '@angular/core';
import { FEDERATION } from '../federation';
import { INSTRUMENT_INFO, InstrumentName } from '../instruments';

const LOAD_TIMEOUT_MS = 10_000;

type SlotState =
  | { status: 'loading' }
  | { status: 'ready'; component: Type<unknown> }
  | { status: 'failed' };

@Component({
  selector: 'trio-instrument-slot',
  imports: [NgComponentOutlet, InstrumentPanel],
  templateUrl: './instrument-slot.html',
  styleUrl: './instrument-slot.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InstrumentSlot implements OnInit {
  readonly name = input.required<InstrumentName>();

  protected readonly state = signal<SlotState>({ status: 'loading' });
  protected readonly info = computed(() => INSTRUMENT_INFO[this.name()]);

  private readonly federation = inject(FEDERATION);
  private readonly destroyRef = inject(DestroyRef);

  ngOnInit(): void {
    const timer = setTimeout(() => this.fail(), LOAD_TIMEOUT_MS);
    this.destroyRef.onDestroy(() => clearTimeout(timer));

    this.load()
      .then((component) => {
        clearTimeout(timer);
        if (this.state().status === 'loading') {
          this.state.set({ status: 'ready', component });
        }
      })
      .catch((err) => {
        clearTimeout(timer);
        console.error(`Instrument "${this.name()}" failed to load`, err);
        this.fail();
      });
  }

  private async load(): Promise<Type<unknown>> {
    if (!this.federation) {
      throw new Error('Federation is not initialized');
    }
    const module = await this.federation.loadRemoteModule<{
      default: Type<unknown>;
    }>(this.name(), './Instrument');
    return module.default;
  }

  private fail(): void {
    if (this.state().status === 'loading') {
      this.state.set({ status: 'failed' });
    }
  }
}
