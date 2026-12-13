export interface RawKeystrokeEvent {
  t: number; // ms since first keystroke (>= 0, monotonically non-decreasing)
  holdMs: number; // physical keyup - keydown duration in ms (-1 if still held at cutoff)
  ch: string; // resolved char(s), ' ', or 'Backspace'
  code: string; // KeyboardEvent.code (e.g. 'KeyA', 'Space', 'Backspace')
  trusted: boolean; // event.isTrusted
  repeat: boolean; // event.repeat
}

export interface ServerCheckpoint {
  serverMs: number; // server Date.now() when checkpoint arrived
  clientElapsedMs: number;
  eventCount: number;
  chainHash: string;
  blurCount: number;
}

export interface ExamEvaluationInput {
  promptWords: string[];
  typingLang: 'en' | 'km';
  durationSec: 30 | 60 | 120;
  startedAtMs: number;
  submittedAtMs: number;
  checkpoints: ServerCheckpoint[];
  events: RawKeystrokeEvent[];
  blurCount: number;
  totalBlurMs: number;
  pasteAttempts: number;
  untrustedCount: number;
}

export interface ExamEvaluationResult {
  passed: boolean;
  reasons: string[];
  flags: string[];
  integrityScore: number; // 0..100
  netWpm: number;
  rawWpm: number;
  accuracy: number;
  consistency: number;
  honorTier: string;
  correctChars: number;
  incorrectChars: number;
  completedWords: number;
  keystrokeCount: number;
  medianDwellMs: number;
  ikiCv: number;
  checkpointCount: number;
  serverElapsedMs: number;
  promptExcerpt: string;
}

// The 5 verified 2-codepoint single-key Khmer NiDA ligatures on KBDKNI.DLL
const ALLOWED_TWO_CHAR_LIGATURES = new Set(['\u17B6\u17C6', '\u17C4\u17C7', '\u17C1\u17C7', '\u17BB\u17C6', '\u17BB\u17C7']);

const VALID_CODE_RE =
  /^(Key[A-Z]|Digit[0-9]|Space|Backspace|Minus|Equal|BracketLeft|BracketRight|Backslash|Semicolon|Quote|Backquote|Comma|Period|Slash|IntlBackslash|Numpad[0-9]|NumpadDecimal|NumpadDivide|NumpadMultiply|NumpadSubtract|NumpadAdd)$/;

/**
 * Deterministic 32-bit FNV-1a chain hash shared identically between client checkpoints and server replay!
 * Proves the final submitted events[] prefix matches what was genuinely typed in real time at each checkpoint.
 */
export function advanceEventChainHash(prevHex: string, ev: Pick<RawKeystrokeEvent, 't' | 'ch' | 'code'>): string {
  let h = parseInt(prevHex, 16) >>> 0;
  const payload = `${Math.round(ev.t)}|${ev.ch}|${ev.code}`;
  for (let i = 0; i < payload.length; i++) {
    h ^= payload.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, '0');
}

export const INITIAL_CHAIN_HASH = '811c9dc5';

export function computeHonorTierServer(netWpm: number, accuracy: number): string {
  if (netWpm >= 85 && accuracy >= 96) return 'S+ GRANDMASTER';
  if (netWpm >= 65 && accuracy >= 94) return 'S MASTER';
  if (netWpm >= 48 && accuracy >= 91) return 'A+ EXPERT';
  if (netWpm >= 32 && accuracy >= 88) return 'A SKILLED';
  if (netWpm >= 18 && accuracy >= 82) return 'B RISING';
  return 'C APPRENTICE';
}

function median(values: number[]): number {
  if (values.length === 0) return 0;
  const s = [...values].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 === 1 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
}

function stddev(values: number[]): { mean: number; sd: number } {
  if (values.length === 0) return { mean: 0, sd: 0 };
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  const variance = values.reduce((acc, v) => acc + (v - mean) * (v - mean), 0) / values.length;
  return { mean, sd: Math.sqrt(variance) };
}

/**
 * 100% Server-Authoritative Exam Verification & Anti-Cheat Engine.
 * Replays raw keystroke events against the server-stored prompt, computes official WPM/Accuracy/Consistency,
 * verifies real-time server checkpoint hashes, wall-clock bounds, physical dwell times, and IKI human entropy.
 */
export function evaluateExamSubmission(input: ExamEvaluationInput): ExamEvaluationResult {
  const reasons: string[] = [];
  const flags: string[] = [];
  let integrityScore = 100;

  const serverElapsedMs = Math.max(0, Math.round(input.submittedAtMs - input.startedAtMs));
  const durationMs = input.durationSec * 1000;
  const events = Array.isArray(input.events) ? input.events : [];

  // 1. Hard payload & structural sanity
  if (events.length < 30) {
    reasons.push('TOO_FEW_KEYSTROKES');
  }
  if (events.length > 4500) {
    reasons.push('PAYLOAD_TOO_LARGE');
  }

  // 2. Paste / Untrusted Synthetic Event / Focus Loss Guards
  if (input.pasteAttempts > 0) {
    reasons.push('PASTE_OR_DROP_DETECTED');
  }
  if (input.untrustedCount > 0) {
    reasons.push('UNTRUSTED_SYNTHETIC_EVENT');
  }
  if (input.totalBlurMs > 1500 || input.blurCount >= 2) {
    reasons.push('EXAM_WINDOW_FOCUS_LOST');
  } else if (input.blurCount === 1) {
    flags.push('BRIEF_BLUR_UNDER_1500MS');
    integrityScore -= 6;
  }

  // 3. Server Wall-Clock Bounds (prevents instant submission / Cheat Engine speedup / stale session)
  // User starts typing within ~1..15s after start API, then runs full durationSec!
  const minServerElapsed = durationMs - 2500;
  const maxServerElapsed = durationMs + 35000;
  if (serverElapsedMs < minServerElapsed) {
    reasons.push('SERVER_CLOCK_TOO_FAST');
  } else if (serverElapsedMs > maxServerElapsed) {
    reasons.push('SESSION_TIME_EXPIRED');
  }

  // 4. Deterministic Replay against Server-Stored Prompt + Event Sanitization + Checkpoint Hash Chain
  let wordIdx = 0;
  let charIdx = 0;
  let correctChars = 0;
  let incorrectChars = 0;
  let completedWords = 0;

  let prevT = -1;
  let untrustedInStream = 0;
  let invalidCodeCount = 0;
  let bulkInjectCount = 0;
  const validHolds: number[] = [];
  const ikis: number[] = [];
  let zeroMsBurstStreak = 0;
  let maxZeroMsBurst = 0;

  // Map checkpoint eventCounts so we verify chainHash at exact prefixes during replay!
  const cpByCount = new Map<number, ServerCheckpoint[]>();
  for (const cp of input.checkpoints) {
    const arr = cpByCount.get(cp.eventCount) ?? [];
    arr.push(cp);
    cpByCount.set(cp.eventCount, arr);
  }
  let chainHash = INITIAL_CHAIN_HASH;
  let verifiedCheckpoints = 0;
  let failedCheckpoints = 0;

  // Check checkpoint at 0 if any
  if (cpByCount.has(0)) {
    for (const cp of cpByCount.get(0)!) {
      if (cp.chainHash === chainHash) verifiedCheckpoints++;
      else failedCheckpoints++;
    }
  }

  // Per-2-second WPM buckets for true server-computed consistency
  const bucketChars = new Map<number, number>();

  for (let i = 0; i < events.length; i++) {
    const ev = events[i];
    if (!ev || typeof ev.t !== 'number' || !Number.isFinite(ev.t) || typeof ev.ch !== 'string') {
      reasons.push('MALFORMED_EVENT');
      break;
    }

    if (!ev.trusted) untrustedInStream++;
    if (typeof ev.code !== 'string' || !VALID_CODE_RE.test(ev.code)) {
      invalidCodeCount++;
    }

    // Strict non-decreasing timestamps within duration window (+2.5s jitter allowance)
    if (ev.t < 0 || ev.t < prevT - 2 || ev.t > durationMs + 2500) {
      reasons.push('NON_MONOTONIC_OR_OUT_OF_RANGE_TIMESTAMPS');
      break;
    }

    if (prevT >= 0) {
      const dt = ev.t - prevT;
      ikis.push(dt);
      if (dt < 8) {
        zeroMsBurstStreak++;
        if (zeroMsBurstStreak > maxZeroMsBurst) maxZeroMsBurst = zeroMsBurstStreak;
      } else {
        zeroMsBurstStreak = 0;
      }
    }
    prevT = ev.t;

    // Physical keyup dwell tracking
    if (typeof ev.holdMs === 'number' && Number.isFinite(ev.holdMs) && ev.holdMs >= 0) {
      validHolds.push(ev.holdMs);
    }

    // Check bulk injection (only 1 char, 'Backspace', ' ', or one of the 5 verified 2-char Khmer NiDA ligatures!)
    const isAllowedChar =
      ev.ch === 'Backspace' ||
      ev.ch === ' ' ||
      ev.ch.length === 1 ||
      (input.typingLang === 'km' && ALLOWED_TWO_CHAR_LIGATURES.has(ev.ch));

    if (!isAllowedChar) {
      bulkInjectCount++;
    }

    // Advance running checkpoint hash & verify any checkpoint anchored at i + 1
    chainHash = advanceEventChainHash(chainHash, ev);
    const matchedCps = cpByCount.get(i + 1);
    if (matchedCps) {
      for (const cp of matchedCps) {
        if (cp.chainHash === chainHash) verifiedCheckpoints++;
        else failedCheckpoints++;
      }
    }

    // Replay typing cursor deterministically against authoritative promptWords
    const currentWord = input.promptWords[wordIdx];
    if (!currentWord) continue;

    if (ev.ch === 'Backspace') {
      // No-op cursor penalty in strict mode since mistakes don't advance charIdx; still permitted naturally
      continue;
    }

    if (ev.ch === ' ') {
      if (charIdx >= currentWord.length) {
        correctChars += 1;
        completedWords += 1;
        wordIdx += 1;
        charIdx = 0;
        const b = Math.floor(ev.t / 2000);
        bucketChars.set(b, (bucketChars.get(b) ?? 0) + 1);
      } else {
        incorrectChars += 1;
      }
      continue;
    }

    const remaining = currentWord.slice(charIdx);
    if (remaining.length > 0 && remaining.startsWith(ev.ch)) {
      correctChars += ev.ch.length;
      charIdx += ev.ch.length;
      const b = Math.floor(ev.t / 2000);
      bucketChars.set(b, (bucketChars.get(b) ?? 0) + ev.ch.length);
    } else {
      incorrectChars += 1;
    }
  }

  if (untrustedInStream > 0) reasons.push('UNTRUSTED_SYNTHETIC_EVENT');
  if (bulkInjectCount > 0) reasons.push('BULK_TEXT_INJECTION');
  if (events.length > 0 && invalidCodeCount / events.length > 0.12) {
    reasons.push('INVALID_PHYSICAL_KEYCODES');
  }

  // 5. Client Span vs Server Wall-Clock Synchronization Check
  const firstT = events[0]?.t ?? 0;
  const lastT = events[events.length - 1]?.t ?? 0;
  const clientSpanMs = Math.max(0, lastT - firstT);
  if (clientSpanMs < durationMs * 0.55) {
    reasons.push('INCOMPLETE_EXAM_DURATION');
  }
  if (clientSpanMs > serverElapsedMs + 3500) {
    reasons.push('CLIENT_CLOCK_FASTER_THAN_SERVER');
  }

  // 6. Live Server Checkpoints Verification (prevents offline fabrication of fake human logs!)
  const minCheckpoints = input.durationSec === 30 ? 2 : input.durationSec === 60 ? 4 : 8;
  const nonZeroCheckpoints = input.checkpoints.filter((c) => c.eventCount > 0);
  if (failedCheckpoints > 0) {
    reasons.push('CHECKPOINT_HASH_MISMATCH');
  }
  if (input.checkpoints.length < minCheckpoints) {
    reasons.push('MISSING_LIVE_CHECKPOINTS');
  } else if (nonZeroCheckpoints.length >= 2) {
    // Verify checkpoints arrived progressively over real server wall-clock time (not burst-sent at the end!)
    const firstCpServerMs = input.checkpoints[0].serverMs;
    const lastCpServerMs = input.checkpoints[input.checkpoints.length - 1].serverMs;
    const cpServerSpread = lastCpServerMs - firstCpServerMs;
    const minExpectedSpread = (minCheckpoints - 1) * 6000;
    if (cpServerSpread < minExpectedSpread) {
      reasons.push('CHECKPOINT_TIMING_BURST_TAMPER');
    }
    // Verify monotonic event growth across checkpoints
    for (let c = 1; c < input.checkpoints.length; c++) {
      if (input.checkpoints[c].eventCount < input.checkpoints[c - 1].eventCount) {
        reasons.push('CHECKPOINT_NON_MONOTONIC');
        break;
      }
    }
  }
  if (verifiedCheckpoints < input.checkpoints.length) {
    // Some checkpoint pointed to an eventCount outside events.length!
    reasons.push('CHECKPOINT_COUNT_OUT_OF_BOUNDS');
  }

  // 7. Physical Keystroke Biometrics (Dwell Time + IKI Rhythm + Superhuman Burst Physics)
  const holdCoverage = events.length > 0 ? validHolds.length / events.length : 0;
  const medDwell = Math.round(median(validHolds));
  const dwellStats = stddev(validHolds);

  if (events.length >= 30) {
    if (holdCoverage < 0.72) {
      reasons.push('MISSING_PHYSICAL_KEYUP_DWELL');
    } else if (medDwell < 15) {
      reasons.push('BOT_ZERO_MS_DWELL_TIME');
    } else if (validHolds.length >= 25 && dwellStats.sd < 3.0) {
      reasons.push('ROBOTIC_CONSTANT_DWELL_TIME');
    } else if (medDwell < 24 || dwellStats.sd < 6) {
      flags.push('LOW_DWELL_VARIANCE');
      integrityScore -= 12;
    }
  }

  // Filter IKI (ignore > 2500ms thinking pauses when measuring typing cadence)
  const activeIkis = ikis.filter((d) => d > 0 && d < 2500);
  const ikiStats = stddev(activeIkis);
  const ikiCv = ikiStats.mean > 0 ? ikiStats.sd / ikiStats.mean : 0;

  if (activeIkis.length >= 30) {
    if (ikiCv < 0.11) {
      reasons.push('ROBOTIC_FIXED_CADENCE');
    }
    // Quantization histogram check (catches bots using fixed timer buckets like 50ms±1ms)
    const bucketCounts = new Map<number, number>();
    let maxBucket = 0;
    for (const d of activeIkis) {
      const b = Math.round(d / 3);
      const cnt = (bucketCounts.get(b) ?? 0) + 1;
      bucketCounts.set(b, cnt);
      if (cnt > maxBucket) maxBucket = cnt;
    }
    const maxBucketRatio = maxBucket / activeIkis.length;
    if (maxBucketRatio > 0.58) {
      reasons.push('QUANTIZED_BOT_INTERVALS');
    } else if (maxBucketRatio > 0.38) {
      flags.push('HIGH_CADENCE_REGULARITY');
      integrityScore -= 10;
    }
  }

  if (maxZeroMsBurst >= 3) {
    reasons.push('IMPOSSIBLE_ZERO_MS_BURST');
  }

  // Rolling 15-keystroke superhuman burst check (> 260 WPM sustained over 15 consecutive chars)
  if (events.length >= 16) {
    for (let i = 15; i < events.length; i++) {
      const span15 = events[i].t - events[i - 15].t;
      if (span15 > 0) {
        const burstWpm = (15 / 5) / (span15 / 60000);
        if (burstWpm > 265) {
          reasons.push('SUPERHUMAN_SUSTAINED_BURST');
          break;
        }
      }
    }
  }

  // 8. Official Server-Computed Metrics (Zero Trust in Client Math!)
  const elapsedMin = input.durationSec / 60;
  const totalTyped = correctChars + incorrectChars;
  const rawWpm = Math.max(0, Math.round(totalTyped / 5 / elapsedMin));
  const netWpm = Math.max(0, Math.round(correctChars / 5 / elapsedMin));
  const accuracy = totalTyped > 0 ? Math.round((correctChars / totalTyped) * 1000) / 10 : 0;

  // Consistency across 2-second intervals
  const bucketRates: number[] = [];
  const totalBuckets = Math.floor(input.durationSec / 2);
  for (let b = 0; b < totalBuckets; b++) {
    const chs = bucketChars.get(b) ?? 0;
    if (chs > 0) bucketRates.push((chs / 5) * 30);
  }
  let consistency = 100;
  if (bucketRates.length >= 3) {
    const { mean, sd } = stddev(bucketRates);
    const cv = mean > 0 ? sd / mean : 0;
    consistency = Math.round(Math.max(0, Math.min(100, (1 - cv * 0.65) * 100)));
  }

  if (netWpm > 215 || rawWpm > 240) {
    reasons.push('IMPOSSIBLE_OVERALL_WPM');
  }

  // 9. Minimum Qualification Threshold for Official Certificate
  if (correctChars < 50 || completedWords < 8) {
    reasons.push('INSUFFICIENT_TYPED_VOLUME');
  }
  if (netWpm < 12) {
    reasons.push('BELOW_MIN_WPM_12');
  }
  if (accuracy < 75) {
    reasons.push('BELOW_MIN_ACCURACY_75');
  }

  const uniqueReasons = [...new Set(reasons)];
  const passed = uniqueReasons.length === 0;
  if (!passed) {
    integrityScore = Math.max(0, Math.min(45, integrityScore - uniqueReasons.length * 25));
  }

  const promptExcerpt = input.promptWords.slice(0, Math.max(6, Math.min(14, completedWords + 2))).join(' ').slice(0, 96);

  return {
    passed,
    reasons: uniqueReasons,
    flags,
    integrityScore,
    netWpm,
    rawWpm,
    accuracy,
    consistency,
    honorTier: computeHonorTierServer(netWpm, accuracy),
    correctChars,
    incorrectChars,
    completedWords,
    keystrokeCount: events.length,
    medianDwellMs: medDwell,
    ikiCv: Math.round(ikiCv * 1000) / 1000,
    checkpointCount: input.checkpoints.length,
    serverElapsedMs,
    promptExcerpt,
  };
}
