import { envelope } from '@trio/clock';

/** Synthesised drum sounds. Everything is scheduled at an exact AudioContext time. */
export class DrumKit {
  private readonly context: BaseAudioContext;
  private readonly noise: AudioBuffer;

  constructor(private readonly output: AudioNode) {
    this.context = output.context;
    this.noise = createNoiseBuffer(this.context, 0.5);
  }

  kick(time: number): void {
    const osc = this.context.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(150, time);
    osc.frequency.exponentialRampToValueAtTime(50, time + 0.1);
    const gain = envelope(this.context, time, 0.9, 0.005, 0.3);
    osc.connect(gain).connect(this.output);
    osc.start(time);
    osc.stop(time + 0.32);
  }

  snare(time: number): void {
    const noise = this.noiseSource(time, 0.15);
    const filter = this.context.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 1200;
    noise
      .connect(filter)
      .connect(envelope(this.context, time, 0.45, 0.002, 0.15))
      .connect(this.output);

    const tone = this.context.createOscillator();
    tone.type = 'triangle';
    tone.frequency.value = 180;
    tone
      .connect(envelope(this.context, time, 0.35, 0.002, 0.1))
      .connect(this.output);
    tone.start(time);
    tone.stop(time + 0.12);
  }

  hat(time: number): void {
    const noise = this.noiseSource(time, 0.05);
    const filter = this.context.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 7000;
    noise
      .connect(filter)
      .connect(envelope(this.context, time, 0.2, 0.001, 0.05))
      .connect(this.output);
  }

  private noiseSource(time: number, duration: number): AudioBufferSourceNode {
    const source = this.context.createBufferSource();
    source.buffer = this.noise;
    source.start(time);
    source.stop(time + duration + 0.01);
    return source;
  }
}

function createNoiseBuffer(
  context: BaseAudioContext,
  seconds: number,
): AudioBuffer {
  const buffer = context.createBuffer(
    1,
    Math.floor(context.sampleRate * seconds),
    context.sampleRate,
  );
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  return buffer;
}
