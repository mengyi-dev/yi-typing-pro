export interface KeyStat {
  attempts: number;
  misses: number;
}

export interface WeakKeyReport {
  key: string;
  label: string;
  misses: number;
  attempts: number;
  missRate: number;
}

export interface TypingMetricsSnapshot {
  netWpm: number;
  rawWpm: number;
  cpm: number;
  accuracy: number;
  consistency: number;
  correctChars: number;
  incorrectChars: number;
  totalKeystrokes: number;
  completedWords: number;
  currentStreak: number;
  maxStreak: number;
  comboMultiplier: number;
  elapsedSec: number;
}

export class TypingEngine {
  private startTimeMs: number | null = null;
  private pauseStartMs: number | null = null;
  private pausedDurationMs = 0;

  private correctChars = 0;
  private incorrectChars = 0;
  private totalKeystrokes = 0;
  private completedWords = 0;

  private currentStreak = 0;
  private maxStreak = 0;

  private readonly keyStats = new Map<string, KeyStat>();

  // 1-second rolling throughput samples for Consistency %
  private lastSampleElapsedSec = 0;
  private lastSampleCorrectChars = 0;
  private readonly wpmSamples: number[] = [];

  public reset(): void {
    this.startTimeMs = null;
    this.pauseStartMs = null;
    this.pausedDurationMs = 0;
    this.correctChars = 0;
    this.incorrectChars = 0;
    this.totalKeystrokes = 0;
    this.completedWords = 0;
    this.currentStreak = 0;
    this.maxStreak = 0;
    this.keyStats.clear();
    this.lastSampleElapsedSec = 0;
    this.lastSampleCorrectChars = 0;
    this.wpmSamples.length = 0;
  }

  public start(nowMs: number = performance.now()): void {
    if (this.startTimeMs === null) {
      this.startTimeMs = nowMs;
      this.pausedDurationMs = 0;
      this.pauseStartMs = null;
    }
  }

  public isStarted(): boolean {
    return this.startTimeMs !== null;
  }

  public pause(nowMs: number = performance.now()): void {
    if (this.startTimeMs !== null && this.pauseStartMs === null) {
      this.pauseStartMs = nowMs;
    }
  }

  public resume(nowMs: number = performance.now()): void {
    if (this.pauseStartMs !== null) {
      this.pausedDurationMs += Math.max(0, nowMs - this.pauseStartMs);
      this.pauseStartMs = null;
    }
  }

  public recordCorrect(expectedChar: string, nowMs: number = performance.now()): void {
    this.ensureStarted(nowMs);
    this.correctChars += 1;
    this.totalKeystrokes += 1;
    this.currentStreak += 1;
    if (this.currentStreak > this.maxStreak) {
      this.maxStreak = this.currentStreak;
    }
    this.trackKey(expectedChar, false);
    this.sampleTick(nowMs);
  }

  public recordMiss(expectedChar: string, nowMs: number = performance.now()): void {
    this.ensureStarted(nowMs);
    this.incorrectChars += 1;
    this.totalKeystrokes += 1;
    this.currentStreak = 0;
    this.trackKey(expectedChar, true);
    this.sampleTick(nowMs);
  }

  public recordWordCompleted(): void {
    this.completedWords += 1;
  }

  public breakStreak(): void {
    this.currentStreak = 0;
  }

  public sampleTick(nowMs: number = performance.now()): void {
    if (this.startTimeMs === null || this.pauseStartMs !== null) {
      return;
    }
    const elapsedSec = this.getElapsedMs(nowMs) / 1000;
    while (elapsedSec - this.lastSampleElapsedSec >= 1.0) {
      const deltaChars = this.correctChars - this.lastSampleCorrectChars;
      const instantWpm = (deltaChars / 5) * 60;
      this.wpmSamples.push(instantWpm);
      this.lastSampleCorrectChars = this.correctChars;
      this.lastSampleElapsedSec += 1.0;
    }
  }

  public getElapsedMs(nowMs: number = performance.now()): number {
    if (this.startTimeMs === null) {
      return 0;
    }
    const effectiveNow = this.pauseStartMs !== null ? this.pauseStartMs : nowMs;
    return Math.max(0, effectiveNow - this.startTimeMs - this.pausedDurationMs);
  }

  public getComboMultiplier(): number {
    if (this.currentStreak >= 80) return 5;
    if (this.currentStreak >= 50) return 4;
    if (this.currentStreak >= 25) return 3;
    if (this.currentStreak >= 10) return 2;
    return 1;
  }

  public getMetrics(nowMs: number = performance.now()): TypingMetricsSnapshot {
    const elapsedMs = this.getElapsedMs(nowMs);
    const elapsedSec = elapsedMs / 1000;
    // Clamp minimum active time at 0.5s for WPM display so the very first keystroke doesn't spike
    const minutesForRate = Math.max(elapsedMs, 500) / 60000;

    const rawWpm = this.totalKeystrokes === 0 ? 0 : (this.totalKeystrokes / 5) / minutesForRate;
    const netWpm = this.correctChars === 0 ? 0 : (this.correctChars / 5) / minutesForRate;
    const cpm = this.correctChars === 0 ? 0 : this.correctChars / minutesForRate;

    const totalAttempts = this.correctChars + this.incorrectChars;
    const accuracy = totalAttempts === 0 ? 100 : (this.correctChars / totalAttempts) * 100;
    const consistency = TypingEngine.computeConsistency(this.wpmSamples);

    return {
      netWpm: Math.round(netWpm),
      rawWpm: Math.round(rawWpm),
      cpm: Math.round(cpm),
      accuracy: Math.round(accuracy * 10) / 10,
      consistency: Math.round(consistency),
      correctChars: this.correctChars,
      incorrectChars: this.incorrectChars,
      totalKeystrokes: this.totalKeystrokes,
      completedWords: this.completedWords,
      currentStreak: this.currentStreak,
      maxStreak: this.maxStreak,
      comboMultiplier: this.getComboMultiplier(),
      elapsedSec,
    };
  }

  public getTopMissedKeys(limit = 3): WeakKeyReport[] {
    return TypingEngine.rankWeakKeys(this.exportKeyStats(), limit);
  }

  public exportKeyStats(): Record<string, KeyStat> {
    const out: Record<string, KeyStat> = {};
    for (const [key, stat] of this.keyStats.entries()) {
      out[key] = { attempts: stat.attempts, misses: stat.misses };
    }
    return out;
  }

  private ensureStarted(nowMs: number): void {
    if (this.startTimeMs === null) {
      this.startTimeMs = nowMs;
      this.pausedDurationMs = 0;
      this.pauseStartMs = null;
    }
  }

  private trackKey(expectedChar: string, missed: boolean): void {
    if (!expectedChar || expectedChar.length !== 1) return;
    const existing = this.keyStats.get(expectedChar) ?? { attempts: 0, misses: 0 };
    existing.attempts += 1;
    if (missed) {
      existing.misses += 1;
    }
    this.keyStats.set(expectedChar, existing);
  }

  public static formatKeyLabel(key: string): string {
    if (key === ' ') return 'SPACE';
    if (key === '\t') return 'TAB';
    if (key === '\n') return 'ENTER';
    return key;
  }

  public static computeConsistency(samples: readonly number[]): number {
    if (samples.length < 2) {
      return samples.length === 1 && samples[0] > 0 ? 100 : 100;
    }
    const mean = samples.reduce((sum, value) => sum + value, 0) / samples.length;
    if (mean <= 0.001) {
      return 0;
    }
    const variance =
      samples.reduce((sum, value) => {
        const diff = value - mean;
        return sum + diff * diff;
      }, 0) / samples.length;
    const stdDev = Math.sqrt(variance);
    const cv = stdDev / mean;
    const score = 100 * (1 - Math.min(1, cv));
    return Math.max(0, Math.min(100, score));
  }

  public static rankWeakKeys(
    stats: Record<string, KeyStat>,
    limit = 3
  ): WeakKeyReport[] {
    const entries: WeakKeyReport[] = [];
    for (const [key, stat] of Object.entries(stats)) {
      if (!stat || stat.misses <= 0 || stat.attempts <= 0) continue;
      const missRate = (stat.misses / stat.attempts) * 100;
      entries.push({
        key,
        label: TypingEngine.formatKeyLabel(key),
        misses: stat.misses,
        attempts: stat.attempts,
        missRate: Math.round(missRate * 10) / 10,
      });
    }
    entries.sort((a, b) => {
      if (b.misses !== a.misses) return b.misses - a.misses;
      if (b.missRate !== a.missRate) return b.missRate - a.missRate;
      return a.key.localeCompare(b.key);
    });
    return entries.slice(0, Math.max(0, limit));
  }
}
