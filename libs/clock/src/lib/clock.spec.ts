import { Clock, stepDuration } from './clock';

class FakeParam {
  value = 0;
}

class FakeNode {
  gain = new FakeParam();
  threshold = new FakeParam();
  ratio = new FakeParam();
  connect = vi.fn();
}

class FakeAudioContext {
  static instance: FakeAudioContext;
  currentTime = 0;
  destination = new FakeNode();
  constructor() {
    FakeAudioContext.instance = this;
  }
  resume = vi.fn(() => Promise.resolve());
  createGain = () => new FakeNode();
  createDynamicsCompressor = () => new FakeNode();
}

/** Moves audio time and timers forward together, in 25 ms slices like the real scheduler. */
function advance(seconds: number) {
  const slices = Math.round(seconds / 0.025);
  for (let i = 0; i < slices; i++) {
    FakeAudioContext.instance.currentTime += 0.025;
    vi.advanceTimersByTime(25);
  }
}

describe('Clock', () => {
  let clock: Clock;

  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal('AudioContext', FakeAudioContext);
    clock = new Clock();
  });

  afterEach(() => {
    clock.stop();
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('computes an eighth-note step length from the tempo', () => {
    expect(stepDuration(60)).toBeCloseTo(0.5);
    expect(stepDuration(100)).toBeCloseTo(0.3);
    expect(stepDuration(120)).toBeCloseTo(0.25);
  });

  it('calls listeners with steps 0-7 and wraps back to 0', async () => {
    const steps: number[] = [];
    clock.onStep((step) => steps.push(step));

    await clock.start();
    advance(stepDuration(100) * 10);

    expect(steps.slice(0, 10)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 0, 1]);
  });

  it('spaces scheduled times by the step length for the current tempo', async () => {
    const times: number[] = [];
    clock.setTempo(120);
    clock.onStep((_, time) => times.push(time));

    await clock.start();
    advance(2);

    const gaps = times.slice(1).map((time, i) => time - times[i]);
    expect(gaps.length).toBeGreaterThan(4);
    for (const gap of gaps) {
      expect(gap).toBeCloseTo(stepDuration(120));
    }
  });

  it('clamps the tempo to 60-160 BPM', () => {
    clock.setTempo(20);
    expect(clock.bpm()).toBe(60);
    clock.setTempo(300);
    expect(clock.bpm()).toBe(160);
  });

  it('stops calling a listener after it unsubscribes', async () => {
    const listener = vi.fn();
    const unsubscribe = clock.onStep(listener);

    await clock.start();
    advance(0.5);
    const callsBefore = listener.mock.calls.length;
    unsubscribe();
    advance(1);

    expect(callsBefore).toBeGreaterThan(0);
    expect(listener).toHaveBeenCalledTimes(callsBefore);
  });

  it('updates currentStep when the step is audible and clears it on stop', async () => {
    await clock.start();
    expect(clock.isPlaying()).toBe(true);
    expect(clock.currentStep()).toBeNull();

    advance(0.1);
    expect(clock.currentStep()).toBe(0);

    const listener = vi.fn();
    clock.onStep(listener);
    clock.stop();
    advance(1);

    expect(clock.isPlaying()).toBe(false);
    expect(clock.currentStep()).toBeNull();
    expect(listener).not.toHaveBeenCalled();
  });

  it('throws a clear error when output is read before the first start', async () => {
    expect(() => clock.output).toThrow(/before the first Clock.start/);
    await clock.start();
    expect(clock.output).toBeInstanceOf(FakeNode);
  });

  it('counts created instances on globalThis', () => {
    const before = globalThis.__trioClocks ?? 0;
    new Clock();
    expect(globalThis.__trioClocks).toBe(before + 1);
  });
});
