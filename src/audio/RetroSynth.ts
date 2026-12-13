export type MusicTrack = 'menu' | 'overworld' | 'twilight' | 'castle' | 'angkor' | 'sprint';

interface NoteStep {
  lead: number; // Hz, 0 = rest
  bass: number; // Hz, 0 = rest
  hat?: boolean;
}

const NOTE: Record<string, number> = {
  _: 0,
  C3: 130.81, D3: 146.83, Eb3: 155.56, E3: 164.81, F3: 174.61, Fs3: 185.0, G3: 196.0, Ab3: 207.65, A3: 220.0, Bb3: 233.08, B3: 246.94,
  C4: 261.63, D4: 293.66, Eb4: 311.13, E4: 329.63, F4: 349.23, Fs4: 369.99, G4: 392.0, Ab4: 415.3, A4: 440.0, Bb4: 466.16, B4: 493.88,
  C5: 523.25, D5: 587.33, Eb5: 622.25, E5: 659.25, F5: 698.46, Fs5: 739.99, G5: 783.99, Ab5: 830.61, A5: 880.0, Bb5: 932.33, B5: 987.77,
  C6: 1046.5,
};

function makePattern(pairs: [string, string, boolean?][]): NoteStep[] {
  return pairs.map(([lead, bass, hat]) => ({
    lead: NOTE[lead] ?? 0,
    bass: NOTE[bass] ?? 0,
    hat: Boolean(hat),
  }));
}

const TRACKS: Record<MusicTrack, { bpm: number; steps: NoteStep[] }> = {
  menu: {
    bpm: 132,
    steps: makePattern([
      ['E5', 'C3', true], ['_', 'G3'], ['G5', 'C3', true], ['_', 'E3'],
      ['C6', 'F3', true], ['B5', 'A3'], ['A5', 'F3', true], ['G5', 'C3'],
      ['A5', 'D3', true], ['_', 'A3'], ['G5', 'G3', true], ['E5', 'B3'],
      ['D5', 'G3', true], ['E5', 'G3'], ['C5', 'C3', true], ['_', 'G3'],
    ]),
  },
  overworld: {
    bpm: 148,
    steps: makePattern([
      ['E5', 'C3', true], ['E5', 'G3'], ['_', 'C3', true], ['E5', 'E3'],
      ['_', 'G3', true], ['C5', 'C3'], ['E5', 'G3', true], ['_', 'C3'],
      ['G5', 'G3', true], ['_', 'B3'], ['_', 'D3', true], ['G4', 'G3'],
      ['C5', 'C3', true], ['_', 'G3'], ['G4', 'E3', true], ['_', 'C3'],
      ['A4', 'F3', true], ['B4', 'A3'], ['Bb4', 'F3', true], ['A4', 'C3'],
      ['G4', 'G3', true], ['E5', 'B3'], ['G5', 'D3', true], ['A5', 'G3'],
      ['F5', 'F3', true], ['G5', 'A3'], ['E5', 'C3', true], ['C5', 'G3'],
      ['D5', 'G3', true], ['B4', 'B3'], ['C5', 'C3', true], ['_', 'G3'],
    ]),
  },
  twilight: {
    bpm: 138,
    steps: makePattern([
      ['C4', 'C3', true], ['C5', 'G3'], ['A3', 'A3', true], ['A4', 'E3'],
      ['Bb3', 'Bb3', true], ['Bb4', 'F3'], ['_', 'F3', true], ['_', 'G3'],
      ['C4', 'C3', true], ['C5', 'G3'], ['Eb4', 'Eb3', true], ['G4', 'Bb3'],
      ['F4', 'F3', true], ['Eb4', 'C3'], ['D4', 'G3', true], ['_', 'G3'],
    ]),
  },
  castle: {
    bpm: 162,
    steps: makePattern([
      ['D4', 'D3', true], ['Eb4', 'A3'], ['D4', 'D3', true], ['Fs4', 'A3'],
      ['G4', 'G3', true], ['Fs4', 'D3'], ['Eb4', 'A3', true], ['D4', 'D3'],
      ['A4', 'D3', true], ['Bb4', 'F3'], ['A4', 'D3', true], ['G4', 'A3'],
      ['Fs4', 'G3', true], ['G4', 'A3'], ['A4', 'D3', true], ['_', 'A3'],
    ]),
  },
  angkor: {
    bpm: 142,
    steps: makePattern([
      ['C5', 'C3', true], ['D5', 'G3'], ['E5', 'C3', true], ['G5', 'G3'],
      ['A5', 'A3', true], ['G5', 'E3'], ['E5', 'C3', true], ['D5', 'G3'],
      ['E5', 'C3', true], ['G5', 'G3'], ['A5', 'F3', true], ['C6', 'C3'],
      ['A5', 'D3', true], ['G5', 'G3'], ['E5', 'C3', true], ['_', 'G3'],
    ]),
  },
  sprint: {
    bpm: 158,
    steps: makePattern([
      ['C5', 'C3', true], ['E5', 'G3'], ['G5', 'C3', true], ['C6', 'G3'],
      ['B5', 'G3', true], ['G5', 'D3'], ['A5', 'F3', true], ['F5', 'C3'],
      ['E5', 'C3', true], ['G5', 'G3'], ['A5', 'A3', true], ['G5', 'E3'],
      ['F5', 'D3', true], ['D5', 'G3'], ['E5', 'C3', true], ['G5', 'G3'],
    ]),
  },
};

export class RetroSynth {
  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private soundEnabled = true;
  private musicEnabled = true;
  private volume = 0.55;

  private currentTrack: MusicTrack | null = null;
  private musicTimer: number | null = null;
  private stepIndex = 0;
  private nextNoteTime = 0;

  public unlock(): void {
    const ctx = this.ensureContext();
    if (ctx && ctx.state === 'suspended') {
      void ctx.resume();
    }
  }

  public setSoundEnabled(enabled: boolean): void {
    this.soundEnabled = enabled;
  }

  public setMusicEnabled(enabled: boolean): void {
    this.musicEnabled = enabled;
    if (!enabled) {
      this.stopMusicLoopOnly();
    } else if (this.currentTrack) {
      this.startMusic(this.currentTrack);
    }
  }

  public setVolume(vol: number): void {
    this.volume = Math.max(0, Math.min(1, vol));
  }

  public startMusic(track: MusicTrack): void {
    this.currentTrack = track;
    if (!this.musicEnabled) {
      this.stopMusicLoopOnly();
      return;
    }

    const ctx = this.ensureContext();
    if (!ctx) return;

    this.stopMusicLoopOnly();
    this.stepIndex = 0;
    this.nextNoteTime = ctx.currentTime + 0.05;

    this.musicTimer = window.setInterval(() => {
      this.scheduleMusicAhead();
    }, 35);
  }

  public stopMusic(): void {
    this.currentTrack = null;
    this.stopMusicLoopOnly();
  }

  private stopMusicLoopOnly(): void {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  private scheduleMusicAhead(): void {
    if (!this.musicEnabled || !this.currentTrack || !this.ctx) return;
    if (this.ctx.state !== 'running') return;

    const track = TRACKS[this.currentTrack];
    const stepDuration = 60 / track.bpm / 2; // 8th-note grid

    while (this.nextNoteTime < this.ctx.currentTime + 0.12) {
      const step = track.steps[this.stepIndex % track.steps.length];
      this.playMusicStep(step, this.nextNoteTime, stepDuration);
      this.nextNoteTime += stepDuration;
      this.stepIndex = (this.stepIndex + 1) % track.steps.length;
    }
  }

  private playMusicStep(step: NoteStep, startTime: number, duration: number): void {
    if (!this.ctx) return;
    const baseGain = this.volume * 0.14;

    if (step.lead > 0) {
      this.scheduleTone('square', step.lead, step.lead, startTime, duration * 0.78, baseGain * 0.85);
    }
    if (step.bass > 0) {
      this.scheduleTone('triangle', step.bass, step.bass, startTime, duration * 0.88, baseGain * 1.15);
    }
    if (step.hat) {
      this.scheduleNoise(startTime, 0.025, baseGain * 0.3, 6500);
    }
  }

  // ---------------- 8-BIT SFX ----------------

  public playMenuClick(): void {
    if (!this.canPlaySfx()) return;
    const now = this.ctx!.currentTime;
    this.scheduleTone('square', 660, 880, now, 0.055, this.volume * 0.22);
  }

  public playKeyHit(streak = 0): void {
    if (!this.canPlaySfx()) return;
    const now = this.ctx!.currentTime;
    const semitoneBoost = Math.min(12, Math.floor(streak / 4));
    const freq = 520 * Math.pow(2, semitoneBoost / 24);
    this.scheduleTone('square', freq, freq * 1.08, now, 0.038, this.volume * 0.16);
  }

  public playJump(): void {
    if (!this.canPlaySfx()) return;
    const now = this.ctx!.currentTime;
    this.scheduleTone('square', 220, 620, now, 0.16, this.volume * 0.28);
  }

  public playCoin(): void {
    if (!this.canPlaySfx()) return;
    const now = this.ctx!.currentTime;
    // Classic B5 -> E6 two-tone coin ding
    this.scheduleTone('square', 987.77, 987.77, now, 0.075, this.volume * 0.28);
    this.scheduleTone('square', 1318.51, 1318.51, now + 0.075, 0.24, this.volume * 0.26);
  }

  public playFireball(): void {
    if (!this.canPlaySfx()) return;
    const now = this.ctx!.currentTime;
    this.scheduleTone('sawtooth', 920, 260, now, 0.11, this.volume * 0.24);
    this.scheduleNoise(now, 0.06, this.volume * 0.18, 2200);
  }

  public playStomp(): void {
    if (!this.canPlaySfx()) return;
    const now = this.ctx!.currentTime;
    this.scheduleTone('triangle', 320, 95, now, 0.09, this.volume * 0.34);
    this.scheduleTone('square', 440, 740, now + 0.05, 0.08, this.volume * 0.22);
  }

  public playArmorCrack(): void {
    if (!this.canPlaySfx()) return;
    const now = this.ctx!.currentTime;
    this.scheduleTone('square', 480, 180, now, 0.07, this.volume * 0.28);
    this.scheduleTone('square', 720, 520, now + 0.05, 0.09, this.volume * 0.22);
    this.scheduleNoise(now, 0.07, this.volume * 0.22, 3400);
  }

  public playWrongKey(): void {
    if (!this.canPlaySfx()) return;
    const now = this.ctx!.currentTime;
    this.scheduleTone('sawtooth', 145, 92, now, 0.12, this.volume * 0.3);
  }

  public playHurt(): void {
    if (!this.canPlaySfx()) return;
    const now = this.ctx!.currentTime;
    this.scheduleTone('sawtooth', 390, 140, now, 0.18, this.volume * 0.34);
    this.scheduleTone('square', 220, 110, now + 0.12, 0.16, this.volume * 0.28);
  }

  public playBossRoar(): void {
    if (!this.canPlaySfx()) return;
    const now = this.ctx!.currentTime;
    this.scheduleTone('sawtooth', 165, 62, now, 0.36, this.volume * 0.34);
    this.scheduleNoise(now, 0.32, this.volume * 0.26, 650);
  }

  public playStageClear(): void {
    if (!this.canPlaySfx()) return;
    const now = this.ctx!.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
    const times = [0, 0.09, 0.18, 0.27, 0.42, 0.54];
    const durs = [0.08, 0.08, 0.08, 0.14, 0.1, 0.34];
    for (let i = 0; i < notes.length; i++) {
      this.scheduleTone('square', notes[i], notes[i], now + times[i], durs[i], this.volume * 0.28);
      this.scheduleTone('triangle', notes[i] * 0.5, notes[i] * 0.5, now + times[i], durs[i], this.volume * 0.24);
    }
  }

  public playGameOver(): void {
    if (!this.canPlaySfx()) return;
    const now = this.ctx!.currentTime;
    const notes = [392.0, 349.23, 329.63, 293.66, 261.63];
    for (let i = 0; i < notes.length; i++) {
      this.scheduleTone(
        'sawtooth',
        notes[i],
        notes[i] * 0.96,
        now + i * 0.14,
        i === notes.length - 1 ? 0.42 : 0.12,
        this.volume * 0.26
      );
    }
  }

  // ---------------- AUDIO ENGINE INTERNALS ----------------

  private canPlaySfx(): boolean {
    if (!this.soundEnabled || this.volume <= 0.001) return false;
    const ctx = this.ensureContext();
    if (!ctx) return false;
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }
    return true;
  }

  private ensureContext(): AudioContext | null {
    if (this.ctx) return this.ctx;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    this.ctx = new AudioCtx();
    this.noiseBuffer = this.createNoiseBuffer(this.ctx);
    return this.ctx;
  }

  private createNoiseBuffer(ctx: AudioContext): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * 0.5);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  private scheduleTone(
    type: OscillatorType,
    startFreq: number,
    endFreq: number,
    startTime: number,
    duration: number,
    peakGain: number
  ): void {
    if (!this.ctx || peakGain <= 0.0005) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(20, startFreq), startTime);
    if (endFreq !== startFreq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), startTime + duration);
    }

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + Math.min(0.01, duration * 0.2));
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }

  private scheduleNoise(
    startTime: number,
    duration: number,
    peakGain: number,
    filterFreq: number
  ): void {
    if (!this.ctx || !this.noiseBuffer || peakGain <= 0.0005) return;

    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(filterFreq, startTime);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(peakGain, startTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    src.start(startTime);
    src.stop(startTime + duration + 0.01);
  }
}
