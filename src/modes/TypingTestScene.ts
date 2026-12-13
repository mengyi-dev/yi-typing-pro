import { RetroSynth } from '../audio/RetroSynth';
import { HeroSkinId, PLAYGROUNDS, PlaygroundId } from '../core/Catalog';
import { TypingLang } from '../core/I18n';
import {
  containsKhmer,
  resolveTypedInput,
  segmentKhmerClusters,
} from '../core/KhmerLayout';
import { KeyStat, TypingEngine, WeakKeyReport } from '../core/TypingEngine';
import { buildTypingTestStream, TypingPoolId } from '../core/WordBank';
import { CommonSpriteName, HeroPose, SpriteRenderer } from '../graphics/SpriteRenderer';

export type TypingDuration = 15 | 30 | 60 | 120;

export interface TypingTestHudSnapshot {
  timeRemainingSec: number;
  durationSec: TypingDuration;
  pool: TypingPoolId;
  strictBackspace: boolean;
  typingLang: TypingLang;
  playgroundId: PlaygroundId;
  started: boolean;
  finished: boolean;
  netWpm: number;
  rawWpm: number;
  accuracy: number;
  consistency: number;
  streak: number;
  coins: number;
}

export interface TypingTestOutcome {
  pool: TypingPoolId;
  durationSec: TypingDuration;
  strictBackspace: boolean;
  typingLang: TypingLang;
  netWpm: number;
  rawWpm: number;
  accuracy: number;
  consistency: number;
  correctChars: number;
  incorrectChars: number;
  completedWords: number;
  maxStreak: number;
  coinsEarned: number;
  topMissedKeys: WeakKeyReport[];
  keyStats: Record<string, KeyStat>;
}

interface BridgeCoin {
  x: number;
  y: number;
  collected: boolean;
  bobPhase: number;
}

interface SprintParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  text?: string;
}

interface TypingTestCallbacks {
  onHudUpdate: (hud: TypingTestHudSnapshot) => void;
  onComplete: (outcome: TypingTestOutcome) => void;
  onPauseRequest: () => void;
}

interface ClusterSlot {
  text: string;      // Atomic rendered cluster (1 char in EN, full Akshara syllable in KM)
  start: number;     // Start UTF-16 code unit offset in word
  end: number;       // End UTF-16 code unit offset in word
  status: 'pending' | 'partial' | 'correct' | 'error';
  span: HTMLSpanElement;
}

interface WordState {
  text: string;
  clusters: ClusterSlot[];
  container: HTMLSpanElement;
}

export class TypingTestScene {
  private readonly ribbonViewport: HTMLElement;
  private readonly ribbonTrack: HTMLElement;
  private readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D;
  private readonly sprites: SpriteRenderer;
  private readonly synth: RetroSynth;
  private readonly callbacks: TypingTestCallbacks;
  private readonly typing = new TypingEngine();

  private durationSec: TypingDuration;
  private pool: TypingPoolId;
  private strictBackspace: boolean;
  private typingLang: TypingLang;
  private playgroundId: PlaygroundId;
  private skinId: HeroSkinId;

  private words: WordState[] = [];
  private wordIdx = 0;
  private codeUnitIdx = 0; // Current logical UTF-16 offset within current word
  private strictBlocked = false;

  private started = false;
  private paused = false;
  private finished = false;
  private timeRemainingSec: number;

  // Bottom-half endless Mario bridge / Angkor sunrise canvas
  private width = 1280;
  private height = 300;
  private groundY = 224;
  private rafId: number | null = null;
  private lastFrameMs = 0;
  private elapsedSec = 0;
  private bridgeScrollX = 0;
  private smoothedWpm = 0;
  private runFrameAccum = 0;
  private heroHopY = 0;
  private heroHopVy = 0;
  private stumbleTimer = 0;
  private coinsCollected = 0;
  private coinSpawnTimer = 0.6;
  private bridgeCoins: BridgeCoin[] = [];
  private particles: SprintParticle[] = [];
  private lastHudEmitMs = 0;

  private readonly boundKeyDown: (e: KeyboardEvent) => void;
  private readonly boundResize: () => void;

  constructor(
    ribbonViewport: HTMLElement,
    ribbonTrack: HTMLElement,
    canvas: HTMLCanvasElement,
    sprites: SpriteRenderer,
    synth: RetroSynth,
    options: {
      durationSec: TypingDuration;
      pool: TypingPoolId;
      strictBackspace: boolean;
      typingLang: TypingLang;
      playgroundId: PlaygroundId;
      skinId: HeroSkinId;
    },
    callbacks: TypingTestCallbacks
  ) {
    this.ribbonViewport = ribbonViewport;
    this.ribbonTrack = ribbonTrack;
    this.canvas = canvas;
    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('Could not acquire 2D canvas context for TypingTestScene.');
    }
    this.ctx = context;
    this.sprites = sprites;
    this.synth = synth;
    this.callbacks = callbacks;
    this.durationSec = options.durationSec;
    this.pool = options.pool;
    this.strictBackspace = options.strictBackspace;
    this.typingLang = options.typingLang;
    this.playgroundId = options.playgroundId;
    this.skinId = options.skinId;
    this.timeRemainingSec = options.durationSec;

    this.boundKeyDown = (e) => this.handleKeyDown(e);
    this.boundResize = () => this.resizeCanvas();

    this.resetTest();
  }

  public start(): void {
    window.addEventListener('keydown', this.boundKeyDown);
    window.addEventListener('resize', this.boundResize);
    this.resizeCanvas();
    this.synth.startMusic(PLAYGROUNDS[this.playgroundId].musicTrack);
    this.lastFrameMs = performance.now();
    this.loop(this.lastFrameMs);
  }

  public destroy(): void {
    if (this.rafId !== null) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    window.removeEventListener('keydown', this.boundKeyDown);
    window.removeEventListener('resize', this.boundResize);
  }

  public setConfig(config: {
    durationSec?: TypingDuration;
    pool?: TypingPoolId;
    strictBackspace?: boolean;
    typingLang?: TypingLang;
    playgroundId?: PlaygroundId;
    skinId?: HeroSkinId;
  }): void {
    let needsReset = false;
    if (config.durationSec !== undefined && config.durationSec !== this.durationSec) {
      this.durationSec = config.durationSec;
      needsReset = true;
    }
    if (config.pool !== undefined && config.pool !== this.pool) {
      this.pool = config.pool;
      needsReset = true;
    }
    if (config.typingLang !== undefined && config.typingLang !== this.typingLang) {
      this.typingLang = config.typingLang;
      needsReset = true;
    }
    if (config.playgroundId !== undefined && config.playgroundId !== this.playgroundId) {
      this.playgroundId = config.playgroundId;
      this.synth.startMusic(PLAYGROUNDS[this.playgroundId].musicTrack);
      this.emitHud(true);
    }
    if (config.skinId !== undefined) {
      this.skinId = config.skinId;
    }
    if (config.strictBackspace !== undefined) {
      this.strictBackspace = config.strictBackspace;
      if (!this.strictBackspace) {
        this.strictBlocked = false;
      }
      this.emitHud(true);
    }
    if (needsReset) {
      this.resetTest();
    }
  }

  public setPaused(paused: boolean): void {
    if (this.finished) return;
    this.paused = paused;
    if (paused) {
      this.typing.pause();
    } else {
      this.typing.resume();
      this.lastFrameMs = performance.now();
    }
  }

  public resetTest(): void {
    this.typing.reset();
    this.started = false;
    this.paused = false;
    this.finished = false;
    this.timeRemainingSec = this.durationSec;
    this.wordIdx = 0;
    this.codeUnitIdx = 0;
    this.strictBlocked = false;
    this.smoothedWpm = 0;
    this.runFrameAccum = 0;
    this.heroHopY = 0;
    this.heroHopVy = 0;
    this.stumbleTimer = 0;
    this.coinsCollected = 0;
    this.bridgeCoins = [];
    this.particles = [];

    this.ribbonTrack.classList.toggle('tt-khmer-mode', this.typingLang === 'km');
    const stream = buildTypingTestStream(this.pool, 220, this.typingLang);
    this.buildRibbonDom(stream);
    this.updateCaretHighlight();
    this.emitHud(true);
  }

  private createWordElement(text: string): WordState {
    const wordSpan = document.createElement('span');
    wordSpan.className = 'tt-word';
    const clusters: ClusterSlot[] = [];

    if (containsKhmer(text)) {
      const segs = segmentKhmerClusters(text);
      for (const seg of segs) {
        const clSpan = document.createElement('span');
        clSpan.className = 'tt-char';
        clSpan.textContent = seg.text;
        wordSpan.appendChild(clSpan);
        clusters.push({
          text: seg.text,
          start: seg.start,
          end: seg.end,
          status: 'pending',
          span: clSpan,
        });
      }
    } else {
      for (let i = 0; i < text.length; i++) {
        const chSpan = document.createElement('span');
        chSpan.className = 'tt-char';
        chSpan.textContent = text[i];
        wordSpan.appendChild(chSpan);
        clusters.push({
          text: text[i],
          start: i,
          end: i + 1,
          status: 'pending',
          span: chSpan,
        });
      }
    }
    return { text, clusters, container: wordSpan };
  }

  private buildRibbonDom(wordList: string[]): void {
    this.ribbonTrack.innerHTML = '';
    this.words = [];
    const frag = document.createDocumentFragment();
    for (const text of wordList) {
      const ws = this.createWordElement(text);
      frag.appendChild(ws.container);
      this.words.push(ws);
    }
    this.ribbonTrack.appendChild(frag);
    this.ribbonViewport.scrollTop = 0;
  }

  private appendMoreWords(): void {
    const more = buildTypingTestStream(this.pool, 100, this.typingLang);
    const frag = document.createDocumentFragment();
    for (const text of more) {
      const ws = this.createWordElement(text);
      frag.appendChild(ws.container);
      this.words.push(ws);
    }
    this.ribbonTrack.appendChild(frag);
  }

  private getActiveCluster(word: WordState): ClusterSlot | null {
    for (const cl of word.clusters) {
      if (this.codeUnitIdx >= cl.start && this.codeUnitIdx < cl.end) {
        return cl;
      }
    }
    return null;
  }

  private syncWordClusterStyles(word: WordState): void {
    for (const cl of word.clusters) {
      if (cl.status === 'error') {
        cl.span.className = 'tt-char tt-error';
      } else if (cl.end <= this.codeUnitIdx) {
        cl.status = 'correct';
        cl.span.className = 'tt-char tt-correct';
      } else if (cl.start < this.codeUnitIdx && cl.end > this.codeUnitIdx) {
        cl.status = 'partial';
        cl.span.className = 'tt-char tt-partial';
      } else {
        cl.status = 'pending';
        cl.span.className = 'tt-char';
      }
    }
  }

  private updateCaretHighlight(): void {
    const from = Math.max(0, this.wordIdx - 2);
    const to = Math.min(this.words.length - 1, this.wordIdx + 2);
    for (let w = from; w <= to; w++) {
      const wordObj = this.words[w];
      wordObj.container.classList.toggle('tt-word-active', w === this.wordIdx);
      wordObj.container.classList.remove('tt-word-end-caret');
      for (const cl of wordObj.clusters) {
        cl.span.classList.remove('tt-caret');
      }
    }

    const activeWord = this.words[this.wordIdx];
    if (!activeWord) return;

    const activeCluster = this.getActiveCluster(activeWord);
    if (activeCluster) {
      activeCluster.span.classList.add('tt-caret');
    } else {
      activeWord.container.classList.add('tt-word-end-caret');
    }

    const targetTop = Math.max(0, activeWord.container.offsetTop - 44);
    if (Math.abs(this.ribbonViewport.scrollTop - targetTop) > 8) {
      this.ribbonViewport.scrollTo({ top: targetTop, behavior: 'smooth' });
    }
  }

  private handleKeyDown(e: KeyboardEvent): void {
    if (e.key === 'Escape') {
      e.preventDefault();
      this.callbacks.onPauseRequest();
      return;
    }

    if (this.paused || this.finished) return;

    if (e.key === 'Tab') {
      e.preventDefault();
      this.synth.playMenuClick();
      this.resetTest();
      return;
    }

    if (e.ctrlKey || e.altKey || e.metaKey) return;

    const currentWord = this.words[this.wordIdx];
    if (!currentWord) return;

    if (e.key === 'Backspace') {
      e.preventDefault();
      if (!this.started) return;

      if (this.strictBlocked) {
        const activeCl = this.getActiveCluster(currentWord);
        if (activeCl) {
          activeCl.status = 'pending';
          this.codeUnitIdx = activeCl.start;
        }
        this.strictBlocked = false;
        this.syncWordClusterStyles(currentWord);
        this.updateCaretHighlight();
        return;
      }

      if (this.codeUnitIdx > 0) {
        // Delete back to start of previous cluster (clean Akshara / split-vowel deletion!)
        let targetOffset = Math.max(0, this.codeUnitIdx - 1);
        for (const cl of currentWord.clusters) {
          if (this.codeUnitIdx > cl.start && this.codeUnitIdx <= cl.end) {
            targetOffset = cl.start;
            cl.status = 'pending';
            break;
          }
        }
        this.codeUnitIdx = targetOffset;
        this.syncWordClusterStyles(currentWord);
        this.updateCaretHighlight();
      }
      return;
    }

    if (e.code === 'Space' || e.key === ' ') {
      e.preventDefault();
      if (!this.started) return;

      if (this.strictBackspace) {
        const hasError = currentWord.clusters.some((c) => c.status === 'error');
        if (this.strictBlocked || this.codeUnitIdx < currentWord.text.length || hasError) {
          this.synth.playWrongKey();
          this.stumbleTimer = 0.25;
          this.typing.recordMiss(currentWord.text[this.codeUnitIdx] ?? ' ');
          return;
        }
      } else {
        for (const cl of currentWord.clusters) {
          if (cl.status === 'pending' || cl.status === 'partial') {
            cl.status = 'error';
            cl.span.className = 'tt-char tt-error';
            this.typing.recordMiss(cl.text[0] ?? ' ');
          }
        }
      }

      this.typing.recordCorrect(' ');
      this.typing.recordWordCompleted();
      this.rewardWordBurst();

      this.wordIdx += 1;
      this.codeUnitIdx = 0;
      this.strictBlocked = false;
      if (this.wordIdx > this.words.length - 60) {
        this.appendMoreWords();
      }
      this.updateCaretHighlight();
      return;
    }

    const typedStr = resolveTypedInput(e, this.typingLang);
    if (!typedStr) return;

    e.preventDefault();
    this.synth.unlock();

    if (!this.started) {
      this.started = true;
      this.typing.start();
    }

    if (this.codeUnitIdx >= currentWord.text.length) {
      this.typing.recordMiss(' ');
      this.synth.playWrongKey();
      this.stumbleTimer = 0.22;
      return;
    }

    if (this.strictBackspace && this.strictBlocked) {
      this.synth.playWrongKey();
      this.stumbleTimer = 0.2;
      return;
    }

    const remaining = currentWord.text.slice(this.codeUnitIdx);
    const activeCl = this.getActiveCluster(currentWord);

    if (remaining.startsWith(typedStr)) {
      for (const ch of typedStr) {
        this.typing.recordCorrect(ch);
      }
      this.synth.playKeyHit(this.typing.getMetrics().currentStreak);
      this.codeUnitIdx += typedStr.length;
      this.strictBlocked = false;
      this.syncWordClusterStyles(currentWord);
    } else {
      this.typing.recordMiss(remaining[0] ?? typedStr[0]);
      this.synth.playWrongKey();
      this.stumbleTimer = 0.25;
      this.spawnStumblePuff();

      if (activeCl) {
        activeCl.status = 'error';
        activeCl.span.className = 'tt-char tt-error';
      }

      if (this.strictBackspace) {
        this.strictBlocked = true;
      } else if (activeCl) {
        // In Arcade Forgiving mode, advance smoothly past the missed cluster
        this.codeUnitIdx = activeCl.end;
      } else {
        this.codeUnitIdx += 1;
      }
    }

    this.updateCaretHighlight();
  }

  private rewardWordBurst(): void {
    this.coinsCollected += 2;
    this.synth.playCoin();
    if (this.heroHopY >= -1) {
      this.heroHopVy = -260;
    }
    const heroX = Math.round(this.width * 0.2);
    this.particles.push({
      x: heroX + 26,
      y: this.groundY - 72,
      vx: 30,
      vy: -70,
      life: 0.7,
      maxLife: 0.7,
      color: '#fbd000',
      text: '+2 COINS',
    });
  }

  private spawnStumblePuff(): void {
    const heroX = Math.round(this.width * 0.2);
    for (let i = 0; i < 6; i++) {
      this.particles.push({
        x: heroX + 24,
        y: this.groundY - 12,
        vx: -80 - Math.random() * 90,
        vy: -30 - Math.random() * 60,
        life: 0.35,
        maxLife: 0.35,
        color: '#ff4d6d',
      });
    }
  }

  private resizeCanvas(): void {
    const rect = this.canvas.parentElement?.getBoundingClientRect();
    const cssWidth = Math.max(600, Math.round(rect?.width ?? 1200));
    const cssHeight = Math.max(180, Math.round(rect?.height ?? 260));
    const dpr = Math.min(2, window.devicePixelRatio || 1);

    this.width = cssWidth;
    this.height = cssHeight;
    this.canvas.width = Math.round(cssWidth * dpr);
    this.canvas.height = Math.round(cssHeight * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.groundY = Math.round(cssHeight - 76);
  }

  private loop(nowMs: number): void {
    this.rafId = window.requestAnimationFrame((t) => this.loop(t));
    const rawDt = (nowMs - this.lastFrameMs) / 1000;
    this.lastFrameMs = nowMs;
    const dt = Math.min(0.05, Math.max(0, rawDt));

    if (!this.paused) {
      this.update(dt, nowMs);
    }
    this.render();
  }

  private update(dt: number, nowMs: number): void {
    this.elapsedSec += dt;
    if (this.stumbleTimer > 0) this.stumbleTimer = Math.max(0, this.stumbleTimer - dt);

    if (this.started && !this.finished) {
      this.typing.sampleTick(nowMs);
      const elapsedSec = this.typing.getElapsedMs(nowMs) / 1000;
      this.timeRemainingSec = Math.max(0, this.durationSec - elapsedSec);

      if (this.timeRemainingSec <= 0) {
        this.finishTest(nowMs);
      }
    }

    const metrics = this.typing.getMetrics(nowMs);
    const targetWpm = this.started && !this.finished ? metrics.netWpm : 0;
    this.smoothedWpm += (targetWpm - this.smoothedWpm) * Math.min(1, dt * 4.5);

    const runSpeedPx = this.started && !this.finished
      ? Math.min(680, 95 + this.smoothedWpm * 5.2)
      : 32;
    this.bridgeScrollX += runSpeedPx * dt;

    const animFps = this.started && !this.finished
      ? Math.min(24, 5 + this.smoothedWpm * 0.16)
      : 0;
    this.runFrameAccum += animFps * dt;

    if (this.heroHopY < 0 || this.heroHopVy !== 0) {
      this.heroHopVy += 1100 * dt;
      this.heroHopY += this.heroHopVy * dt;
      if (this.heroHopY >= 0) {
        this.heroHopY = 0;
        this.heroHopVy = 0;
      }
    }

    const heroX = Math.round(this.width * 0.2);
    if (this.started && !this.finished) {
      this.coinSpawnTimer -= dt;
      if (this.coinSpawnTimer <= 0) {
        this.bridgeCoins.push({
          x: this.width + 30,
          y: this.groundY - 46 - (Math.random() > 0.65 ? 28 : 0),
          collected: false,
          bobPhase: Math.random() * Math.PI * 2,
        });
        const rate = Math.max(0.16, 1.05 - this.smoothedWpm * 0.0085);
        this.coinSpawnTimer = rate;
      }
    }

    for (let i = this.bridgeCoins.length - 1; i >= 0; i--) {
      const c = this.bridgeCoins[i];
      c.x -= runSpeedPx * dt;

      if (!c.collected && c.x <= heroX + 48 && c.x >= heroX - 18) {
        c.collected = true;
        this.coinsCollected += 1;
        for (let s = 0; s < 5; s++) {
          this.particles.push({
            x: c.x + 14,
            y: c.y + 14,
            vx: (Math.random() - 0.5) * 140,
            vy: -60 - Math.random() * 100,
            life: 0.35,
            maxLife: 0.35,
            color: '#fbd000',
          });
        }
      }
      if (c.collected || c.x < -40) {
        this.bridgeCoins.splice(i, 1);
      }
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.life -= dt;
      if (pt.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      if (!pt.text) pt.vy += 320 * dt;
    }

    this.emitHud(false, nowMs);
  }

  private finishTest(nowMs: number): void {
    if (this.finished) return;
    this.finished = true;
    this.timeRemainingSec = 0;
    this.typing.sampleTick(nowMs);
    this.synth.playStageClear();

    const m = this.typing.getMetrics(nowMs);
    this.emitHud(true, nowMs);
    this.callbacks.onComplete({
      pool: this.pool,
      durationSec: this.durationSec,
      strictBackspace: this.strictBackspace,
      typingLang: this.typingLang,
      netWpm: m.netWpm,
      rawWpm: m.rawWpm,
      accuracy: m.accuracy,
      consistency: m.consistency,
      correctChars: m.correctChars,
      incorrectChars: m.incorrectChars,
      completedWords: m.completedWords,
      maxStreak: m.maxStreak,
      coinsEarned: this.coinsCollected,
      topMissedKeys: this.typing.getTopMissedKeys(3),
      keyStats: this.typing.exportKeyStats(),
    });
  }

  private emitHud(force: boolean, nowMs: number = performance.now()): void {
    if (!force && nowMs - this.lastHudEmitMs < 100) return;
    this.lastHudEmitMs = nowMs;
    const m = this.typing.getMetrics(nowMs);
    this.callbacks.onHudUpdate({
      timeRemainingSec: Math.ceil(this.timeRemainingSec),
      durationSec: this.durationSec,
      pool: this.pool,
      strictBackspace: this.strictBackspace,
      typingLang: this.typingLang,
      playgroundId: this.playgroundId,
      started: this.started,
      finished: this.finished,
      netWpm: m.netWpm,
      rawWpm: m.rawWpm,
      accuracy: m.accuracy,
      consistency: m.consistency,
      streak: m.currentStreak,
      coins: this.coinsCollected,
    });
  }

  private render(): void {
    const ctx = this.ctx;

    this.sprites.drawPlaygroundBackground(
      ctx,
      this.width,
      this.height,
      this.bridgeScrollX,
      this.playgroundId,
      this.elapsedSec,
      this.groundY
    );

    const heroX = Math.round(this.width * 0.2);
    const heroScale = 4.5;
    if (this.smoothedWpm >= 65 && this.started && !this.finished) {
      const intensity = Math.min(1, (this.smoothedWpm - 65) / 45);
      ctx.save();
      ctx.globalAlpha = 0.25 + intensity * 0.45;
      ctx.fillStyle = '#fff5a8';
      for (let i = 0; i < 6; i++) {
        const lx = this.width - ((this.bridgeScrollX * 1.9 + i * 230) % (this.width + 160));
        const ly = 32 + ((i * 39) % Math.max(40, this.groundY - 60));
        ctx.fillRect(Math.round(lx), ly, 56 + Math.round(intensity * 64), 4);
      }
      ctx.restore();
    }

    const coinFrames: CommonSpriteName[] = ['coin_1', 'coin_2', 'coin_3', 'coin_4'];
    const coinSprite = coinFrames[Math.floor(this.elapsedSec * 12) % coinFrames.length];
    for (const c of this.bridgeCoins) {
      const bob = Math.sin(this.elapsedSec * 6 + c.bobPhase) * 5;
      this.sprites.drawSprite(ctx, coinSprite, c.x, c.y - 16 + bob, 2.8);
    }

    let heroPose: HeroPose = 'idle';
    let runBob = 0;
    if (this.finished) {
      heroPose = 'jump';
      runBob = -Math.abs(Math.sin(this.elapsedSec * 8)) * 10;
    } else if (this.heroHopY < -4) {
      heroPose = 'jump';
    } else if (this.started) {
      const step = Math.floor(this.runFrameAccum) % 2;
      heroPose = step === 0 ? 'run' : 'idle';
      runBob = step === 0 ? -4 : 0;
    }

    const bottomRow = this.sprites.getHeroBottomRow(this.skinId, heroPose);
    const heroY = Math.round(this.groundY - bottomRow * heroScale + this.heroHopY);

    ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
    ctx.fillRect(heroX + 12, this.groundY - 4, 48, 7);
    this.sprites.drawHeroSkin(ctx, this.skinId, heroPose, heroX, heroY, heroScale, {
      hurtFlash: this.stumbleTimer > 0,
      victoryBounce: runBob,
    });

    for (const pt of this.particles) {
      const alpha = Math.max(0, Math.min(1, pt.life / pt.maxLife));
      ctx.save();
      ctx.globalAlpha = alpha;
      if (pt.text) {
        ctx.font = 'bold 18px Consolas, monospace';
        ctx.fillStyle = '#0f172a';
        ctx.fillText(pt.text, Math.round(pt.x) + 2, Math.round(pt.y) + 2);
        ctx.fillStyle = pt.color;
        ctx.fillText(pt.text, Math.round(pt.x), Math.round(pt.y));
      } else {
        ctx.fillStyle = pt.color;
        ctx.fillRect(Math.round(pt.x), Math.round(pt.y), 8, 8);
      }
      ctx.restore();
    }

    const badgeW = 268;
    const badgeH = 42;
    const bx = this.width - badgeW - 18;
    const by = 14;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
    ctx.fillRect(bx, by, badgeW, badgeH);
    ctx.strokeStyle = this.smoothedWpm >= 80 ? '#fbd000' : '#38bdf8';
    ctx.lineWidth = 3;
    ctx.strokeRect(bx, by, badgeW, badgeH);

    ctx.font = 'bold 16px Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = this.smoothedWpm >= 80 ? '#fbd000' : '#e0f2fe';
    const paceLabel = !this.started
      ? 'START TYPING TO SPRINT!'
      : this.smoothedWpm >= 85
        ? `TURBO SPRINT: ${Math.round(this.smoothedWpm)} WPM`
        : `BRIDGE PACE: ${Math.round(this.smoothedWpm)} WPM`;
    ctx.fillText(paceLabel, bx + badgeW / 2, by + 26);
  }
}
