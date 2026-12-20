/**
 * Procedural Web Audio API Detective Foley & Optional Noir Ambience Engine.
 * Zero external downloads, instant playback, respects mute & reduced-motion/user gesture.
 */
class DetectiveAudioEngine {
  private ctx: AudioContext | null = null;
  private ambienceNode: AudioNode | null = null;
  private ambienceGain: GainNode | null = null;

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  play(
    kind:
      | "click"
      | "paper"
      | "folder"
      | "pin"
      | "redact"
      | "magnify"
      | "error"
      | "stamp"
      | "badge",
    enabled: boolean
  ) {
    if (!enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    if (kind === "paper" || kind === "folder") {
      // Filtered noise burst simulating crisp paper/folder rustle
      const duration = kind === "folder" ? 0.14 : 0.08;
      const bufferSize = Math.floor(ctx.sampleRate * duration);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.45));
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(kind === "folder" ? 1100 : 1900, now);
      filter.Q.value = 1.2;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      noise.start(now);
      return;
    }

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    switch (kind) {
      case "click":
        osc.type = "triangle";
        osc.frequency.setValueAtTime(520, now);
        osc.frequency.exponentialRampToValueAtTime(240, now + 0.045);
        gain.gain.setValueAtTime(0.055, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
        osc.start(now);
        osc.stop(now + 0.05);
        break;
      case "pin":
        osc.type = "sine";
        osc.frequency.setValueAtTime(880, now);
        osc.frequency.exponentialRampToValueAtTime(420, now + 0.06);
        gain.gain.setValueAtTime(0.06, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
        osc.start(now);
        osc.stop(now + 0.07);
        break;
      case "magnify":
        osc.type = "sine";
        osc.frequency.setValueAtTime(340, now);
        osc.frequency.exponentialRampToValueAtTime(640, now + 0.08);
        gain.gain.setValueAtTime(0.05, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
        osc.start(now);
        osc.stop(now + 0.095);
        break;
      case "redact":
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(210, now);
        osc.frequency.linearRampToValueAtTime(125, now + 0.075);
        gain.gain.setValueAtTime(0.038, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
        osc.start(now);
        osc.stop(now + 0.085);
        break;
      case "error":
        osc.type = "square";
        osc.frequency.setValueAtTime(180, now);
        osc.frequency.setValueAtTime(138, now + 0.09);
        gain.gain.setValueAtTime(0.045, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
        osc.start(now);
        osc.stop(now + 0.21);
        break;
      case "stamp":
        // Heavy rubber stamp thud + triumphant detective two-note chime
        osc.type = "triangle";
        osc.frequency.setValueAtTime(140, now);
        osc.frequency.exponentialRampToValueAtTime(55, now + 0.09);
        gain.gain.setValueAtTime(0.14, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
        osc.start(now);
        osc.stop(now + 0.12);

        const chime = ctx.createOscillator();
        const cGain = ctx.createGain();
        chime.type = "sine";
        chime.frequency.setValueAtTime(523.25, now + 0.09); // C5
        chime.frequency.setValueAtTime(659.25, now + 0.19); // E5
        chime.frequency.setValueAtTime(783.99, now + 0.29); // G5
        cGain.gain.setValueAtTime(0.07, now + 0.09);
        cGain.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
        chime.connect(cGain);
        cGain.connect(ctx.destination);
        chime.start(now + 0.09);
        chime.stop(now + 0.5);
        break;
      case "badge":
        osc.type = "sine";
        osc.frequency.setValueAtTime(587.33, now);
        osc.frequency.setValueAtTime(880, now + 0.11);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
        osc.start(now);
        osc.stop(now + 0.36);
        break;
    }
  }

  /**
   * Optional soft procedural midnight-rain ambience for the detective office.
   */
  setAmbience(active: boolean) {
    if (!active) {
      if (this.ambienceGain && this.ctx) {
        this.ambienceGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.15);
      }
      if (this.ambienceNode) {
        try {
          (this.ambienceNode as AudioBufferSourceNode).stop();
        } catch {
          // already stopped
        }
        this.ambienceNode = null;
      }
      return;
    }

    const ctx = this.ensureContext();
    if (!ctx || this.ambienceNode) return;

    // 2-second seamless filtered pink-ish rain loop
    const length = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.03 * white) / 1.03;
      data[i] = last * 1.4;
    }

    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 650;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.03, ctx.currentTime + 0.8);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start();

    this.ambienceNode = src;
    this.ambienceGain = gain;
  }
}

export const deskSound = new DetectiveAudioEngine();
