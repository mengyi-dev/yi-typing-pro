import { RetroSynth } from '../audio/RetroSynth';
import { HeroSkinId, PLAYGROUNDS, PlaygroundId, PlaygroundMeta } from '../core/Catalog';
import { TypingLang, UiLang } from '../core/I18n';
import {
  containsKhmer,
  findKhmerNextKeyHint,
  getKhmerKeyDefByLatin,
  resolveTypedInput,
  segmentKhmerClusters,
} from '../core/KhmerLayout';
import { KeyStat, TypingEngine, WeakKeyReport } from '../core/TypingEngine';
import {
  ADVENTURE_STAGES,
  pickNonCollidingWord,
  StageConfig,
  StageId,
} from '../core/WordBank';
import { CommonSpriteName, HeroPose, SpriteRenderer } from '../graphics/SpriteRenderer';

export type EntityKind = 'runner' | 'armored' | 'qblock' | 'pipe' | 'boss_fireball';

interface ActiveEntity {
  id: number;
  kind: EntityKind;
  x: number;
  y: number;
  baseY: number;
  bounceOffsetY: number;
  bounceVy: number;
  width: number;
  height: number;
  speed: number;
  word: string;
  typedCount: number;
  secondWord: string | null;
  armorHitsLeft: number;
  shakeTimer: number;
  hitFlashTimer: number;
  armed: boolean; // Hurdle vault armed, waiting for Hero to reach takeoff point
  cleared: boolean; // Completed / defeated / vaulted / bonked
  pendingAttack: boolean; // Hero dash/fireball currently en route
  squishTimer: number;
  removeAfterSquish: boolean;
  bobPhase: number;
}

interface PlayerProjectile {
  x: number;
  y: number;
  targetEntityId: number | null; // null = hits Boss directly
  targetX: number;
  targetY: number;
  speed: number;
  isBossBarrage: boolean;
  isGoldStar: boolean;
  onImpact: () => void;
}

interface HeroDashArc {
  kind: 'stomp' | 'bonk';
  targetEntityId: number;
  startX: number;
  startY: number;
  elapsed: number;
  duration: number;
  arcHeight: number;
  onImpact: () => void;
}

interface FloatingParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
  kind: 'spark' | 'coin' | 'text';
  text?: string;
}

interface BossState {
  x: number;
  y: number;
  hp: number;
  maxHp: number;
  sentence: string;
  typedCount: number;
  roarTimer: number;
  hurtTimer: number;
  shakeTimer: number;
  fireballCooldown: number;
  sentenceIndex: number;
  sentenceDeck: string[];
  defeated: boolean;
}

export interface AdventureHudSnapshot {
  stageId: StageId;
  stageTitle: string;
  hp: number;
  maxHp: number;
  score: number;
  coins: number;
  defeats: number;
  targetDefeats: number;
  isBoss: boolean;
  bossHp: number;
  bossMaxHp: number;
  wpm: number;
  accuracy: number;
  streak: number;
  comboMultiplier: number;
  fingerGuide: boolean;
}

export interface AdventureOutcome {
  stageId: StageId;
  cleared: boolean;
  score: number;
  coins: number;
  defeats: number;
  stars: number;
  netWpm: number;
  rawWpm: number;
  accuracy: number;
  consistency: number;
  maxStreak: number;
  weakKeys: WeakKeyReport[];
  keyStats: Record<string, KeyStat>;
}

interface AdventureCallbacks {
  onHudUpdate: (hud: AdventureHudSnapshot) => void;
  onComplete: (outcome: AdventureOutcome) => void;
  onPauseRequest: () => void;
}

interface FingerSpec {
  labelEn: string;
  labelKm: string;
  color: string;
}

const FINGERS: Record<string, FingerSpec> = {
  LP: { labelEn: 'L. PINKY', labelKm: 'កូនដៃឆ្វេង', color: '#ef4444' },
  LR: { labelEn: 'L. RING', labelKm: 'នាងដៃឆ្វេង', color: '#f97316' },
  LM: { labelEn: 'L. MIDDLE', labelKm: 'ដៃកណ្តាលឆ្វេង', color: '#eab308' },
  LI: { labelEn: 'L. INDEX', labelKm: 'ចង្អុលដៃឆ្វេង', color: '#22c55e' },
  RI: { labelEn: 'R. INDEX', labelKm: 'ចង្អុលដៃស្តាំ', color: '#14b8a6' },
  RM: { labelEn: 'R. MIDDLE', labelKm: 'ដៃកណ្តាលស្តាំ', color: '#38bdf8' },
  RR: { labelEn: 'R. RING', labelKm: 'នាងដៃស្តាំ', color: '#6366f1' },
  RP: { labelEn: 'R. PINKY', labelKm: 'កូនដៃស្តាំ', color: '#a855f7' },
  TH: { labelEn: 'THUMB', labelKm: 'មេដៃ', color: '#f59e0b' },
};

const KEYBOARD_ROWS: readonly { keys: readonly string[]; offsetX: number }[] = [
  { keys: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '='], offsetX: 0 },
  { keys: ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p', '[', ']'], offsetX: 0.45 },
  { keys: ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', ';', "'"], offsetX: 0.72 },
  { keys: ['z', 'x', 'c', 'v', 'b', 'n', 'm', ',', '.', '/'], offsetX: 1.15 },
];

const KEY_TO_FINGER: Record<string, keyof typeof FINGERS> = {
  '1': 'LP', 'q': 'LP', 'a': 'LP', 'z': 'LP', '!': 'LP',
  '2': 'LR', 'w': 'LR', 's': 'LR', 'x': 'LR', '@': 'LR',
  '3': 'LM', 'e': 'LM', 'd': 'LM', 'c': 'LM', '#': 'LM',
  '4': 'LI', '5': 'LI', 'r': 'LI', 't': 'LI', 'f': 'LI', 'g': 'LI', 'v': 'LI', 'b': 'LI', '$': 'LI', '%': 'LI',
  '6': 'RI', '7': 'RI', 'y': 'RI', 'u': 'RI', 'h': 'RI', 'j': 'RI', 'n': 'RI', 'm': 'RI', '^': 'RI', '&': 'RI',
  '8': 'RM', 'i': 'RM', 'k': 'RM', ',': 'RM', '*': 'RM', '<': 'RM',
  '9': 'RR', 'o': 'RR', 'l': 'RR', '.': 'RR', '(': 'RR', '>': 'RR',
  '0': 'RP', '-': 'RP', '=': 'RP', 'p': 'RP', '[': 'RP', ']': 'RP', ';': 'RP', "'": 'RP', '/': 'RP',
  ')': 'RP', '_': 'RP', '+': 'RP', ':': 'RP', '"': 'RP', '?': 'RP',
  ' ': 'TH',
};

const SHIFT_BASE_KEY: Record<string, string> = {
  '!': '1', '@': '2', '#': '3', '$': '4', '%': '5', '^': '6', '&': '7', '*': '8', '(': '9', ')': '0',
  '_': '-', '+': '=', ':': ';', '"': "'", '<': ',', '>': '.', '?': '/',
};

const KHMER_CANVAS_FONT =
  '"Khmer OS Battambang", "Khmer Sangam MN", "Noto Sans Khmer", "Khmer OS Siemreap", "Leelawadee UI", "Khmer UI", sans-serif';
const LATIN_CANVAS_FONT = 'Consolas, "Courier New", monospace';

export class AdventureScene {
  private readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D;
  private readonly sprites: SpriteRenderer;
  private readonly synth: RetroSynth;
  private readonly callbacks: AdventureCallbacks;
  private readonly typing = new TypingEngine();
  private readonly textWidthCache = new Map<string, number>();

  private config: StageConfig;
  private fingerGuideEnabled: boolean;
  private typingLang: TypingLang;
  private uiLang: UiLang;
  private skinId: HeroSkinId;
  private playgroundId: PlaygroundId;
  private playgroundMeta: PlaygroundMeta;

  private width = 1280;
  private height = 720;
  private groundY = 560;

  private rafId: number | null = null;
  private lastFrameMs = 0;
  private elapsedSec = 0;
  private paused = false;
  private finished = false;
  private victoryDelayTimer = 0;
  private victoryPending = false;

  // World scroll & Synchronized Hero Kinematics
  private scrollX = 0;
  private heroHomeX = 180;
  private heroX = 180;
  private heroY = 488;
  private heroVy = 0;
  private heroOnGround = true;
  private heroDash: HeroDashArc | null = null;
  private heroActionInvuln = 0;
  private heroFireAnimTimer = 0;
  private heroHurtTimer = 0;
  private heroInvulnTimer = 0;
  private screenShakeTimer = 0;
  private runFrameAccum = 0;

  // Gameplay counters
  private hp = 3;
  private readonly maxHp = 3;
  private score = 0;
  private coins = 0;
  private defeats = 0;
  private nextEntityId = 1;
  private spawnTimer = 0.7;
  private lockedEntityId: number | null = null;
  private lockedBoss = false;

  private entities: ActiveEntity[] = [];
  private projectiles: PlayerProjectile[] = [];
  private particles: FloatingParticle[] = [];
  private recentWords: string[] = [];
  private boss: BossState | null = null;
  private lastHudEmitMs = 0;

  private readonly boundKeyDown: (e: KeyboardEvent) => void;
  private readonly boundResize: () => void;

  constructor(
    canvas: HTMLCanvasElement,
    sprites: SpriteRenderer,
    synth: RetroSynth,
    stageId: StageId,
    options: {
      fingerGuide: boolean;
      typingLang: TypingLang;
      uiLang: UiLang;
      skinId: HeroSkinId;
      playgroundId: PlaygroundId;
    },
    callbacks: AdventureCallbacks
  ) {
    this.canvas = canvas;
    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('Could not acquire 2D canvas context for AdventureScene.');
    }
    this.ctx = context;
    this.sprites = sprites;
    this.synth = synth;
    this.callbacks = callbacks;
    this.config = ADVENTURE_STAGES[stageId];
    this.fingerGuideEnabled = options.fingerGuide;
    this.typingLang = options.typingLang;
    this.uiLang = options.uiLang;
    this.skinId = options.skinId;
    this.playgroundId = options.playgroundId;
    this.playgroundMeta = PLAYGROUNDS[options.playgroundId];

    this.boundKeyDown = (e) => this.handleKeyDown(e);
    this.boundResize = () => this.resizeCanvas();

    this.setupStage();
  }

  private getActiveWordPools(): {
    main: readonly string[];
    secondary: readonly string[];
    pipe: readonly string[];
    bossSentences: readonly string[];
    bossFireballs: readonly string[];
  } {
    if (this.typingLang === 'km') {
      return {
        main: this.config.kmWordPool,
        secondary: this.config.kmSecondaryPool,
        pipe: this.config.kmPipePool,
        bossSentences: this.config.kmBossSentences,
        bossFireballs: this.config.kmBossFireballs,
      };
    }
    return {
      main: this.config.wordPool,
      secondary: this.config.secondaryPool,
      pipe: this.config.pipePool,
      bossSentences: this.config.bossSentences,
      bossFireballs: this.config.bossFireballs,
    };
  }

  private setupStage(): void {
    this.typing.reset();
    this.entities = [];
    this.projectiles = [];
    this.particles = [];
    this.recentWords = [];
    this.lockedEntityId = null;
    this.lockedBoss = false;
    this.heroDash = null;

    this.hp = this.maxHp;
    this.score = 0;
    this.coins = 0;
    this.defeats = 0;
    this.scrollX = 0;
    this.elapsedSec = 0;
    this.runFrameAccum = 0;
    this.paused = false;
    this.finished = false;
    this.victoryPending = false;
    this.victoryDelayTimer = 0;
    this.heroVy = 0;
    this.heroOnGround = true;
    this.heroActionInvuln = 0;
    this.heroFireAnimTimer = 0;
    this.heroHurtTimer = 0;
    this.heroInvulnTimer = 0;
    this.screenShakeTimer = 0;
    this.spawnTimer = 1.05;

    this.resizeCanvas();
    this.heroX = this.heroHomeX;
    this.heroY = this.groundY - 72;

    const pools = this.getActiveWordPools();

    if (this.config.isBoss) {
      const deck = [...pools.bossSentences].sort(() => Math.random() - 0.5);
      this.boss = {
        x: this.width - 265,
        y: this.groundY - 196,
        hp: this.config.bossHp,
        maxHp: this.config.bossHp,
        sentence: deck[0] ?? 'Defeat the Obsidian Naga now!',
        typedCount: 0,
        roarTimer: 0.9,
        hurtTimer: 0,
        shakeTimer: 0,
        fireballCooldown: 2.5,
        sentenceIndex: 0,
        sentenceDeck: deck,
        defeated: false,
      };
      this.synth.playBossRoar();
      this.spawnBossFireball(this.boss.x - 140);
    } else {
      this.boss = null;
      const openingEnemy: EntityKind =
        this.config.world === 1
          ? 'runner'
          : this.config.armoredChance > 0
            ? 'armored'
            : 'runner';
      this.spawnNextEntity(this.width - 240, openingEnemy);
      if (this.config.pipeChance > 0 && this.config.stageNum === 2) {
        this.spawnNextEntity(this.width - 500, 'pipe');
      } else if (this.config.qBlockChance > 0) {
        this.spawnNextEntity(this.width - 470, 'qblock');
      }
    }

    this.synth.startMusic(this.playgroundMeta.musicTrack);
    this.emitHud(true);
  }

  public start(): void {
    window.addEventListener('keydown', this.boundKeyDown);
    window.addEventListener('resize', this.boundResize);
    this.resizeCanvas();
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

  public setFingerGuide(enabled: boolean): void {
    this.fingerGuideEnabled = enabled;
    this.resizeCanvas();
    this.emitHud(true);
  }

  public restart(): void {
    this.setupStage();
  }

  private resizeCanvas(): void {
    const rect = this.canvas.parentElement?.getBoundingClientRect();
    const cssWidth = Math.max(640, Math.round(rect?.width ?? 1280));
    const cssHeight = Math.max(420, Math.round(rect?.height ?? 620));
    const dpr = Math.min(2, window.devicePixelRatio || 1);

    this.width = cssWidth;
    this.height = cssHeight;
    this.canvas.width = Math.round(cssWidth * dpr);
    this.canvas.height = Math.round(cssHeight * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const guideReserve = this.fingerGuideEnabled ? 196 : 0;
    const groundBand = this.fingerGuideEnabled ? 60 : 104;
    this.groundY = Math.round(Math.max(314, this.height - groundBand - guideReserve));
    this.heroHomeX = Math.round(Math.min(200, Math.max(120, this.width * 0.14)));
    if (!this.heroDash && this.heroOnGround) {
      this.heroX = this.heroHomeX;
      this.heroY = this.groundY - 72;
    }
    if (this.boss) {
      this.boss.x = Math.round(this.width - 265);
      this.boss.y = this.groundY - 196;
    }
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
    this.typing.sampleTick(nowMs);

    if (this.screenShakeTimer > 0) this.screenShakeTimer = Math.max(0, this.screenShakeTimer - dt);
    if (this.heroFireAnimTimer > 0) this.heroFireAnimTimer = Math.max(0, this.heroFireAnimTimer - dt);
    if (this.heroHurtTimer > 0) this.heroHurtTimer = Math.max(0, this.heroHurtTimer - dt);
    if (this.heroInvulnTimer > 0) this.heroInvulnTimer = Math.max(0, this.heroInvulnTimer - dt);
    if (this.heroActionInvuln > 0) this.heroActionInvuln = Math.max(0, this.heroActionInvuln - dt);

    // 1. World scroll speed locked in exact sync with ground tiles & static obstacles
    const currentWorldSpeed = this.finished
      ? 0
      : this.victoryPending
        ? 160
        : this.config.worldScrollSpeed;
    this.scrollX += currentWorldSpeed * dt;
    this.runFrameAccum += (currentWorldSpeed / 12.5) * dt;

    // 2. Synchronized Hero Dash-Arc (Stomp / ?-Block Head-Bonk) or Parabolic Gravity Physics
    if (this.heroDash) {
      const dash = this.heroDash;
      dash.elapsed += dt;
      const tNorm = Math.min(1, dash.elapsed / dash.duration);
      const target = this.entities.find((e) => e.id === dash.targetEntityId);

      // Track live moving target position so Hero lands dead-center on it!
      const endX = target
        ? dash.kind === 'bonk'
          ? target.x - 4
          : target.x - 2
        : dash.startX + 160;
      const endY = target
        ? dash.kind === 'bonk'
          ? target.y + target.height - 6
          : target.y - 58
        : this.groundY - 120;

      // Smooth cubic ease-out horizontal + parabolic jump curve
      const ease = 1 - Math.pow(1 - tNorm, 2);
      this.heroX = dash.startX + (endX - dash.startX) * ease;
      const linearY = dash.startY + (endY - dash.startY) * tNorm;
      const lift = Math.sin(tNorm * Math.PI) * dash.arcHeight;
      this.heroY = linearY - lift;
      this.heroOnGround = false;

      if (tNorm >= 1) {
        const impact = dash.onImpact;
        this.heroDash = null;
        // Classic bounce-off impulse after relic bonk or enemy stomp!
        this.heroVy = dash.kind === 'stomp' ? -430 : 80;
        this.heroActionInvuln = 0.55;
        impact();
      }
    } else {
      // Smoothly return heroX back to home position while hopping/running
      if (Math.abs(this.heroX - this.heroHomeX) > 1) {
        this.heroX += (this.heroHomeX - this.heroX) * Math.min(1, dt * 6.5);
      } else {
        this.heroX = this.heroHomeX;
      }

      if (!this.heroOnGround) {
        this.heroVy += 1620 * dt;
        this.heroY += this.heroVy * dt;
        if (this.heroY >= this.groundY - 72) {
          this.heroY = this.groundY - 72;
          this.heroVy = 0;
          this.heroOnGround = true;
        }
      }
    }

    // 3. Victory celebration timer
    if (this.victoryPending && !this.finished) {
      this.victoryDelayTimer -= dt;
      if (this.victoryDelayTimer <= 0) {
        this.finishStage(true);
      }
      this.updateParticles(dt);
      this.emitHud(false, nowMs);
      return;
    }

    if (this.finished) {
      this.updateParticles(dt);
      return;
    }

    // 4. Boss / Spawner logic
    if (this.boss && !this.boss.defeated) {
      if (this.boss.roarTimer > 0) this.boss.roarTimer = Math.max(0, this.boss.roarTimer - dt);
      if (this.boss.hurtTimer > 0) this.boss.hurtTimer = Math.max(0, this.boss.hurtTimer - dt);
      if (this.boss.shakeTimer > 0) this.boss.shakeTimer = Math.max(0, this.boss.shakeTimer - dt);

      this.boss.fireballCooldown -= dt;
      const activeFireballs = this.entities.filter(
        (e) => e.kind === 'boss_fireball' && !e.cleared && e.squishTimer <= 0
      ).length;
      if (this.boss.fireballCooldown <= 0 && activeFireballs < this.config.maxSimultaneousEnemies) {
        this.spawnBossFireball();
        const hpRatio = this.boss.hp / this.boss.maxHp;
        this.boss.fireballCooldown = 3.2 + hpRatio * 2.2;
      }
    } else if (!this.config.isBoss) {
      this.spawnTimer -= dt;
      const liveCount = this.entities.filter(
        (e) => !e.cleared && e.squishTimer <= 0
      ).length;
      const remainingNeeded = this.config.targetDefeats - this.defeats;
      const liveThreats = this.entities.filter(
        (e) => e.kind !== 'qblock' && !e.cleared && e.squishTimer <= 0
      ).length;

      if (
        this.spawnTimer <= 0 &&
        liveCount < this.config.maxSimultaneousEnemies &&
        liveThreats < Math.max(1, remainingNeeded)
      ) {
        this.spawnNextEntity();
        const progressFactor = Math.min(1, this.defeats / Math.max(1, this.config.targetDefeats));
        this.spawnTimer = Math.max(
          1.2,
          this.config.spawnIntervalSec * (1 - progressFactor * 0.2)
        );
      }
    }

    // 5. Update Entities (synchronized world/walk speeds + armed pipe auto-vault!)
    for (let i = this.entities.length - 1; i >= 0; i--) {
      const e = this.entities[i];
      if (e.shakeTimer > 0) e.shakeTimer = Math.max(0, e.shakeTimer - dt);
      if (e.hitFlashTimer > 0) e.hitFlashTimer = Math.max(0, e.hitFlashTimer - dt);

      // Damped spring bounce for bonus relic when Hero bonks it!
      if (e.bounceOffsetY !== 0 || e.bounceVy !== 0) {
        e.bounceVy += 1100 * dt;
        e.bounceOffsetY += e.bounceVy * dt;
        if (e.bounceOffsetY >= 0) {
          e.bounceOffsetY = 0;
          e.bounceVy = 0;
        }
      }

      if (e.squishTimer > 0) {
        // Keep squished enemy anchored to moving ground bricks!
        if (e.kind === 'runner' || e.kind === 'armored') {
          e.x -= currentWorldSpeed * dt;
        }
        e.squishTimer -= dt;
        if (e.squishTimer <= 0 && e.removeAfterSquish) {
          if (this.lockedEntityId === e.id) this.lockedEntityId = null;
          this.entities.splice(i, 1);
        }
        continue;
      }

      // Ground-locked movement for static props (qblock, pipe), forward walking for enemies!
      if (e.kind === 'qblock' || e.kind === 'pipe') {
        e.x -= currentWorldSpeed * dt;
      } else {
        e.x -= e.speed * dt;
      }

      if (e.kind === 'qblock') {
        e.y = e.baseY + e.bounceOffsetY + (e.cleared ? 0 : Math.sin(this.elapsedSec * 3.2 + e.bobPhase) * 3);
      } else if (e.kind === 'boss_fireball') {
        e.y = e.baseY + Math.sin(this.elapsedSec * 7 + e.bobPhase) * 8;
      }

      // Synchronized Pipe Vault & Collision Checks
      if (e.kind === 'qblock') {
        if (e.x + e.width < -40) {
          if (this.lockedEntityId === e.id) this.lockedEntityId = null;
          this.entities.splice(i, 1);
        }
      } else if (e.kind === 'pipe') {
        // ARMED GATE: Launch Hero cleanly OVER the gate at the EXACT takeoff distance!
        if (e.armed && !e.cleared && e.x <= this.heroX + 140) {
          e.cleared = true;
          e.armed = false;
          this.heroDash = null;
          this.heroActionInvuln = 0.9;
          this.triggerHeroJump(-720);
          this.synth.playJump();
          this.synth.playCoin();

          const mult = this.typing.getComboMultiplier();
          const pts = 180 * mult;
          this.score += pts;
          this.coins += 2;
          this.defeats += 1;
          this.spawnCoinBurst(e.x + 48, e.y - 24, 2);
          this.spawnFloatingText(e.x + 28, e.y - 34, `VAULT +${pts}`, '#4ade80');
          this.checkNormalStageClear();
        } else if (!e.cleared && !e.armed && e.x <= this.heroX + 54) {
          // Missed pipe jump -> take damage & auto-hop past so player never gets stuck
          this.damageHero();
          e.cleared = true;
          this.triggerHeroJump(-640);
          if (this.lockedEntityId === e.id) this.lockedEntityId = null;
        }

        if (e.x + e.width < -80) {
          if (this.lockedEntityId === e.id) this.lockedEntityId = null;
          this.entities.splice(i, 1);
        }
      } else {
        // Ground Enemy or Boss Fireball collision
        if (!e.cleared && !e.pendingAttack && e.x <= this.heroX + 52) {
          this.damageHero();
          this.spawnExplosion(e.x + 28, e.y + 28, '#ef4444', 12);
          if (this.lockedEntityId === e.id) this.lockedEntityId = null;
          this.entities.splice(i, 1);
        }
      }
    }

    // 6. Update Homing Projectiles (Fireballs & Gold ?-Block Star-Bolts)
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      if (p.targetEntityId !== null) {
        const target = this.entities.find((ent) => ent.id === p.targetEntityId);
        if (target) {
          p.targetX = target.x + target.width * 0.5;
          p.targetY = target.y + target.height * 0.5;
        }
      }
      const dx = p.targetX - p.x;
      const dy = p.targetY - p.y;
      const dist = Math.hypot(dx, dy);
      const step = p.speed * dt;

      if (Math.random() < 0.72) {
        this.particles.push({
          x: p.x,
          y: p.y,
          vx: -45 + Math.random() * 20,
          vy: (Math.random() - 0.5) * 45,
          life: 0.22,
          maxLife: 0.22,
          color: p.isGoldStar || p.isBossBarrage ? '#fde047' : '#ff7a18',
          size: 6,
          kind: 'spark',
        });
      }

      if (dist <= step + 22) {
        p.onImpact();
        this.projectiles.splice(i, 1);
      } else {
        p.x += (dx / dist) * step;
        p.y += (dy / dist) * step;
      }
    }

    this.updateParticles(dt);
    this.emitHud(false, nowMs);
  }

  private updateParticles(dt: number): void {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.life -= dt;
      if (pt.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      if (pt.kind === 'spark') {
        pt.vy += 420 * dt;
      } else if (pt.kind === 'coin') {
        pt.vy += 650 * dt;
      }
    }
  }

  private collectActiveFirstChars(): Set<string> {
    const set = new Set<string>();
    for (const e of this.entities) {
      if (!e.cleared && !e.armed && !e.pendingAttack && e.squishTimer <= 0 && e.word.length > 0) {
        set.add(e.word[0]);
      }
    }
    if (this.boss && !this.boss.defeated && this.boss.sentence.length > 0) {
      set.add(this.boss.sentence[0]);
      if (this.boss.typedCount < this.boss.sentence.length) {
        set.add(this.boss.sentence[this.boss.typedCount]);
      }
    }
    return set;
  }

  private recordRecentWord(word: string): void {
    this.recentWords.push(word);
    if (this.recentWords.length > 14) {
      this.recentWords.shift();
    }
  }

  private spawnNextEntity(customX?: number, forcedKind?: EntityKind): void {
    const avoid = this.collectActiveFirstChars();
    const recentSet = new Set(this.recentWords);
    const pools = this.getActiveWordPools();

    const roll = Math.random();
    const hasActiveQBlock = this.entities.some((e) => e.kind === 'qblock' && !e.cleared);
    const hasActivePipe = this.entities.some((e) => e.kind === 'pipe' && !e.cleared);

    let kind: EntityKind = forcedKind ?? 'runner';
    if (!forcedKind) {
      if (this.config.qBlockChance > 0 && !hasActiveQBlock && roll < this.config.qBlockChance) {
        kind = 'qblock';
      } else if (
        this.config.pipeChance > 0 &&
        !hasActivePipe &&
        roll < this.config.qBlockChance + this.config.pipeChance
      ) {
        kind = 'pipe';
      } else if (this.config.armoredChance > 0 && Math.random() < this.config.armoredChance) {
        kind = 'armored';
      }
    }

    const pool =
      kind === 'pipe'
        ? pools.pipe
        : kind === 'qblock'
          ? pools.secondary
          : pools.main;

    const word = pickNonCollidingWord(pool, avoid, recentSet);
    this.recordRecentWord(word);

    let secondWord: string | null = null;
    if (kind === 'armored') {
      const avoidSecond = new Set(avoid);
      avoidSecond.add(word[0]);
      secondWord = pickNonCollidingWord(pools.main, avoidSecond, recentSet);
      this.recordRecentWord(secondWord);
    }

    // Ensure minimum horizontal spacing from existing rightmost entity so banners never collide
    let spawnX = customX ?? this.width + 64;
    if (customX === undefined) {
      const rightmost = this.entities.reduce((max, ent) => Math.max(max, ent.x), 0);
      if (rightmost > this.width - 140) {
        spawnX = Math.max(spawnX, rightmost + 220);
      }
    }

    // Ground-locked speed for pipes & ? blocks; walking speed on top of world scroll for enemies!
    const walkBonus = this.config.enemyWalkBonus * (0.9 + Math.random() * 0.2);
    const enemySpeed = this.config.worldScrollSpeed + walkBonus;

    if (kind === 'qblock') {
      const y = this.groundY - 210;
      this.entities.push({
        id: this.nextEntityId++,
        kind: 'qblock',
        x: spawnX,
        y,
        baseY: y,
        bounceOffsetY: 0,
        bounceVy: 0,
        width: 64,
        height: 64,
        speed: this.config.worldScrollSpeed,
        word,
        typedCount: 0,
        secondWord: null,
        armorHitsLeft: 1,
        shakeTimer: 0,
        hitFlashTimer: 0,
        armed: false,
        cleared: false,
        pendingAttack: false,
        squishTimer: 0,
        removeAfterSquish: false,
        bobPhase: Math.random() * Math.PI * 2,
      });
    } else if (kind === 'pipe') {
      const pipeH = 112;
      this.entities.push({
        id: this.nextEntityId++,
        kind: 'pipe',
        x: spawnX,
        y: this.groundY - pipeH,
        baseY: this.groundY - pipeH,
        bounceOffsetY: 0,
        bounceVy: 0,
        width: 104,
        height: pipeH,
        speed: this.config.worldScrollSpeed,
        word,
        typedCount: 0,
        secondWord: null,
        armorHitsLeft: 1,
        shakeTimer: 0,
        hitFlashTimer: 0,
        armed: false,
        cleared: false,
        pendingAttack: false,
        squishTimer: 0,
        removeAfterSquish: false,
        bobPhase: 0,
      });
    } else if (kind === 'armored') {
      this.entities.push({
        id: this.nextEntityId++,
        kind: 'armored',
        x: spawnX,
        y: this.groundY - 72,
        baseY: this.groundY - 72,
        bounceOffsetY: 0,
        bounceVy: 0,
        width: 72,
        height: 72,
        speed: enemySpeed * 0.96,
        word,
        typedCount: 0,
        secondWord,
        armorHitsLeft: 2,
        shakeTimer: 0,
        hitFlashTimer: 0,
        armed: false,
        cleared: false,
        pendingAttack: false,
        squishTimer: 0,
        removeAfterSquish: true,
        bobPhase: 0,
      });
    } else {
      this.entities.push({
        id: this.nextEntityId++,
        kind: 'runner',
        x: spawnX,
        y: this.groundY - 68,
        baseY: this.groundY - 68,
        bounceOffsetY: 0,
        bounceVy: 0,
        width: 68,
        height: 68,
        speed: enemySpeed,
        word,
        typedCount: 0,
        secondWord: null,
        armorHitsLeft: 1,
        shakeTimer: 0,
        hitFlashTimer: 0,
        armed: false,
        cleared: false,
        pendingAttack: false,
        squishTimer: 0,
        removeAfterSquish: true,
        bobPhase: 0,
      });
    }
  }

  private spawnBossFireball(customX?: number): void {
    if (!this.boss) return;
    this.boss.roarTimer = 0.65;
    this.synth.playBossRoar();

    const pools = this.getActiveWordPools();
    const avoid = this.collectActiveFirstChars();
    const word = pickNonCollidingWord(
      pools.bossFireballs,
      avoid,
      new Set(this.recentWords)
    );
    this.recordRecentWord(word);

    const startY = this.groundY - 118 - Math.random() * 52;
    this.entities.push({
      id: this.nextEntityId++,
      kind: 'boss_fireball',
      x: customX ?? this.boss.x - 24,
      y: startY,
      baseY: startY,
      bounceOffsetY: 0,
      bounceVy: 0,
      width: 64,
      height: 64,
      speed: (this.config.worldScrollSpeed + this.config.enemyWalkBonus) * (0.9 + (1 - this.boss.hp / this.boss.maxHp) * 0.22),
      word,
      typedCount: 0,
      secondWord: null,
      armorHitsLeft: 1,
      shakeTimer: 0,
      hitFlashTimer: 0,
      armed: false,
      cleared: false,
      pendingAttack: false,
      squishTimer: 0,
      removeAfterSquish: true,
      bobPhase: Math.random() * Math.PI * 2,
    });
  }

  private handleKeyDown(e: KeyboardEvent): void {
    if (this.finished || this.victoryPending) return;

    if (e.key === 'Escape') {
      e.preventDefault();
      this.callbacks.onPauseRequest();
      return;
    }

    if (this.paused) return;

    if (e.key === 'Tab') {
      e.preventDefault();
      if (this.lockedEntityId !== null || this.lockedBoss) {
        this.lockedEntityId = null;
        this.lockedBoss = false;
        this.synth.playMenuClick();
      }
      return;
    }

    const typedStr = resolveTypedInput(e, this.typingLang);
    if (!typedStr) return;

    e.preventDefault();
    this.synth.unlock();

    // 1. Currently locked onto an entity
    if (this.lockedEntityId !== null) {
      const target = this.entities.find(
        (ent) => ent.id === this.lockedEntityId && !ent.cleared && !ent.armed && !ent.pendingAttack && ent.squishTimer <= 0
      );
      if (!target) {
        this.lockedEntityId = null;
      } else {
        const remaining = target.word.slice(target.typedCount);
        if (remaining.startsWith(typedStr)) {
          for (const ch of typedStr) {
            this.typing.recordCorrect(ch);
          }
          target.typedCount += typedStr.length;
          this.synth.playKeyHit(this.typing.getMetrics().currentStreak);
          if (target.typedCount >= target.word.length) {
            this.completeEntityWord(target);
          }
        } else {
          this.typing.recordMiss(remaining[0] ?? typedStr[0]);
          target.shakeTimer = 0.24;
          this.synth.playWrongKey();
        }
        return;
      }
    }

    // 2. Currently locked onto Boss Sentence
    if (this.lockedBoss && this.boss && !this.boss.defeated) {
      const remaining = this.boss.sentence.slice(this.boss.typedCount);
      if (remaining.startsWith(typedStr)) {
        for (const ch of typedStr) {
          this.typing.recordCorrect(ch);
        }
        this.boss.typedCount += typedStr.length;
        this.synth.playKeyHit(this.typing.getMetrics().currentStreak);
        if (this.boss.typedCount >= this.boss.sentence.length) {
          this.completeBossSentence();
        }
        return;
      }

      // Snap-lock onto close incoming boss fireball if its opening key matches
      const urgentFireball = this.findNearestMatchingEntity(typedStr, true);
      if (urgentFireball && urgentFireball.kind === 'boss_fireball' && urgentFireball.x < this.heroX + 560) {
        this.lockedBoss = false;
        this.lockedEntityId = urgentFireball.id;
        for (const ch of typedStr) this.typing.recordCorrect(ch);
        urgentFireball.typedCount = typedStr.length;
        this.synth.playKeyHit(this.typing.getMetrics().currentStreak);
        if (urgentFireball.typedCount >= urgentFireball.word.length) {
          this.completeEntityWord(urgentFireball);
        }
        return;
      }

      this.typing.recordMiss(remaining[0] ?? typedStr[0]);
      this.boss.shakeTimer = 0.24;
      this.synth.playWrongKey();
      return;
    }

    // 3. Unlocked: target-lock onto the nearest matching entity
    const matchedEntity = this.findNearestMatchingEntity(typedStr, false);
    if (matchedEntity) {
      this.lockedEntityId = matchedEntity.id;
      for (const ch of typedStr) this.typing.recordCorrect(ch);
      matchedEntity.typedCount += typedStr.length;
      this.synth.playKeyHit(this.typing.getMetrics().currentStreak);
      if (matchedEntity.typedCount >= matchedEntity.word.length) {
        this.completeEntityWord(matchedEntity);
      }
      return;
    }

    // 4. Otherwise check Boss Sentence
    if (this.boss && !this.boss.defeated) {
      const remaining = this.boss.sentence.slice(this.boss.typedCount);
      if (remaining.startsWith(typedStr)) {
        this.lockedBoss = true;
        for (const ch of typedStr) this.typing.recordCorrect(ch);
        this.boss.typedCount += typedStr.length;
        this.synth.playKeyHit(this.typing.getMetrics().currentStreak);
        if (this.boss.typedCount >= this.boss.sentence.length) {
          this.completeBossSentence();
        }
        return;
      }
    }

    // 5. Wrong key against nearest active prompt
    const nearestRemaining = this.getSuggestedRemaining();
    if (nearestRemaining) {
      this.typing.recordMiss(nearestRemaining[0]);
    } else {
      this.typing.breakStreak();
    }
    this.synth.playWrongKey();
  }

  private findNearestMatchingEntity(
    typedStr: string,
    fireballsOnly: boolean
  ): ActiveEntity | null {
    const candidates = this.entities.filter((e) => {
      if (e.cleared || e.armed || e.pendingAttack || e.squishTimer > 0) return false;
      if (fireballsOnly && e.kind !== 'boss_fireball') return false;
      if (e.x > this.width - 10) return false;
      return e.word.slice(e.typedCount).startsWith(typedStr);
    });
    if (candidates.length === 0) return null;

    candidates.sort((a, b) => {
      const aDanger = a.kind === 'qblock' ? a.x + 220 : a.x;
      const bDanger = b.kind === 'qblock' ? b.x + 220 : b.x;
      return aDanger - bDanger;
    });
    return candidates[0];
  }

  private completeEntityWord(entity: ActiveEntity): void {
    this.typing.recordWordCompleted();
    const mult = this.typing.getComboMultiplier();
    this.lockedEntityId = null;

    // 1. ? BLOCK: Physically dash-leap & head-bonk when close, or fire golden star-bolt when far!
    if (entity.kind === 'qblock') {
      entity.pendingAttack = true;
      const triggerQBlockBonk = () => {
        if (entity.cleared) return;
        entity.cleared = true;
        entity.pendingAttack = false;
        entity.hitFlashTimer = 0.25;
        entity.bounceOffsetY = -22;
        entity.bounceVy = -90;
        this.synth.playCoin();

        const pts = 200 * mult;
        this.score += pts;
        this.coins += 3;
        this.spawnCoinBurst(entity.x + 32, entity.y - 6, 3);
        this.spawnFloatingText(entity.x + 32, entity.y - 26, `+${pts} BONUS!`, '#fbd000');
      };

      const dist = entity.x - this.heroX;
      if (dist >= -40 && dist <= 560 && !this.heroDash) {
        // Hero physically dashes & leaps straight under the bonus relic to HEAD-BONK it!
        this.synth.playJump();
        this.heroActionInvuln = 0.8;
        this.heroDash = {
          kind: 'bonk',
          targetEntityId: entity.id,
          startX: this.heroX,
          startY: this.heroY,
          elapsed: 0,
          duration: Math.max(0.22, Math.min(0.36, dist / 1400 + 0.16)),
          arcHeight: 42,
          onImpact: triggerQBlockBonk,
        };
      } else {
        // Far ? block: fire a fast golden star-bolt that visibly hits & bounces the ? block on contact
        this.heroFireAnimTimer = 0.22;
        this.synth.playFireball();
        this.projectiles.push({
          x: this.heroX + 54,
          y: this.heroY + 24,
          targetEntityId: entity.id,
          targetX: entity.x + 32,
          targetY: entity.y + 32,
          speed: 1120,
          isBossBarrage: false,
          isGoldStar: true,
          onImpact: triggerQBlockBonk,
        });
      }
      return;
    }

    // 2. HURDLE GATE VAULT: Arm the gate so Hero vaults directly OVER it at the exact takeoff point!
    if (entity.kind === 'pipe') {
      entity.armed = true;
      this.synth.playMenuClick();
      this.spawnFloatingText(entity.x + 52, entity.y - 24, 'JUMP ARMED!', '#4ade80');
      // If pipe is ALREADY at takeoff distance, update() will vault it on the very next frame!
      return;
    }

    // 3. ARMORED GUARDIAN (1st of 2 words) -> Physical Stomp if close, Energy Bolt if far!
    if (entity.kind === 'armored' && entity.armorHitsLeft > 1 && entity.secondWord) {
      entity.pendingAttack = true;
      const crackArmor = () => {
        entity.pendingAttack = false;
        entity.armorHitsLeft = 1;
        entity.word = entity.secondWord ?? entity.word;
        entity.secondWord = null;
        entity.typedCount = 0;
        entity.hitFlashTimer = 0.28;
        entity.x = Math.min(this.width - 110, entity.x + 105);
        this.synth.playArmorCrack();
        this.spawnExplosion(entity.x + 34, entity.y + 34, '#72ef68', 14);
        const pts = 100 * mult;
        this.score += pts;
        this.spawnFloatingText(entity.x + 34, entity.y - 22, `ARMOR CRACKED! +${pts}`, '#72ef68');
      };

      const dist = entity.x - this.heroX;
      if (dist <= 380 && !this.heroDash) {
        this.synth.playJump();
        this.heroActionInvuln = 0.8;
        this.heroDash = {
          kind: 'stomp',
          targetEntityId: entity.id,
          startX: this.heroX,
          startY: this.heroY,
          elapsed: 0,
          duration: Math.max(0.2, Math.min(0.32, dist / 1200 + 0.14)),
          arcHeight: 115,
          onImpact: crackArmor,
        };
      } else {
        this.heroFireAnimTimer = 0.24;
        this.synth.playFireball();
        this.projectiles.push({
          x: this.heroX + 54,
          y: this.heroY + 26,
          targetEntityId: entity.id,
          targetX: entity.x + 36,
          targetY: entity.y + 36,
          speed: 1080,
          isBossBarrage: false,
          isGoldStar: false,
          onImpact: crackArmor,
        });
      }
      return;
    }

    // 4. RUNNER / ARMORED FINAL HIT / BOSS FIREBALL
    entity.pendingAttack = true;
    const finishEnemy = () => {
      entity.cleared = true;
      entity.pendingAttack = false;
      if (entity.kind === 'boss_fireball') {
        this.synth.playStomp();
        this.spawnExplosion(entity.x + 30, entity.y + 30, '#ff7a18', 16);
        entity.squishTimer = 0.01;
        const pts = 120 * mult;
        this.score += pts;
        this.coins += 1;
        this.spawnFloatingText(entity.x + 30, entity.y - 16, `INTERCEPT +${pts}`, '#38bdf8');
      } else {
        this.synth.playStomp();
        this.synth.playCoin();
        this.spawnExplosion(entity.x + 34, entity.y + 34, '#fbd000', 16);
        this.spawnCoinBurst(entity.x + 34, entity.y + 10, 1);
        entity.squishTimer = 0.34;
        const basePts = entity.kind === 'armored' ? 220 : 120;
        const pts = basePts * mult;
        this.score += pts;
        this.coins += entity.kind === 'armored' ? 2 : 1;
        this.defeats += 1;
        this.spawnFloatingText(entity.x + 34, entity.y - 18, `+${pts}`, '#fbd000');
        this.checkNormalStageClear();
      }
    };

    const dist = entity.x - this.heroX;
    if (entity.kind !== 'boss_fireball' && dist <= 380 && !this.heroDash) {
      // Synced Hero jump-stomp right onto the enemy!
      this.synth.playJump();
      this.heroActionInvuln = 0.85;
      this.heroDash = {
        kind: 'stomp',
        targetEntityId: entity.id,
        startX: this.heroX,
        startY: this.heroY,
        elapsed: 0,
        duration: Math.max(0.2, Math.min(0.32, dist / 1200 + 0.14)),
        arcHeight: 118,
        onImpact: finishEnemy,
      };
    } else {
      // Fireball projectile hits & squishes enemy ON EXACT IMPACT
      this.heroFireAnimTimer = 0.24;
      this.synth.playFireball();
      this.projectiles.push({
        x: this.heroX + 54,
        y: this.heroY + 26,
        targetEntityId: entity.id,
        targetX: entity.x + 34,
        targetY: entity.y + 34,
        speed: 1140,
        isBossBarrage: false,
        isGoldStar: false,
        onImpact: finishEnemy,
      });
    }
  }

  private completeBossSentence(): void {
    if (!this.boss || this.boss.defeated) return;
    this.typing.recordWordCompleted();
    this.lockedBoss = false;
    this.heroFireAnimTimer = 0.36;
    this.triggerHeroJump(-480);
    this.synth.playFireball();

    const mult = this.typing.getComboMultiplier();
    const bossRef = this.boss;

    for (let k = 0; k < 3; k++) {
      this.projectiles.push({
        x: this.heroX + 54 - k * 30,
        y: this.heroY + 22 + (k - 1) * 16,
        targetEntityId: null,
        targetX: bossRef.x + 85,
        targetY: bossRef.y + 92 + (k - 1) * 18,
        speed: 980 + k * 80,
        isBossBarrage: true,
        isGoldStar: false,
        onImpact: () => {
          this.spawnExplosion(bossRef.x + 80, bossRef.y + 90, '#ff7a18', 20);
          if (k === 2) {
            bossRef.hp = Math.max(0, bossRef.hp - 1);
            bossRef.hurtTimer = 0.55;
            this.screenShakeTimer = 0.34;
            this.defeats = bossRef.maxHp - bossRef.hp;
            this.synth.playStomp();
            this.synth.playCoin();

            const pts = 500 * mult;
            this.score += pts;
            this.coins += 5;
            this.spawnCoinBurst(bossRef.x + 75, bossRef.y + 24, 4);
            this.spawnFloatingText(bossRef.x + 70, bossRef.y - 20, `BOSS HIT! +${pts}`, '#fbd000');

            if (bossRef.hp <= 0) {
              bossRef.defeated = true;
              this.entities = [];
              this.spawnExplosion(bossRef.x + 90, bossRef.y + 90, '#fbd000', 42);
              this.spawnExplosion(bossRef.x + 90, bossRef.y + 90, '#ef4444', 34);
              this.beginVictorySequence();
            } else {
              bossRef.sentenceIndex = (bossRef.sentenceIndex + 1) % bossRef.sentenceDeck.length;
              bossRef.sentence = bossRef.sentenceDeck[bossRef.sentenceIndex];
              bossRef.typedCount = 0;
            }
          }
        },
      });
    }
  }

  private checkNormalStageClear(): void {
    if (!this.config.isBoss && !this.victoryPending && this.defeats >= this.config.targetDefeats) {
      this.beginVictorySequence();
    }
  }

  private beginVictorySequence(): void {
    this.victoryPending = true;
    this.victoryDelayTimer = 1.6;
    this.lockedEntityId = null;
    this.lockedBoss = false;
    this.heroDash = null;
    this.synth.stopMusic();
    this.synth.playStageClear();
    this.triggerHeroJump(-580);
    this.spawnFloatingText(this.heroX + 36, this.heroY - 38, 'STAGE CLEAR!', '#4ade80');
  }

  private damageHero(): void {
    if (this.heroInvulnTimer > 0 || this.heroActionInvuln > 0 || this.victoryPending || this.finished) return;
    this.hp = Math.max(0, this.hp - 1);
    this.heroHurtTimer = 0.45;
    this.heroInvulnTimer = 1.15;
    this.screenShakeTimer = 0.28;
    this.typing.breakStreak();
    this.synth.playHurt();
    this.spawnFloatingText(this.heroX + 32, this.heroY - 26, 'OUCH! -1 HP', '#ff4d6d');

    if (this.hp <= 0) {
      this.finishStage(false);
    }
  }

  private triggerHeroJump(velocityY: number): void {
    this.heroVy = velocityY;
    this.heroOnGround = false;
  }

  private finishStage(cleared: boolean): void {
    if (this.finished) return;
    this.finished = true;
    this.synth.stopMusic();
    if (!cleared) {
      this.synth.playGameOver();
    }

    const metrics = this.typing.getMetrics();
    let stars = 0;
    if (cleared) {
      stars = 1;
      if (this.hp >= 2 && metrics.accuracy >= 88) stars = 2;
      if (this.hp === this.maxHp && metrics.accuracy >= 94) stars = 3;
    }

    this.emitHud(true);
    this.callbacks.onComplete({
      stageId: this.config.id,
      cleared,
      score: this.score,
      coins: this.coins,
      defeats: this.defeats,
      stars,
      netWpm: metrics.netWpm,
      rawWpm: metrics.rawWpm,
      accuracy: metrics.accuracy,
      consistency: metrics.consistency,
      maxStreak: metrics.maxStreak,
      weakKeys: this.typing.getTopMissedKeys(3),
      keyStats: this.typing.exportKeyStats(),
    });
  }

  private spawnExplosion(x: number, y: number, color: string, count: number): void {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const spd = 80 + Math.random() * 220;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd - 60,
        life: 0.38 + Math.random() * 0.28,
        maxLife: 0.66,
        color,
        size: 6 + Math.floor(Math.random() * 4),
        kind: 'spark',
      });
    }
  }

  private spawnCoinBurst(x: number, y: number, count: number): void {
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x: x + (i - (count - 1) / 2) * 20,
        y,
        vx: (i - (count - 1) / 2) * 70,
        vy: -280 - Math.random() * 90,
        life: 0.68,
        maxLife: 0.68,
        color: '#fbd000',
        size: 28,
        kind: 'coin',
      });
    }
  }

  private spawnFloatingText(x: number, y: number, text: string, color: string): void {
    this.particles.push({
      x,
      y,
      vx: 0,
      vy: -56,
      life: 0.95,
      maxLife: 0.95,
      color,
      size: 20,
      kind: 'text',
      text,
    });
  }

  private getSuggestedRemaining(): string | null {
    if (this.lockedEntityId !== null) {
      const target = this.entities.find(
        (e) => e.id === this.lockedEntityId && !e.cleared && !e.armed && !e.pendingAttack && e.squishTimer <= 0
      );
      if (target && target.typedCount < target.word.length) {
        return target.word.slice(target.typedCount);
      }
    }
    if (this.lockedBoss && this.boss && !this.boss.defeated) {
      const rem = this.boss.sentence.slice(this.boss.typedCount);
      return rem.length > 0 ? rem : null;
    }

    const active = this.entities
      .filter((e) => !e.cleared && !e.armed && !e.pendingAttack && e.squishTimer <= 0 && e.x < this.width - 10 && e.typedCount < e.word.length)
      .sort((a, b) => a.x - b.x);
    if (active.length > 0) {
      return active[0].word.slice(active[0].typedCount);
    }
    if (this.boss && !this.boss.defeated && this.boss.typedCount < this.boss.sentence.length) {
      return this.boss.sentence.slice(this.boss.typedCount);
    }
    return null;
  }

  private emitHud(force: boolean, nowMs: number = performance.now()): void {
    if (!force && nowMs - this.lastHudEmitMs < 110) return;
    this.lastHudEmitMs = nowMs;
    const m = this.typing.getMetrics(nowMs);
    this.callbacks.onHudUpdate({
      stageId: this.config.id,
      stageTitle: this.uiLang === 'km' ? this.config.titleKm : this.config.title,
      hp: this.hp,
      maxHp: this.maxHp,
      score: this.score,
      coins: this.coins,
      defeats: this.defeats,
      targetDefeats: this.config.targetDefeats,
      isBoss: this.config.isBoss,
      bossHp: this.boss?.hp ?? 0,
      bossMaxHp: this.boss?.maxHp ?? 0,
      wpm: m.netWpm,
      accuracy: m.accuracy,
      streak: m.currentStreak,
      comboMultiplier: m.comboMultiplier,
      fingerGuide: this.fingerGuideEnabled,
    });
  }

  // ---------------- RENDERING ----------------

  private render(): void {
    const ctx = this.ctx;
    ctx.save();

    if (this.screenShakeTimer > 0) {
      const mag = 7 * (this.screenShakeTimer / 0.3);
      ctx.translate((Math.random() - 0.5) * mag * 2, (Math.random() - 0.5) * mag * 2);
    }

    // 1. High-Performance Offscreen-Cached Original Playground Backdrop
    this.sprites.drawPlaygroundBackground(
      ctx,
      this.width,
      this.height,
      this.scrollX,
      this.playgroundId,
      this.elapsedSec,
      this.groundY
    );

    // 2. Active Entities
    for (const e of this.entities) {
      this.drawEntity(ctx, e);
    }

    // 4. Draw Boss & Boss UI
    if (this.boss && !this.boss.defeated) {
      this.drawBoss(ctx, this.boss);
    }

    // 5. Draw Original Hero Skin
    this.drawHero(ctx);

    // 6. Draw Player Projectiles (Energy Bolts & Gold Star-Bolts)
    const fbFrame: CommonSpriteName = Math.floor(this.elapsedSec * 16) % 2 === 0 ? 'fireball_p1' : 'fireball_p2';
    for (const p of this.projectiles) {
      const spr: CommonSpriteName = p.isGoldStar ? 'star_16' : fbFrame;
      this.sprites.drawSprite(ctx, spr, p.x - 24, p.y - 24, p.isBossBarrage ? 3.8 : 3.1);
    }

    // 7. Particles & Popups
    this.drawParticles(ctx);

    // 8. Word Banners (only once entity has entered viewport)
    for (const e of this.entities) {
      if (!e.cleared && e.squishTimer <= 0 && e.x < this.width - 14) {
        this.drawEntityWordBanner(ctx, e);
      }
    }

    // 9. Bilingual On-Screen Finger Guide (English QWERTY or Khmer NiDA Dual-Legend)
    if (this.fingerGuideEnabled) {
      this.drawFingerGuideOverlay(ctx);
    }

    ctx.restore();
  }

  private measureCachedText(text: string, font: string): number {
    const key = `${font}|${text}`;
    const hit = this.textWidthCache.get(key);
    if (hit !== undefined) return hit;
    this.ctx.font = font;
    const w = this.ctx.measureText(text).width;
    if (this.textWidthCache.size > 400) {
      this.textWidthCache.clear();
    }
    this.textWidthCache.set(key, w);
    return w;
  }

  private drawHero(ctx: CanvasRenderingContext2D): void {
    if (this.heroInvulnTimer > 0 && Math.floor(this.elapsedSec * 20) % 2 === 0) {
      return;
    }

    let pose: HeroPose = 'idle';
    let bobY = 0;
    if (this.victoryPending) {
      pose = 'jump';
      bobY = -Math.abs(Math.sin(this.elapsedSec * 10)) * 12;
    } else if (!this.heroOnGround || this.heroDash) {
      pose = 'jump';
    } else if (this.heroFireAnimTimer > 0) {
      pose = 'attack';
    } else if (!this.config.isBoss) {
      const step = Math.floor(this.runFrameAccum) % 2;
      pose = step === 0 ? 'run' : 'idle';
      bobY = step === 0 ? -3 : 0;
    } else {
      pose = 'idle';
      bobY = Math.sin(this.elapsedSec * 5) * 2;
    }

    const heroScale = 4.5;
    const bottomRow = this.sprites.getHeroBottomRow(this.skinId, pose);
    // Align hero feet cleanly flush with groundY when grounded!
    const groundAlignOffset = (16 - bottomRow) * heroScale;

    ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
    const shadowScale = Math.max(0.35, 1 - (this.groundY - 72 - this.heroY) / 260);
    ctx.fillRect(
      Math.round(this.heroX + 12 + (1 - shadowScale) * 24),
      this.groundY - 5,
      Math.round(48 * shadowScale),
      8
    );

    this.sprites.drawHeroSkin(ctx, this.skinId, pose, this.heroX, this.heroY + groundAlignOffset, heroScale, {
      hurtFlash: this.heroHurtTimer > 0,
      victoryBounce: bobY,
    });
  }

  private drawEntity(ctx: CanvasRenderingContext2D, e: ActiveEntity): void {
    const shakeX = e.shakeTimer > 0 ? Math.sin(this.elapsedSec * 65) * 6 : 0;
    const drawX = e.x + shakeX;

    if (e.kind === 'pipe') {
      this.sprites.drawHurdleGate(ctx, this.playgroundMeta.gateType, drawX + 18, this.groundY, 68, e.height);
      if (e.armed && !e.cleared) {
        const bob = Math.sin(this.elapsedSec * 12) * 5;
        ctx.font = 'bold 16px Consolas, monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#4ade80';
        ctx.fillText('▲ VAULT ARMED ▲', drawX + e.width / 2, e.y - 16 + bob);
      }
      return;
    }

    if (e.kind === 'qblock') {
      const spr: CommonSpriteName = e.cleared ? 'chest_empty' : this.playgroundMeta.chest;
      this.sprites.drawSprite(ctx, spr, drawX, e.y, 4);
      return;
    }

    if (e.kind === 'boss_fireball') {
      const spr: CommonSpriteName = Math.floor(this.elapsedSec * 14) % 2 === 0 ? 'fireball_b1' : 'fireball_b2';
      this.sprites.drawSprite(ctx, spr, drawX, e.y, 4);
      return;
    }

    ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
    ctx.fillRect(Math.round(drawX + 10), this.groundY - 5, 50, 8);

    const squishY = e.squishTimer > 0 ? 0.35 : 1;
    const walkBob = e.squishTimer > 0 ? 0 : Math.abs(Math.sin(this.elapsedSec * 7 + e.bobPhase)) * -5;

    if (e.kind === 'runner') {
      const spr = this.playgroundMeta.enemy1;
      const scale = 4.25;
      const bottomPad = (16 - this.sprites.getSpriteBottomRow(spr)) * scale;
      this.sprites.drawSprite(ctx, spr, drawX, e.y + bottomPad + walkBob, scale, false, squishY);
    } else if (e.kind === 'armored') {
      const spr = this.playgroundMeta.enemy2;
      const scale = 4.5;
      const bottomPad = (16 - this.sprites.getSpriteBottomRow(spr)) * scale;
      // Cracked armor state gets subtle faster shake/glow
      const crackedShift = e.armorHitsLeft === 1 && e.squishTimer <= 0 ? Math.sin(this.elapsedSec * 22) * 2 : 0;
      this.sprites.drawSprite(ctx, spr, drawX + crackedShift, e.y + bottomPad + walkBob, scale, false, squishY);
    }
  }

  /**
   * Renders English words char-by-char OR Khmer words cluster-by-cluster (Akshara)
   * so OpenType shaping (Coeng subscripts & wrapping vowels) NEVER breaks!
   */
  private drawShapedTypedString(
    ctx: CanvasRenderingContext2D,
    word: string,
    typedCount: number,
    isLocked: boolean,
    startX: number,
    centerY: number,
    boxTop: number,
    boxH: number,
    fontSize: number
  ): void {
    const isKm = containsKhmer(word);
    ctx.font = `bold ${fontSize}px ${isKm ? KHMER_CANVAS_FONT : LATIN_CANVAS_FONT}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';

    if (isKm) {
      const clusters = segmentKhmerClusters(word);
      let cx = startX;
      for (const cl of clusters) {
        const w = ctx.measureText(cl.text).width;
        const fullyTyped = cl.end <= typedCount;
        const partiallyTyped = cl.start < typedCount && cl.end > typedCount;
        const isCurrent = cl.start === typedCount || partiallyTyped;

        if (isCurrent && isLocked) {
          ctx.fillStyle = 'rgba(251, 208, 0, 0.28)';
          ctx.fillRect(cx - 2, boxTop + 5, w + 4, boxH - 10);
        }

        ctx.fillStyle = fullyTyped
          ? '#fbd000'
          : partiallyTyped
            ? '#38bdf8'
            : isCurrent && isLocked
              ? '#ffffff'
              : '#f8fafc';
        ctx.fillText(cl.text, cx, centerY);

        // Micro progress underline under partially typed Khmer Akshara cluster (e.g. after typing base + coeng)
        if (partiallyTyped) {
          const frac = (typedCount - cl.start) / Math.max(1, cl.end - cl.start);
          ctx.fillStyle = '#fbd000';
          ctx.fillRect(cx, boxTop + boxH - 7, Math.max(4, w * frac), 3);
        }
        cx += w;
      }
    } else {
      let cx = startX;
      for (let i = 0; i < word.length; i++) {
        const ch = word[i];
        const cw = ctx.measureText(ch).width;
        if (i < typedCount) {
          ctx.fillStyle = '#fbd000';
        } else if (i === typedCount && isLocked) {
          ctx.fillStyle = 'rgba(251, 208, 0, 0.28)';
          ctx.fillRect(cx - 1, boxTop + 5, cw + 2, boxH - 10);
          ctx.fillStyle = '#ffffff';
        } else {
          ctx.fillStyle = isLocked ? '#e2e8f0' : '#f8fafc';
        }
        ctx.fillText(ch, cx, centerY);
        cx += cw;
      }
    }
    ctx.textBaseline = 'alphabetic';
  }

  private drawEntityWordBanner(ctx: CanvasRenderingContext2D, e: ActiveEntity): void {
    if (e.armed || e.pendingAttack) return;

    const isLocked = this.lockedEntityId === e.id;
    const shakeX = e.shakeTimer > 0 ? Math.sin(this.elapsedSec * 65) * 6 : 0;
    const isKm = containsKhmer(e.word);
    const fontSize = isKm ? 26 : 25;

    const bannerFont = `bold ${fontSize}px ${isKm ? KHMER_CANVAS_FONT : LATIN_CANVAS_FONT}`;
    const textWidth = this.measureCachedText(e.word, bannerFont);
    const padX = 18;
    const boxW = Math.max(76, Math.ceil(textWidth + padX * 2));
    const boxH = isKm ? 50 : 44;

    const cx = Math.max(boxW / 2 + 12, Math.min(this.width - boxW / 2 - 12, e.x + e.width / 2 + shakeX));
    const bx = Math.round(cx - boxW / 2);
    const by = Math.max(24, Math.round(e.y - boxH - (e.kind === 'armored' ? 28 : 16)));

    if (isLocked) {
      const pulse = Math.sin(this.elapsedSec * 12) * 4;
      ctx.strokeStyle = '#fbd000';
      ctx.lineWidth = 4;
      ctx.strokeRect(
        Math.round(e.x - 8 - pulse),
        Math.round(e.y - 8 - pulse),
        Math.round(e.width + 16 + pulse * 2),
        Math.round(e.height + 16 + pulse * 2)
      );
    }

    ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
    ctx.fillRect(bx + 4, by + 4, boxW, boxH);

    ctx.fillStyle = e.shakeTimer > 0
      ? 'rgba(185, 28, 28, 0.96)'
      : isLocked
        ? 'rgba(20, 14, 34, 0.96)'
        : 'rgba(15, 23, 42, 0.92)';
    ctx.fillRect(bx, by, boxW, boxH);

    ctx.strokeStyle = e.shakeTimer > 0
      ? '#ff4d6d'
      : isLocked
        ? '#fbd000'
        : e.kind === 'qblock'
          ? '#fbbf24'
          : e.kind === 'pipe'
            ? '#4ade80'
            : e.kind === 'boss_fireball'
              ? '#f43f5e'
              : '#cbd5e1';
    ctx.lineWidth = isLocked ? 4 : 3;
    ctx.strokeRect(bx, by, boxW, boxH);

    // Role badge
    ctx.font = `bold 13px ${this.uiLang === 'km' ? KHMER_CANVAS_FONT : LATIN_CANVAS_FONT}`;
    ctx.textAlign = 'center';
    if (e.kind === 'armored') {
      const badge = e.armorHitsLeft === 2 ? 'ARMOR 2/2' : 'CRACKED 1/2';
      ctx.fillStyle = e.armorHitsLeft === 2 ? '#72ef68' : '#fbd000';
      ctx.fillText(badge, cx, by - 7);
    } else if (e.kind === 'pipe') {
      ctx.fillStyle = '#4ade80';
      ctx.fillText(this.uiLang === 'km' ? 'លោតរំលង' : 'VAULT GATE', cx, by - 7);
    } else if (e.kind === 'qblock') {
      ctx.fillStyle = '#fde047';
      ctx.fillText(this.uiLang === 'km' ? 'ប្លុកមាស' : 'BONUS RELIC', cx, by - 7);
    }

    this.drawShapedTypedString(
      ctx,
      e.word,
      e.typedCount,
      isLocked,
      bx + padX,
      by + boxH / 2 + 1,
      by,
      boxH,
      fontSize
    );
  }

  private drawBoss(ctx: CanvasRenderingContext2D, boss: BossState): void {
    const hoverY = Math.sin(this.elapsedSec * 3.2) * 5;
    const shakeX = boss.hurtTimer > 0 ? Math.sin(this.elapsedSec * 65) * 9 : 0;

    let spr: CommonSpriteName = Math.floor(this.elapsedSec * 3) % 2 === 0 ? 'boss_idle1' : 'boss_idle2';
    if (boss.hurtTimer > 0) spr = 'boss_hurt';
    else if (boss.roarTimer > 0) spr = 'boss_roar';

    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.fillRect(Math.round(boss.x + 22), this.groundY - 6, 158, 10);

    this.sprites.drawSprite(ctx, spr, boss.x + shakeX, boss.y + hoverY, 6.2);

    // Boss HP Bar
    const barW = 380;
    const barH = 26;
    const barX = this.width - barW - 28;
    const barY = 26;

    ctx.fillStyle = 'rgba(15, 10, 22, 0.92)';
    ctx.fillRect(barX - 10, barY - 26, barW + 20, barH + 36);
    ctx.strokeStyle = this.config.world === 4 ? '#fbd000' : '#ef4444';
    ctx.lineWidth = 3;
    ctx.strokeRect(barX - 10, barY - 26, barW + 20, barH + 36);

    const bossTitle =
      this.config.world === 4
        ? this.uiLang === 'km'
          ? 'នាគរាជអង្គរ'
          : 'GUARDIAN OF ANGKOR'
        : this.uiLang === 'km'
          ? 'មេនាគភ្លើងបុរាណ'
          : 'OBSIDIAN NAGA KING';

    ctx.font = `bold 15px ${this.uiLang === 'km' ? KHMER_CANVAS_FONT : LATIN_CANVAS_FONT}`;
    ctx.fillStyle = '#fca5a5';
    ctx.textAlign = 'left';
    ctx.fillText(bossTitle, barX, barY - 7);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#fbd000';
    ctx.fillText(`HP ${boss.hp}/${boss.maxHp}`, barX + barW, barY - 7);

    ctx.fillStyle = '#27121b';
    ctx.fillRect(barX, barY, barW, barH);
    const fillW = Math.round((boss.hp / Math.max(1, boss.maxHp)) * barW);
    const hpGrad = ctx.createLinearGradient(barX, 0, barX + barW, 0);
    hpGrad.addColorStop(0, '#dc2626');
    hpGrad.addColorStop(1, '#f97316');
    ctx.fillStyle = hpGrad;
    ctx.fillRect(barX, barY, fillW, barH);

    ctx.strokeStyle = '#140c1c';
    ctx.lineWidth = 3;
    for (let s = 1; s < boss.maxHp; s++) {
      const sx = barX + (barW * s) / boss.maxHp;
      ctx.beginPath();
      ctx.moveTo(sx, barY);
      ctx.lineTo(sx, barY + barH);
      ctx.stroke();
    }

    // Boss Sentence Banner
    const bannerShake = boss.shakeTimer > 0 ? Math.sin(this.elapsedSec * 70) * 6 : 0;
    const isKm = containsKhmer(boss.sentence);
    const fontSize = isKm ? 24 : 23;
    ctx.font = `bold ${fontSize}px ${isKm ? KHMER_CANVAS_FONT : LATIN_CANVAS_FONT}`;
    const sentence = boss.sentence;
    const textW = ctx.measureText(sentence).width;
    const boxW = Math.min(this.width - 56, Math.max(560, textW + 48));
    const boxH = 84;
    const bx = Math.round((this.width - boxW) / 2 + bannerShake);
    const by = 78;

    ctx.fillStyle = boss.shakeTimer > 0
      ? 'rgba(153, 27, 27, 0.95)'
      : this.lockedBoss
        ? 'rgba(24, 14, 36, 0.96)'
        : 'rgba(18, 12, 26, 0.93)';
    ctx.fillRect(bx, by, boxW, boxH);
    ctx.strokeStyle = this.lockedBoss ? '#fbd000' : '#f97316';
    ctx.lineWidth = this.lockedBoss ? 4 : 3;
    ctx.strokeRect(bx, by, boxW, boxH);

    ctx.font = `bold 13px ${this.uiLang === 'km' ? KHMER_CANVAS_FONT : LATIN_CANVAS_FONT}`;
    ctx.textAlign = 'left';
    ctx.fillStyle = this.lockedBoss ? '#fbd000' : '#fdba74';
    const bossPrompt = this.uiLang === 'km'
      ? this.lockedBoss
        ? 'ចាក់សោមេនាគ — វាយប្រយោគនេះដើម្បីបាញ់ភ្លើងវាយប្រហារ! [TAB: ប្តូរគោលដៅ]'
        : 'វាយប្រយោគខាងក្រោមដើម្បីកម្ទេចខែលមេនាគ!'
      : this.lockedBoss
        ? 'LOCKED ON BOSS — TYPE FULL SENTENCE TO STRIKE!  [TAB: SWITCH TARGET]'
        : 'BOSS SHIELD SENTENCE — TYPE TO LAUNCH FIREBALL BARRAGE!';
    ctx.fillText(bossPrompt, bx + 16, by + 22);

    ctx.font = `bold ${fontSize}px ${isKm ? KHMER_CANVAS_FONT : LATIN_CANVAS_FONT}`;
    ctx.save();
    ctx.beginPath();
    ctx.rect(bx + 14, by + 28, boxW - 28, 48);
    ctx.clip();

    const typedPrefixW = ctx.measureText(sentence.slice(0, boss.typedCount)).width;
    const innerW = boxW - 32;
    const scrollShift = textW > innerW ? Math.max(0, typedPrefixW - innerW * 0.45) : 0;

    this.drawShapedTypedString(
      ctx,
      sentence,
      boss.typedCount,
      this.lockedBoss,
      bx + 16 - scrollShift,
      by + 54,
      by + 28,
      46,
      fontSize
    );
    ctx.restore();
  }

  private drawParticles(ctx: CanvasRenderingContext2D): void {
    const coinFrames: CommonSpriteName[] = ['coin_1', 'coin_2', 'coin_3', 'coin_4'];
    const coinSprite = coinFrames[Math.floor(this.elapsedSec * 12) % coinFrames.length];

    for (const pt of this.particles) {
      const alpha = Math.max(0, Math.min(1, pt.life / pt.maxLife));
      ctx.save();
      ctx.globalAlpha = alpha;
      if (pt.kind === 'spark') {
        ctx.fillStyle = pt.color;
        ctx.fillRect(Math.round(pt.x), Math.round(pt.y), pt.size, pt.size);
      } else if (pt.kind === 'coin') {
        this.sprites.drawSprite(ctx, coinSprite, pt.x - 16, pt.y - 16, 2.5);
      } else if (pt.kind === 'text' && pt.text) {
        ctx.font = 'bold 21px Consolas, "Courier New", monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#0f172a';
        ctx.fillText(pt.text, Math.round(pt.x) + 2, Math.round(pt.y) + 2);
        ctx.fillStyle = pt.color;
        ctx.fillText(pt.text, Math.round(pt.x), Math.round(pt.y));
      }
      ctx.restore();
    }
  }

  private drawFingerGuideOverlay(ctx: CanvasRenderingContext2D): void {
    const panelH = 196;
    const panelY = this.height - panelH;

    ctx.fillStyle = 'rgba(11, 15, 28, 0.96)';
    ctx.fillRect(0, panelY, this.width, panelH);
    ctx.fillStyle = '#475569';
    ctx.fillRect(0, panelY, this.width, 3);

    const remaining = this.getSuggestedRemaining();
    const isKmMode = this.typingLang === 'km';

    let activeLatin = '';
    let needsShift = false;
    let hintText = '';
    let hintColor = '#fbd000';

    if (remaining) {
      if (isKmMode) {
        const kmHint = findKhmerNextKeyHint(remaining);
        if (kmHint) {
          activeLatin = kmHint.physicalLatin;
          needsShift = kmHint.needsShift;
          const fingerInfo = FINGERS[kmHint.finger];
          hintColor = fingerInfo?.color ?? '#fbd000';
          const fingerName = this.uiLang === 'km' ? fingerInfo.labelKm : fingerInfo.labelEn;
          const keyCap = kmHint.physicalLatin === ' ' ? 'SPACE' : kmHint.physicalLatin.toUpperCase();
          hintText =
            this.uiLang === 'km'
              ? `គន្លឹះបន្ទាប់៖ [${keyCap}] ${kmHint.displayLabel}${needsShift ? ' + SHIFT' : ''}  →  ${fingerName}`
              : `NEXT KEY: [${keyCap}] ${kmHint.displayLabel}${needsShift ? ' + SHIFT' : ''}  ->  ${fingerName}`;
        }
      } else {
        const nextChar = remaining[0];
        needsShift = (nextChar >= 'A' && nextChar <= 'Z') || nextChar in SHIFT_BASE_KEY;
        activeLatin = SHIFT_BASE_KEY[nextChar] ?? nextChar.toLowerCase();
        const fId = KEY_TO_FINGER[nextChar.toLowerCase()] ?? KEY_TO_FINGER[nextChar];
        const fingerInfo = fId ? FINGERS[fId] : null;
        hintColor = fingerInfo?.color ?? '#fbd000';
        const fingerName = fingerInfo ? (this.uiLang === 'km' ? fingerInfo.labelKm : fingerInfo.labelEn) : '';
        const disp = nextChar === ' ' ? 'SPACE' : nextChar;
        hintText = `NEXT KEY: [${disp}]${needsShift ? ' + SHIFT' : ''}${fingerName ? `  ->  ${fingerName}` : ''}`;
      }
    }

    // Header hint row
    ctx.font = `bold 14px ${this.uiLang === 'km' || isKmMode ? KHMER_CANVAS_FONT : LATIN_CANVAS_FONT}`;
    ctx.textAlign = 'left';
    ctx.fillStyle = '#cbd5e1';
    const headerLeft = isKmMode
      ? this.uiLang === 'km'
        ? 'ជំនួយម្រាមដៃ NiDA (ជួរកណ្តាល៖ ា ស ដ ថ  |  ្[J] ក ល ើ) · វាយផ្ទាល់បានទាំង ENG/KHM'
        : 'KHMER NiDA GUIDE (HOME ROW: ា ស ដ ថ | ្[J] ក ល ើ) · AUTO-NiDA ACTIVE'
      : 'FINGER GUIDE (HOME ROW: A S D F  |  J K L ;)';
    ctx.fillText(headerLeft, 24, panelY + 21);

    if (hintText) {
      ctx.textAlign = 'right';
      ctx.fillStyle = hintColor;
      ctx.fillText(hintText, this.width - 24, panelY + 21);
    }

    const keyW = Math.min(62, Math.max(46, Math.floor((this.width - 130) / 14)));
    const keyH = 28;
    const gap = 5;
    const boardW = 12 * (keyW + gap) + 42;
    const startX = Math.round((this.width - boardW) / 2);
    const startY = panelY + 30;

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    KEYBOARD_ROWS.forEach((row, rIdx) => {
      const rowY = startY + rIdx * (keyH + gap);
      const rowStartX = startX + Math.round(row.offsetX * (keyW + gap));

      row.keys.forEach((k, kIdx) => {
        const kx = rowStartX + kIdx * (keyW + gap);
        const fKey = KEY_TO_FINGER[k];
        const fColor = fKey ? FINGERS[fKey].color : '#64748b';
        const isActive = activeLatin === k;
        const isHomeBump = k === 'f' || k === 'j';

        ctx.fillStyle = isActive ? fColor : 'rgba(30, 41, 59, 0.94)';
        ctx.fillRect(kx, rowY, keyW, keyH);

        ctx.strokeStyle = isActive ? '#ffffff' : fColor;
        ctx.lineWidth = isActive ? 3 : 2;
        ctx.strokeRect(kx, rowY, keyW, keyH);

        if (isHomeBump) {
          ctx.fillStyle = isActive ? '#0f172a' : '#fbd000';
          ctx.fillRect(kx + keyW / 2 - 8, rowY + keyH - 4, 16, 2);
        }

        if (isKmMode) {
          const def = getKhmerKeyDefByLatin(k);
          if (def) {
            // Normal Khmer glyph (bottom-left / center)
            const normDisp = def.normal === '\u17D2' ? '្' : def.normal;
            ctx.font = `bold 14px ${KHMER_CANVAS_FONT}`;
            ctx.textAlign = 'left';
            ctx.fillStyle = isActive && !needsShift ? '#0b0f1c' : '#ffffff';
            ctx.fillText(normDisp, kx + 5, rowY + keyH / 2 + 3);

            // Shift Khmer glyph (top-right)
            ctx.font = `bold 11px ${KHMER_CANVAS_FONT}`;
            ctx.textAlign = 'right';
            ctx.fillStyle = isActive && needsShift ? '#0b0f1c' : '#fde047';
            ctx.fillText(def.shift, kx + keyW - 4, rowY + 9);

            // Tiny physical Latin key legend (top-left)
            ctx.font = 'bold 9px Consolas, monospace';
            ctx.textAlign = 'left';
            ctx.fillStyle = isActive ? '#0b0f1c' : '#94a3b8';
            ctx.fillText(k.toUpperCase(), kx + 3, rowY + 8);
          }
        } else {
          ctx.textAlign = 'center';
          ctx.font = isActive ? 'bold 16px Consolas, monospace' : 'bold 14px Consolas, monospace';
          ctx.fillStyle = isActive ? '#0b0f1c' : '#f1f5f9';
          ctx.fillText(k.toUpperCase(), kx + keyW / 2, rowY + keyH / 2);
        }
      });
    });

    // SHIFT + SPACE row
    ctx.textAlign = 'center';
    const spaceY = startY + 4 * (keyH + gap);
    const shiftW = Math.round(keyW * 2.1);
    const shiftX = startX;
    ctx.fillStyle = needsShift ? '#fbd000' : 'rgba(30, 41, 59, 0.94)';
    ctx.fillRect(shiftX, spaceY, shiftW, 24);
    ctx.strokeStyle = needsShift ? '#ffffff' : '#94a3b8';
    ctx.lineWidth = needsShift ? 2.5 : 2;
    ctx.strokeRect(shiftX, spaceY, shiftW, 24);
    ctx.font = 'bold 13px Consolas, monospace';
    ctx.fillStyle = needsShift ? '#0b0f1c' : '#e2e8f0';
    ctx.fillText('SHIFT', shiftX + shiftW / 2, spaceY + 12);

    const spaceW = Math.round(keyW * 5.2);
    const spaceX = Math.round(this.width / 2 - spaceW / 2);
    const spaceActive = activeLatin === ' ';
    ctx.fillStyle = spaceActive ? '#f59e0b' : 'rgba(30, 41, 59, 0.94)';
    ctx.fillRect(spaceX, spaceY, spaceW, 24);
    ctx.strokeStyle = spaceActive ? '#ffffff' : '#f59e0b';
    ctx.lineWidth = spaceActive ? 3 : 2;
    ctx.strokeRect(spaceX, spaceY, spaceW, 24);
    ctx.fillStyle = spaceActive ? '#0b0f1c' : '#fde68a';
    ctx.fillText(this.uiLang === 'km' ? 'SPACE (ដកឃ្លា)' : 'SPACE (THUMB)', spaceX + spaceW / 2, spaceY + 12);

    ctx.textBaseline = 'alphabetic';
  }
}
