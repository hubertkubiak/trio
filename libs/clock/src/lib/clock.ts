import { Injectable, Signal, signal } from '@angular/core';

export type StepListener = (step: number, time: number) => void;

export const STEPS = 8;
export const MIN_BPM = 60;
export const MAX_BPM = 160;
export const DEFAULT_BPM = 100;

const TICK_MS = 25;
const SCHEDULE_AHEAD_S = 0.1;
// Small gap so the first step is not scheduled in the past right after resume().
const START_DELAY_S = 0.05;

/** Duration of one step (an eighth note) in seconds. */
export function stepDuration(bpm: number): number {
  return 60 / bpm / 2;
}

declare global {
  var __trioClocks: number | undefined;
}

@Injectable({ providedIn: 'root' })
export class Clock {
  private readonly playing = signal(false);
  private readonly tempo = signal(DEFAULT_BPM);
  private readonly step = signal<number | null>(null);

  readonly isPlaying: Signal<boolean> = this.playing.asReadonly();
  readonly bpm: Signal<number> = this.tempo.asReadonly();
  /** 0-7, for UI highlighting only. Follows what is audible, not what is scheduled. */
  readonly currentStep: Signal<number | null> = this.step.asReadonly();

  private context: AudioContext | null = null;
  private outputNode: AudioNode | null = null;
  private readonly listeners = new Set<StepListener>();
  private readonly uiTimers = new Set<ReturnType<typeof setTimeout>>();
  private ticker: ReturnType<typeof setInterval> | null = null;
  private nextStep = 0;
  private nextStepTime = 0;

  constructor() {
    globalThis.__trioClocks = (globalThis.__trioClocks ?? 0) + 1;
  }

  /** Shared gain and compressor that every instrument connects to. */
  get output(): AudioNode {
    if (!this.outputNode) {
      throw new Error(
        'Clock.output is not available before the first Clock.start(). Use it only inside a step listener.',
      );
    }
    return this.outputNode;
  }

  async start(): Promise<void> {
    if (this.playing()) {
      return;
    }
    const context = this.context ?? this.createContext();
    await context.resume();

    this.nextStep = 0;
    this.nextStepTime = context.currentTime + START_DELAY_S;
    this.playing.set(true);
    this.tick();
    this.ticker = setInterval(() => this.tick(), TICK_MS);
  }

  stop(): void {
    if (this.ticker !== null) {
      clearInterval(this.ticker);
      this.ticker = null;
    }
    for (const timer of this.uiTimers) {
      clearTimeout(timer);
    }
    this.uiTimers.clear();
    this.playing.set(false);
    this.step.set(null);
  }

  setTempo(bpm: number): void {
    this.tempo.set(Math.min(MAX_BPM, Math.max(MIN_BPM, Math.round(bpm))));
  }

  onStep(listener: StepListener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private createContext(): AudioContext {
    const context = new AudioContext();
    const gain = context.createGain();
    gain.gain.value = 0.6;
    const compressor = context.createDynamicsCompressor();
    compressor.threshold.value = -12;
    compressor.ratio.value = 4;
    gain.connect(compressor);
    compressor.connect(context.destination);
    this.context = context;
    this.outputNode = gain;
    return context;
  }

  private tick(): void {
    const context = this.context;
    if (!context || !this.playing()) {
      return;
    }
    // Background tabs throttle timers; skip missed steps instead of firing them all at once.
    if (this.nextStepTime < context.currentTime) {
      this.nextStepTime = context.currentTime + START_DELAY_S;
    }
    while (this.nextStepTime < context.currentTime + SCHEDULE_AHEAD_S) {
      this.schedule(this.nextStep, this.nextStepTime, context);
      this.nextStepTime += stepDuration(this.tempo());
      this.nextStep = (this.nextStep + 1) % STEPS;
    }
  }

  private schedule(step: number, time: number, context: AudioContext): void {
    for (const listener of this.listeners) {
      try {
        listener(step, time);
      } catch (err) {
        console.error('Step listener failed', err);
      }
    }
    const delayMs = Math.max(0, (time - context.currentTime) * 1000);
    const timer = setTimeout(() => {
      this.uiTimers.delete(timer);
      this.step.set(step);
    }, delayMs);
    this.uiTimers.add(timer);
  }
}
