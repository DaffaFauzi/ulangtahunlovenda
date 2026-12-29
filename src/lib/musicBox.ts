class MusicBoxController {
  private ctx: AudioContext | null = null;
  private timer: number | null = null;
  private audioEl: HTMLAudioElement | null = null;
  private isPlaying = false;
  private usingMp3 = false;
  private mp3Failed = false;
  private step = 0;

  private readonly melody = [
    349.23, 440.0, 523.25, 440.0, 587.33, 523.25, 440.0, 392.0,
    349.23, 440.0, 523.25, 659.25, 587.33, 523.25, 440.0, 0,
    466.16, 587.33, 698.46, 587.33, 523.25, 440.0, 392.0, 440.0,
    523.25, 392.0, 349.23, 329.63, 349.23, 0, 0, 0,
  ];
  private readonly bass = [
    174.61, 0, 0, 0, 233.08, 0, 0, 0,
    174.61, 0, 0, 0, 196.0, 0, 0, 0,
    233.08, 0, 0, 0, 174.61, 0, 0, 0,
    130.81, 0, 0, 0, 174.61, 0, 0, 0,
  ];

  private playNote(freq: number, vol: number, dur: number, type: OscillatorType = 'sine') {
    if (!this.ctx || freq <= 0) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const overtone = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const overGain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 2, now);
    overGain.gain.setValueAtTime(0.14, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(vol, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    osc.connect(gain);
    overtone.connect(overGain);
    overGain.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + dur + 0.05);
    overtone.stop(now + dur + 0.05);
  }

  private startSynth() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
    if (this.timer) window.clearInterval(this.timer);
    this.timer = window.setInterval(() => {
      if (!this.isPlaying) return;
      const m = this.melody[this.step % this.melody.length];
      const b = this.bass[this.step % this.bass.length];
      if (m) this.playNote(m, 0.048, 1.35, 'sine');
      if (b) this.playNote(b, 0.024, 2.2, 'triangle');
      this.step++;
    }, 520);
  }

  start(): boolean {
    if (this.isPlaying) return true;
    this.isPlaying = true;
    if (!this.audioEl) {
      this.audioEl = new Audio('./assets/music.mp3');
      this.audioEl.loop = true;
      this.audioEl.volume = 0.45;
    }
    if (!this.mp3Failed) {
      this.audioEl
        .play()
        .then(() => {
          this.usingMp3 = true;
        })
        .catch(() => {
          this.mp3Failed = true;
          this.usingMp3 = false;
          if (this.isPlaying) this.startSynth();
        });
    } else {
      this.startSynth();
    }
    return true;
  }

  stop(): boolean {
    this.isPlaying = false;
    if (this.usingMp3 && this.audioEl) this.audioEl.pause();
    if (this.timer) {
      window.clearInterval(this.timer);
      this.timer = null;
    }
    return false;
  }

  toggle(): boolean {
    return this.isPlaying ? this.stop() : this.start();
  }
}

export const musicBox = new MusicBoxController();
