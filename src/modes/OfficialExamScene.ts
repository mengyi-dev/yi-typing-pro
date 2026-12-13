import { RetroSynth } from '../audio/RetroSynth';
import { HeroSkinId, PLAYGROUNDS, PlaygroundId } from '../core/Catalog';
import { VerifiedCertificateRecord } from '../core/CertificateGenerator';
import { TypingLang } from '../core/I18n';
import { containsKhmer, resolveTypedInput, segmentKhmerClusters } from '../core/KhmerLayout';
import { CommonSpriteName, HeroPose, SpriteRenderer } from '../graphics/SpriteRenderer';

export type ExamDurationSec = 30 | 60 | 120;

export interface ExamSessionBootstrap {
  sessionId: string;
  sessionToken: string;
  candidateName: string;
  typingLang: TypingLang;
  durationSec: ExamDurationSec;
  promptWords: string[];
  startedAtMs: number;
  checkpointIntervalSec: number;
}

export interface RawClientKeystroke {
  t: number;
  holdMs: number;
  ch: string;
  code: string;
  trusted: boolean;
  repeat: boolean;
}

export interface ExamSubmitResponse {
  passed: boolean;
  verified: boolean;
  reasons?: string[];
  error?: string;
  metrics?: {
    netWpm: number;
    rawWpm: number;
    accuracy: number;
    consistency: number;
    completedWords: number;
    correctChars: number;
    incorrectChars: number;
    integrityScore: number;
  };
  certificate?: VerifiedCertificateRecord;
}

export interface OfficialExamHudSnapshot {
  timeRemainingSec: number;
  netWpm: number;
  accuracy: number;
  completedWords: number;
  checkpointsSent: number;
  blurCount: number;
  submitting: boolean;
}

interface OfficialExamCallbacks {
  onHudUpdate: (hud: OfficialExamHudSnapshot) => void;
  onResult: (res: ExamSubmitResponse) => void;
  onAbort: () => void;
}

const INITIAL_CHAIN_HASH = '811c9dc5';
const KHMER_CANVAS_FONT =
  '"Khmer OS Battambang", "Khmer Sangam MN", "Noto Sans Khmer", "Leelawadee UI", "Khmer UI", sans-serif';
const LATIN_CANVAS_FONT = 'Consolas, "Courier New", monospace';

function advanceChainHash(prevHex: string, ev: Pick<RawClientKeystroke, 't' | 'ch' | 'code'>): string {
  let h = parseInt(prevHex, 16) >>> 0;
  const payload = `${Math.round(ev.t)}|${ev.ch}|${ev.code}`;
  for (let i = 0; i < payload.length; i++) {
    h ^= payload.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, '0');
}

/**
 * High-integrity Official Exam Scene:
 * - Renders server-issued prompt strictly onto HTML5 <canvas> (ZERO DOM text nodes -> blocks DOM scrapers!)
 * - Records physical keydown + keyup dwell times, trusted flag, physical key codes, and running FNV-1a chain hash
 * - Dispatches live checkpoints every 8-12s to /api/exam/checkpoint
 * - Blocks paste/drop/contextmenu and monitors window focus loss
 * - Submits raw telemetry to /api/exam/submit for 100% server-authoritative grading & QR certificate issuance
 */
export class OfficialExamScene {
  private readonly promptCanvas: HTMLCanvasElement;
  private readonly promptCtx: CanvasRenderingContext2D;
  private readonly runnerCanvas: HTMLCanvasElement;
  private readonly runnerCtx: CanvasRenderingContext2D;
  private readonly sprites: SpriteRenderer;
  private readonly synth: RetroSynth;
  private readonly session: ExamSessionBootstrap;
  private readonly skinId: HeroSkinId;
  private readonly playgroundId: PlaygroundId;
  private readonly callbacks: OfficialExamCallbacks;

  private wordIdx = 0;
  private charIdx = 0;
  private correctChars = 0;
  private incorrectChars = 0;
  private completedWords = 0;
  private mistakeFlash = 0;

  // Anti-cheat raw telemetry (never trusts client metrics — raw events are replayed on server!)
  private readonly events: RawClientKeystroke[] = [];
  private readonly activeKeyDowns = new Map<string, { ev: RawClientKeystroke; downTs: number }>();
  private chainHash = INITIAL_CHAIN_HASH;
  private checkpointsSent = 0;
  private nextCheckpointSec: number;
  private pendingCheckpoints: Promise<void>[] = [];

  private blurCount = 0;
  private totalBlurMs = 0;
  private blurStartedAt: number | null = null;
  private pasteAttempts = 0;
  private untrustedCount = 0;

  // Timing & animation
  private readonly examStartPerfMs: number;
  private lastFrameMs = 0;
  private elapsedSec = 0;
  private scrollX = 0;
  private runFrameAccum = 0;
  private heroHopY = 0;
  private heroHopVy = 0;
  private rafId: number | null = null;
  private finished = false;
  private submitting = false;
  private destroyed = false;
  private lastHudMs = 0;

  private promptW = 1100;
  private promptH = 220;
  private runnerW = 1280;
  private runnerH = 240;
  private runnerGroundY = 176;

  private readonly boundKeyDown: (e: KeyboardEvent) => void;
  private readonly boundKeyUp: (e: KeyboardEvent) => void;
  private readonly boundPaste: (e: ClipboardEvent) => void;
  private readonly boundDrop: (e: DragEvent) => void;
  private readonly boundBlur: () => void;
  private readonly boundFocus: () => void;
  private readonly boundVisChange: () => void;
  private readonly boundResize: () => void;

  constructor(
    promptCanvas: HTMLCanvasElement,
    runnerCanvas: HTMLCanvasElement,
    sprites: SpriteRenderer,
    synth: RetroSynth,
    session: ExamSessionBootstrap,
    options: { skinId: HeroSkinId; playgroundId: PlaygroundId },
    callbacks: OfficialExamCallbacks
  ) {
    this.promptCanvas = promptCanvas;
    const pCtx = promptCanvas.getContext('2d');
    if (!pCtx) throw new Error('Could not acquire 2D context for Exam prompt canvas.');
    this.promptCtx = pCtx;

    this.runnerCanvas = runnerCanvas;
    const rCtx = runnerCanvas.getContext('2d');
    if (!rCtx) throw new Error('Could not acquire 2D context for Exam runner canvas.');
    this.runnerCtx = rCtx;

    this.sprites = sprites;
    this.synth = synth;
    this.session = session;
    this.skinId = options.skinId;
    this.playgroundId = options.playgroundId;
    this.callbacks = callbacks;
    this.examStartPerfMs = performance.now();
    this.nextCheckpointSec = session.checkpointIntervalSec;

    this.boundKeyDown = (e) => this.handleKeyDown(e);
    this.boundKeyUp = (e) => this.handleKeyUp(e);
    this.boundPaste = (e) => {
      e.preventDefault();
      this.pasteAttempts += 1;
      this.mistakeFlash = 0.4;
      this.synth.playWrongKey();
    };
    this.boundDrop = (e) => {
      e.preventDefault();
      this.pasteAttempts += 1;
    };
    this.boundBlur = () => {
      if (this.finished || this.destroyed) return;
      if (this.blurStartedAt === null) {
        this.blurStartedAt = performance.now();
        this.blurCount += 1;
        this.emitHud(true);
      }
    };
    this.boundFocus = () => {
      if (this.blurStartedAt !== null) {
        this.totalBlurMs += Math.max(0, Math.round(performance.now() - this.blurStartedAt));
        this.blurStartedAt = null;
      }
    };
    this.boundVisChange = () => {
      if (document.hidden) this.boundBlur();
      else this.boundFocus();
    };
    this.boundResize = () => this.resizeCanvases();
  }

  public start(): void {
    window.addEventListener('keydown', this.boundKeyDown, { capture: true });
    window.addEventListener('keyup', this.boundKeyUp, { capture: true });
    window.addEventListener('paste', this.boundPaste, { capture: true });
    window.addEventListener('drop', this.boundDrop, { capture: true });
    window.addEventListener('blur', this.boundBlur);
    window.addEventListener('focus', this.boundFocus);
    document.addEventListener('visibilitychange', this.boundVisChange);
    window.addEventListener('resize', this.boundResize);

    this.resizeCanvases();
    this.synth.startMusic(PLAYGROUNDS[this.playgroundId].musicTrack);
    this.lastFrameMs = performance.now();
    this.emitHud(true);
    this.loop(this.lastFrameMs);
  }

  public destroy(): void {
    this.destroyed = true;
    if (this.rafId !== null) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    window.removeEventListener('keydown', this.boundKeyDown, { capture: true });
    window.removeEventListener('keyup', this.boundKeyUp, { capture: true });
    window.removeEventListener('paste', this.boundPaste, { capture: true });
    window.removeEventListener('drop', this.boundDrop, { capture: true });
    window.removeEventListener('blur', this.boundBlur);
    window.removeEventListener('focus', this.boundFocus);
    document.removeEventListener('visibilitychange', this.boundVisChange);
    window.removeEventListener('resize', this.boundResize);
  }

  private resizeCanvases(): void {
    const dpr = Math.min(2, window.devicePixelRatio || 1);

    const pRect = this.promptCanvas.parentElement?.getBoundingClientRect();
    this.promptW = Math.max(600, Math.round((pRect?.width ?? 1160) - 4));
    this.promptH = Math.max(180, Math.round((pRect?.height ?? 215) - 4));
    this.promptCanvas.width = Math.round(this.promptW * dpr);
    this.promptCanvas.height = Math.round(this.promptH * dpr);
    this.promptCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const rRect = this.runnerCanvas.parentElement?.getBoundingClientRect();
    this.runnerW = Math.max(640, Math.round(rRect?.width ?? 1280));
    this.runnerH = Math.max(170, Math.round(rRect?.height ?? 230));
    this.runnerCanvas.width = Math.round(this.runnerW * dpr);
    this.runnerCanvas.height = Math.round(this.runnerH * dpr);
    this.runnerCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.runnerGroundY = Math.round(this.runnerH - 54);
  }

  private handleKeyDown(e: KeyboardEvent): void {
    if (this.finished || this.destroyed) return;

    if (e.key === 'Escape') {
      e.preventDefault();
      this.callbacks.onAbort();
      return;
    }

    // Block clipboard shortcuts strictly during proctored exam
    if ((e.ctrlKey || e.metaKey) && ['v', 'c', 'x', 'a'].includes(e.key.toLowerCase())) {
      e.preventDefault();
      if (e.key.toLowerCase() === 'v') {
        this.pasteAttempts += 1;
        this.synth.playWrongKey();
      }
      return;
    }
    if (e.ctrlKey || e.altKey || e.metaKey) return;

    if (!e.isTrusted) {
      e.preventDefault();
      this.untrustedCount += 1;
      return;
    }

    const currentWord = this.session.promptWords[this.wordIdx];
    if (!currentWord) return;

    const relT = Math.max(0, Math.round(performance.now() - this.examStartPerfMs));
    let resolvedCh: string | null = null;

    if (e.key === 'Backspace') {
      e.preventDefault();
      resolvedCh = 'Backspace';
    } else if (e.code === 'Space' || e.key === ' ') {
      e.preventDefault();
      resolvedCh = ' ';
    } else {
      const typed = resolveTypedInput(e, this.session.typingLang);
      if (!typed) return;
      e.preventDefault();
      resolvedCh = typed;
    }

    const ev: RawClientKeystroke = {
      t: relT,
      holdMs: -1,
      ch: resolvedCh,
      code: e.code || 'Unknown',
      trusted: Boolean(e.isTrusted),
      repeat: Boolean(e.repeat),
    };

    this.events.push(ev);
    this.chainHash = advanceChainHash(this.chainHash, ev);
    if (e.code && !this.activeKeyDowns.has(e.code)) {
      this.activeKeyDowns.set(e.code, { ev, downTs: e.timeStamp });
    }

    // Identical replay cursor logic to api/_lib/antiCheat.ts
    if (resolvedCh === 'Backspace') {
      return;
    }

    if (resolvedCh === ' ') {
      if (this.charIdx >= currentWord.length) {
        this.correctChars += 1;
        this.completedWords += 1;
        this.wordIdx += 1;
        this.charIdx = 0;
        this.heroHopVy = -260;
        this.synth.playCoin();
      } else {
        this.incorrectChars += 1;
        this.mistakeFlash = 0.22;
        this.synth.playWrongKey();
      }
      return;
    }

    const remaining = currentWord.slice(this.charIdx);
    if (remaining.length > 0 && remaining.startsWith(resolvedCh)) {
      this.correctChars += resolvedCh.length;
      this.charIdx += resolvedCh.length;
      this.synth.playKeyHit(this.completedWords);
    } else {
      this.incorrectChars += 1;
      this.mistakeFlash = 0.22;
      this.synth.playWrongKey();
    }
  }

  private handleKeyUp(e: KeyboardEvent): void {
    if (!e.code) return;
    const entry = this.activeKeyDowns.get(e.code);
    if (entry) {
      entry.ev.holdMs = Math.max(1, Math.min(2000, Math.round(e.timeStamp - entry.downTs)));
      this.activeKeyDowns.delete(e.code);
    }
  }

  private sendLiveCheckpoint(): void {
    const payload = {
      sessionId: this.session.sessionId,
      sessionToken: this.session.sessionToken,
      eventCount: this.events.length,
      clientElapsedMs: Math.round(performance.now() - this.examStartPerfMs),
      chainHash: this.chainHash,
      blurCount: this.blurCount,
    };

    const req = fetch('/api/exam/checkpoint', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
      .then((r) => {
        if (r.ok) {
          this.checkpointsSent += 1;
          this.emitHud(true);
        }
      })
      .catch(() => {
        // Non-fatal single packet hiccup; next checkpoint will sync
      });

    this.pendingCheckpoints.push(req);
  }

  private async finishAndSubmit(): Promise<void> {
    if (this.finished) return;
    this.finished = true;
    this.submitting = true;
    this.synth.stopMusic();
    this.emitHud(true);

    // Finalize any open blur window
    if (this.blurStartedAt !== null) {
      this.totalBlurMs += Math.max(0, Math.round(performance.now() - this.blurStartedAt));
      this.blurStartedAt = null;
    }

    // Brief 180ms settle so any currently depressed finger finishes its keyup dwell measurement
    await new Promise((r) => window.setTimeout(r, 180));
    await Promise.allSettled(this.pendingCheckpoints);
    if (this.destroyed) return;

    try {
      const resp = await fetch('/api/exam/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId: this.session.sessionId,
          sessionToken: this.session.sessionToken,
          events: this.events,
          blurCount: this.blurCount,
          totalBlurMs: this.totalBlurMs,
          pasteAttempts: this.pasteAttempts,
          untrustedCount: this.untrustedCount,
        }),
      });
      const data = (await resp.json()) as ExamSubmitResponse;
      if (this.destroyed) return;
      if (data.passed) {
        this.synth.playStageClear();
      } else {
        this.synth.playGameOver();
      }
      this.callbacks.onResult(data);
    } catch {
      if (this.destroyed) return;
      this.callbacks.onResult({
        passed: false,
        verified: false,
        error: 'Network error communicating with verification server. Please check connection and retry.',
      });
    }
  }

  private loop(nowMs: number): void {
    if (this.destroyed) return;
    this.rafId = window.requestAnimationFrame((t) => this.loop(t));
    const dt = Math.min(0.05, Math.max(0, (nowMs - this.lastFrameMs) / 1000));
    this.lastFrameMs = nowMs;
    this.elapsedSec = (nowMs - this.examStartPerfMs) / 1000;

    if (this.mistakeFlash > 0) this.mistakeFlash = Math.max(0, this.mistakeFlash - dt);

    if (!this.finished) {
      if (this.elapsedSec >= this.nextCheckpointSec && this.elapsedSec < this.session.durationSec - 1.5) {
        this.nextCheckpointSec += this.session.checkpointIntervalSec;
        this.sendLiveCheckpoint();
      }
      if (this.elapsedSec >= this.session.durationSec) {
        void this.finishAndSubmit();
      }
    }

    const liveWpm = this.getLiveNetWpm();
    const speed = this.finished ? 20 : Math.min(620, 90 + liveWpm * 4.8);
    this.scrollX += speed * dt;
    this.runFrameAccum += (this.finished ? 0 : Math.min(20, 6 + liveWpm * 0.14)) * dt;

    if (this.heroHopY < 0 || this.heroHopVy !== 0) {
      this.heroHopVy += 1100 * dt;
      this.heroHopY += this.heroHopVy * dt;
      if (this.heroHopY >= 0) {
        this.heroHopY = 0;
        this.heroHopVy = 0;
      }
    }

    this.renderPromptCanvas();
    this.renderRunnerCanvas(liveWpm);
    this.emitHud(false, nowMs);
  }

  private getLiveNetWpm(): number {
    const mins = Math.max(this.elapsedSec / 60, 0.05);
    return Math.max(0, Math.round(this.correctChars / 5 / mins));
  }

  private getLiveAccuracy(): number {
    const total = this.correctChars + this.incorrectChars;
    return total > 0 ? Math.round((this.correctChars / total) * 1000) / 10 : 100;
  }

  private emitHud(force: boolean, nowMs: number = performance.now()): void {
    if (!force && nowMs - this.lastHudMs < 120) return;
    this.lastHudMs = nowMs;
    this.callbacks.onHudUpdate({
      timeRemainingSec: Math.max(0, Math.ceil(this.session.durationSec - this.elapsedSec)),
      netWpm: this.getLiveNetWpm(),
      accuracy: this.getLiveAccuracy(),
      completedWords: this.completedWords,
      checkpointsSent: this.checkpointsSent,
      blurCount: this.blurCount,
      submitting: this.submitting,
    });
  }

  /**
   * Renders the active typing prompt purely on Canvas (zero DOM text nodes!).
   * Supports both crisp English and Akshara-cluster-shaped Khmer Unicode!
   */
  private renderPromptCanvas(): void {
    const ctx = this.promptCtx;
    const W = this.promptW;
    const H = this.promptH;
    const isKm = this.session.typingLang === 'km';

    ctx.fillStyle = this.mistakeFlash > 0 ? '#231018' : '#090e1f';
    ctx.fillRect(0, 0, W, H);

    // Subtle diagonal anti-scrape security watermark grid (faint, never hurts legibility)
    ctx.save();
    ctx.fillStyle = 'rgba(56, 189, 248, 0.04)';
    ctx.font = 'bold 12px Consolas, monospace';
    ctx.fillText(`PROCTORED SESSION ${this.session.sessionId} · ${this.session.candidateName}`, 18, 22);
    ctx.restore();

    const fontSize = isKm ? 30 : 29;
    const fontStr = `bold ${fontSize}px ${isKm ? KHMER_CANVAS_FONT : LATIN_CANVAS_FONT}`;
    ctx.font = fontStr;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';

    const padX = 28;
    const maxLineW = W - padX * 2;
    const lineH = isKm ? 56 : 50;

    // Layout visible window of words around current wordIdx into wrapped lines
    const startWindow = Math.max(0, this.wordIdx - 6);
    const endWindow = Math.min(this.session.promptWords.length, startWindow + 44);
    const spaceW = ctx.measureText(' ').width + (isKm ? 10 : 6);

    interface LayoutWord {
      idx: number;
      text: string;
      x: number;
      line: number;
      width: number;
    }

    const laidOut: LayoutWord[] = [];
    let curLine = 0;
    let curX = padX;
    let activeLine = 0;

    for (let i = startWindow; i < endWindow; i++) {
      const wText = this.session.promptWords[i];
      const wWidth = ctx.measureText(wText).width;
      if (curX > padX && curX + wWidth > padX + maxLineW) {
        curLine += 1;
        curX = padX;
      }
      if (i === this.wordIdx) activeLine = curLine;
      laidOut.push({ idx: i, text: wText, x: curX, line: curLine, width: wWidth });
      curX += wWidth + spaceW;
    }

    // Keep activeLine pinned to row 0 or 1 so upcoming lines are always clearly readable!
    const topVisibleLine = Math.max(0, activeLine - 1);
    const baseY = 58;

    for (const item of laidOut) {
      const relLine = item.line - topVisibleLine;
      if (relLine < 0 || relLine > 2) continue;
      const y = baseY + relLine * lineH;

      if (item.idx < this.wordIdx) {
        ctx.fillStyle = '#4ade80';
        ctx.fillText(item.text, item.x, y);
      } else if (item.idx > this.wordIdx) {
        ctx.fillStyle = '#94a3b8';
        ctx.fillText(item.text, item.x, y);
      } else {
        // Active word highlight box
        ctx.fillStyle = 'rgba(56, 189, 248, 0.14)';
        ctx.fillRect(item.x - 6, y - lineH * 0.42, item.width + 12, lineH * 0.84);
        ctx.strokeStyle = this.mistakeFlash > 0 ? '#ff4d6d' : '#fbd000';
        ctx.lineWidth = 2;
        ctx.strokeRect(item.x - 6, y - lineH * 0.42, item.width + 12, lineH * 0.84);

        if (containsKhmer(item.text)) {
          const clusters = segmentKhmerClusters(item.text);
          let cx = item.x;
          for (const cl of clusters) {
            const cw = ctx.measureText(cl.text).width;
            const done = cl.end <= this.charIdx;
            const partial = cl.start < this.charIdx && cl.end > this.charIdx;
            const isCur = cl.start === this.charIdx || partial;
            if (isCur) {
              ctx.fillStyle = 'rgba(251, 208, 0, 0.30)';
              ctx.fillRect(cx - 2, y - lineH * 0.36, cw + 4, lineH * 0.72);
            }
            ctx.fillStyle = done ? '#4ade80' : partial ? '#38bdf8' : '#ffffff';
            ctx.fillText(cl.text, cx, y);
            cx += cw;
          }
          if (this.charIdx >= item.text.length) {
            // Space prompt indicator after word completion
            ctx.fillStyle = '#fbd000';
            ctx.fillRect(item.x + item.width + 3, y - 14, 4, 28);
          }
        } else {
          let cx = item.x;
          for (let c = 0; c < item.text.length; c++) {
            const ch = item.text[c];
            const cw = ctx.measureText(ch).width;
            if (c < this.charIdx) {
              ctx.fillStyle = '#4ade80';
            } else if (c === this.charIdx) {
              ctx.fillStyle = 'rgba(251, 208, 0, 0.32)';
              ctx.fillRect(cx - 1, y - 16, cw + 2, 32);
              ctx.fillStyle = '#ffffff';
            } else {
              ctx.fillStyle = '#f8fafc';
            }
            ctx.fillText(ch, cx, y);
            cx += cw;
          }
          if (this.charIdx >= item.text.length) {
            ctx.fillStyle = '#fbd000';
            ctx.fillRect(item.x + item.width + 3, y - 14, 4, 28);
          }
        }
      }
    }

    if (this.submitting) {
      ctx.fillStyle = 'rgba(9, 14, 31, 0.86)';
      ctx.fillRect(0, 0, W, H);
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fbd000';
      ctx.font = 'bold 22px Consolas, "Courier New", monospace';
      ctx.fillText('VERIFYING TELEMETRY & ISSUING OFFICIAL CERTIFICATE...', W / 2, H / 2);
    }
  }

  private renderRunnerCanvas(liveWpm: number): void {
    const ctx = this.runnerCtx;
    this.sprites.drawPlaygroundBackground(
      ctx,
      this.runnerW,
      this.runnerH,
      this.scrollX,
      this.playgroundId,
      this.elapsedSec,
      this.runnerGroundY
    );

    const heroX = Math.round(this.runnerW * 0.18);
    const scale = 4.2;
    const step = Math.floor(this.runFrameAccum) % 2;
    const pose: HeroPose = this.heroHopY < -4 ? 'jump' : this.finished ? 'idle' : step === 0 ? 'run' : 'idle';
    const bottomRow = this.sprites.getHeroBottomRow(this.skinId, pose);
    const heroY = Math.round(this.runnerGroundY - bottomRow * scale + this.heroHopY);

    ctx.fillStyle = 'rgba(0,0,0,0.34)';
    ctx.fillRect(heroX + 10, this.runnerGroundY - 4, 46, 7);
    this.sprites.drawHeroSkin(ctx, this.skinId, pose, heroX, heroY, scale, {
      victoryBounce: pose === 'run' ? -3 : 0,
    });

    // Spinning gold indicator coins ahead
    const coinFrames: CommonSpriteName[] = ['coin_1', 'coin_2', 'coin_3', 'coin_4'];
    const cSpr = coinFrames[Math.floor(this.elapsedSec * 12) % 4];
    for (let i = 0; i < 3; i++) {
      const cx = this.runnerW - ((this.scrollX * 1.1 + i * 320) % (this.runnerW + 120));
      this.sprites.drawSprite(ctx, cSpr, cx, this.runnerGroundY - 56 + Math.sin(this.elapsedSec * 5 + i) * 6, 2.5);
    }

    // Proctored shield status badge
    const bw = 310;
    const bx = this.runnerW - bw - 16;
    ctx.fillStyle = 'rgba(11, 16, 33, 0.88)';
    ctx.fillRect(bx, 12, bw, 36);
    ctx.strokeStyle = this.blurCount > 0 ? '#ef4444' : '#22c55e';
    ctx.lineWidth = 2;
    ctx.strokeRect(bx, 12, bw, 36);
    ctx.font = 'bold 13px Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = this.blurCount > 0 ? '#fca5a5' : '#4ade80';
    ctx.fillText(
      `🛡 PROCTORED · ${liveWpm} WPM · CP ${this.checkpointsSent}`,
      bx + bw / 2,
      30
    );
  }
}
