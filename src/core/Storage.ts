import {
  HERO_SKIN_ORDER,
  HERO_SKINS,
  HeroSkinId,
  PLAYGROUND_ORDER,
  PLAYGROUNDS,
  PlaygroundId,
  PlaygroundSelection,
} from './Catalog';
import { TypingLang, UiLang } from './I18n';
import { KeyStat, TypingEngine, WeakKeyReport } from './TypingEngine';
import { getNextStageId, STAGE_ORDER, StageId, TypingPoolId } from './WordBank';

export interface StageRecord {
  highScore: number;
  bestWpm: number;
  bestAccuracy: number;
  stars: number; // 0..3
  cleared: boolean;
}

export interface TypingTestBest {
  bestNetWpm: number;
  bestRawWpm: number;
  bestAccuracy: number;
  bestConsistency: number;
  updatedAt: number;
}

export interface GameSettings {
  soundEnabled: boolean;
  musicEnabled: boolean;
  volume: number; // 0..1
  fingerGuide: boolean;
  strictBackspace: boolean;
  crtScanlines: boolean;
  uiLang: UiLang;
  typingLang: TypingLang;
  typingTestPlayground: PlaygroundId;
}

export interface SaveData {
  version: 2;
  playerName: string;
  unlockedStages: StageId[];
  stageRecords: Partial<Record<StageId, StageRecord>>;
  typingTestBests: Record<string, TypingTestBest>;
  weakKeys: Record<string, KeyStat>;
  coins: number; // Spendable Coin Wallet for Hero Skins & Playgrounds
  totalCoins: number; // Lifetime Earned Coins
  totalDefeats: number;
  bestOverallWpm: number;
  bestOverallAccuracy: number;
  unlockedSkins: HeroSkinId[];
  equippedSkin: HeroSkinId;
  unlockedPlaygrounds: PlaygroundId[];
  equippedPlayground: PlaygroundSelection; // 'auto' or pinned PlaygroundId
  verifiedCertIds: string[]; // Official DB-verified cert IDs earned by this browser (always verified via server DB!)
  settings: GameSettings;
}

export interface ImportResult {
  ok: boolean;
  message: string;
  data?: SaveData;
}

export interface UnlockEvent {
  kind: 'skin' | 'playground';
  id: string;
  nameEn: string;
  nameKm: string;
}

const STORAGE_KEY = 'angkor_key_quest_save_v2';
const LEGACY_STORAGE_KEY = 'typing_master_mario_save_v1';
const SAVE_PREFIX = 'AKQ2:';
const LEGACY_PREFIX = 'TMM1:';

const VALID_STAGE_SET = new Set<string>(STAGE_ORDER);
const VALID_SKIN_SET = new Set<string>(HERO_SKIN_ORDER);
const VALID_PLAYGROUND_SET = new Set<string>(PLAYGROUND_ORDER);
const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

function createDefaultSaveData(): SaveData {
  return {
    version: 2,
    playerName: '',
    unlockedStages: ['1-1'],
    stageRecords: {},
    typingTestBests: {},
    weakKeys: {},
    coins: 0,
    totalCoins: 0,
    totalDefeats: 0,
    bestOverallWpm: 0,
    bestOverallAccuracy: 0,
    unlockedSkins: ['krama'],
    equippedSkin: 'krama',
    unlockedPlaygrounds: ['angkor_sunrise'],
    equippedPlayground: 'auto',
    verifiedCertIds: [],
    settings: {
      soundEnabled: true,
      musicEnabled: true,
      volume: 0.55,
      fingerGuide: true,
      strictBackspace: false,
      crtScanlines: false,
      uiLang: 'en',
      typingLang: 'en',
      typingTestPlayground: 'angkor_sunrise',
    },
  };
}

function clampFinite(value: unknown, min: number, max: number, fallback: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  return Math.min(max, Math.max(min, value));
}

function fnv1aHex(input: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash.toString(16).padStart(8, '0');
}

function utf8ToBase64(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function base64ToUtf8(b64: string): string {
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

export function sanitizeSaveData(raw: unknown): SaveData {
  const base = createDefaultSaveData();
  if (!raw || typeof raw !== 'object') return base;
  const obj = raw as Record<string, unknown>;

  if (typeof obj.playerName === 'string' && obj.playerName.trim()) {
    const trimmed = obj.playerName.trim().slice(0, 44);
    const hasVerifiedCerts =
      Array.isArray(obj.verifiedCertIds) && obj.verifiedCertIds.length > 0;
    // Clear old legacy placeholder default if user has not earned a cert under it
    base.playerName = trimmed === 'SOKHA DARA' && !hasVerifiedCerts ? '' : trimmed;
  }

  // Unlocked stages
  const unlockedSet = new Set<StageId>(['1-1']);
  if (Array.isArray(obj.unlockedStages)) {
    for (const item of obj.unlockedStages) {
      if (typeof item === 'string' && VALID_STAGE_SET.has(item)) {
        unlockedSet.add(item as StageId);
      }
    }
  }
  base.unlockedStages = STAGE_ORDER.filter((id) => unlockedSet.has(id));

  // Stage records
  if (obj.stageRecords && typeof obj.stageRecords === 'object') {
    for (const [key, value] of Object.entries(obj.stageRecords as Record<string, unknown>)) {
      if (FORBIDDEN_KEYS.has(key) || !VALID_STAGE_SET.has(key)) continue;
      if (!value || typeof value !== 'object') continue;
      const rec = value as Record<string, unknown>;
      base.stageRecords[key as StageId] = {
        highScore: Math.round(clampFinite(rec.highScore, 0, 99_999_999, 0)),
        bestWpm: Math.round(clampFinite(rec.bestWpm, 0, 500, 0)),
        bestAccuracy: Math.round(clampFinite(rec.bestAccuracy, 0, 100, 0) * 10) / 10,
        stars: Math.round(clampFinite(rec.stars, 0, 3, 0)),
        cleared: Boolean(rec.cleared),
      };
    }
  }

  // Typing test bests
  if (obj.typingTestBests && typeof obj.typingTestBests === 'object') {
    for (const [key, value] of Object.entries(obj.typingTestBests as Record<string, unknown>)) {
      if (FORBIDDEN_KEYS.has(key) || key.length > 48) continue;
      if (!value || typeof value !== 'object') continue;
      const rec = value as Record<string, unknown>;
      base.typingTestBests[key] = {
        bestNetWpm: Math.round(clampFinite(rec.bestNetWpm, 0, 500, 0)),
        bestRawWpm: Math.round(clampFinite(rec.bestRawWpm, 0, 500, 0)),
        bestAccuracy: Math.round(clampFinite(rec.bestAccuracy, 0, 100, 0) * 10) / 10,
        bestConsistency: Math.round(clampFinite(rec.bestConsistency, 0, 100, 0)),
        updatedAt: Math.round(clampFinite(rec.updatedAt, 0, 9_999_999_999_999, 0)),
      };
    }
  }

  // Weak keys
  if (obj.weakKeys && typeof obj.weakKeys === 'object') {
    let count = 0;
    for (const [key, value] of Object.entries(obj.weakKeys as Record<string, unknown>)) {
      if (count >= 160) break;
      if (FORBIDDEN_KEYS.has(key) || key.length !== 1) continue;
      if (!value || typeof value !== 'object') continue;
      const rec = value as Record<string, unknown>;
      const attempts = Math.round(clampFinite(rec.attempts, 0, 10_000_000, 0));
      const misses = Math.round(clampFinite(rec.misses, 0, attempts, 0));
      if (attempts > 0) {
        base.weakKeys[key] = { attempts, misses };
        count += 1;
      }
    }
  }

  base.totalCoins = Math.round(clampFinite(obj.totalCoins, 0, 99_999_999, 0));
  base.coins = Math.round(
    clampFinite(obj.coins, 0, 99_999_999, base.totalCoins)
  );
  base.totalDefeats = Math.round(clampFinite(obj.totalDefeats, 0, 99_999_999, 0));
  base.bestOverallWpm = Math.round(clampFinite(obj.bestOverallWpm, 0, 500, 0));
  base.bestOverallAccuracy =
    Math.round(clampFinite(obj.bestOverallAccuracy, 0, 100, 0) * 10) / 10;

  // Unlocked & equipped Hero Skins
  const skinSet = new Set<HeroSkinId>(['krama']);
  if (Array.isArray(obj.unlockedSkins)) {
    for (const item of obj.unlockedSkins) {
      if (typeof item === 'string' && VALID_SKIN_SET.has(item)) {
        skinSet.add(item as HeroSkinId);
      }
    }
  }
  base.unlockedSkins = HERO_SKIN_ORDER.filter((id) => skinSet.has(id));
  if (
    typeof obj.equippedSkin === 'string' &&
    VALID_SKIN_SET.has(obj.equippedSkin) &&
    skinSet.has(obj.equippedSkin as HeroSkinId)
  ) {
    base.equippedSkin = obj.equippedSkin as HeroSkinId;
  }

  // Unlocked & equipped Playgrounds
  const pgSet = new Set<PlaygroundId>(['angkor_sunrise']);
  if (Array.isArray(obj.unlockedPlaygrounds)) {
    for (const item of obj.unlockedPlaygrounds) {
      if (typeof item === 'string' && VALID_PLAYGROUND_SET.has(item)) {
        pgSet.add(item as PlaygroundId);
      }
    }
  }
  base.unlockedPlaygrounds = PLAYGROUND_ORDER.filter((id) => pgSet.has(id));
  if (obj.equippedPlayground === 'auto') {
    base.equippedPlayground = 'auto';
  } else if (
    typeof obj.equippedPlayground === 'string' &&
    VALID_PLAYGROUND_SET.has(obj.equippedPlayground) &&
    pgSet.has(obj.equippedPlayground as PlaygroundId)
  ) {
    base.equippedPlayground = obj.equippedPlayground as PlaygroundId;
  }

  // Official DB-verified Certificate IDs
  if (Array.isArray(obj.verifiedCertIds)) {
    const cleanIds: string[] = [];
    for (const id of obj.verifiedCertIds) {
      if (typeof id === 'string' && /^AKQ-[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{4}$/.test(id)) {
        if (!cleanIds.includes(id)) cleanIds.push(id);
      }
      if (cleanIds.length >= 25) break;
    }
    base.verifiedCertIds = cleanIds;
  }

  // Settings
  if (obj.settings && typeof obj.settings === 'object') {
    const s = obj.settings as Record<string, unknown>;
    let ttPg: PlaygroundId = base.settings.typingTestPlayground;
    if (
      typeof s.typingTestPlayground === 'string' &&
      VALID_PLAYGROUND_SET.has(s.typingTestPlayground) &&
      pgSet.has(s.typingTestPlayground as PlaygroundId)
    ) {
      ttPg = s.typingTestPlayground as PlaygroundId;
    } else if (s.typingTestTheme === 'overworld') {
      ttPg = 'angkor_sunrise';
    }

    base.settings = {
      soundEnabled: typeof s.soundEnabled === 'boolean' ? s.soundEnabled : base.settings.soundEnabled,
      musicEnabled: typeof s.musicEnabled === 'boolean' ? s.musicEnabled : base.settings.musicEnabled,
      volume: clampFinite(s.volume, 0, 1, base.settings.volume),
      fingerGuide: typeof s.fingerGuide === 'boolean' ? s.fingerGuide : base.settings.fingerGuide,
      strictBackspace:
        typeof s.strictBackspace === 'boolean' ? s.strictBackspace : base.settings.strictBackspace,
      crtScanlines: typeof s.crtScanlines === 'boolean' ? s.crtScanlines : base.settings.crtScanlines,
      uiLang: s.uiLang === 'km' || s.uiLang === 'en' ? s.uiLang : base.settings.uiLang,
      typingLang: s.typingLang === 'km' || s.typingLang === 'en' ? s.typingLang : base.settings.typingLang,
      typingTestPlayground: ttPg,
    };
  }

  return base;
}

export function encodeSaveCode(data: SaveData): string {
  const clean = sanitizeSaveData(data);
  const json = JSON.stringify(clean);
  const checksum = fnv1aHex(json);
  return `${SAVE_PREFIX}${checksum}:${utf8ToBase64(json)}`;
}

export function decodeSaveCode(code: string): ImportResult {
  const trimmed = code.trim().replace(/\s+/g, '');
  if (!trimmed) {
    return { ok: false, message: 'Save code is empty.' };
  }
  if (trimmed.length > 64_000) {
    return { ok: false, message: 'Save code exceeds maximum safe size.' };
  }

  try {
    let json = '';
    const activePrefix = trimmed.startsWith(SAVE_PREFIX)
      ? SAVE_PREFIX
      : trimmed.startsWith(LEGACY_PREFIX)
        ? LEGACY_PREFIX
        : null;

    if (activePrefix) {
      const rest = trimmed.slice(activePrefix.length);
      const colonIdx = rest.indexOf(':');
      if (colonIdx !== 8) {
        return { ok: false, message: 'Malformed save code header.' };
      }
      const expectedChecksum = rest.slice(0, 8).toLowerCase();
      const b64Payload = rest.slice(9);
      json = base64ToUtf8(b64Payload);
      const actualChecksum = fnv1aHex(json);
      if (actualChecksum !== expectedChecksum) {
        return { ok: false, message: 'Save code checksum mismatch (incomplete or corrupted).' };
      }
    } else {
      json = base64ToUtf8(trimmed);
    }

    const parsed: unknown = JSON.parse(json);
    if (!parsed || typeof parsed !== 'object') {
      return { ok: false, message: 'Decoded save payload is not a valid object.' };
    }
    const obj = parsed as Record<string, unknown>;
    if (obj.version !== 1 && obj.version !== 2) {
      return { ok: false, message: 'Unsupported or unrecognized save version.' };
    }

    const sanitized = sanitizeSaveData(parsed);
    return {
      ok: true,
      message: `Save imported! ${sanitized.unlockedStages.length}/${STAGE_ORDER.length} stages · ${sanitized.unlockedSkins.length}/${HERO_SKIN_ORDER.length} skins · ${sanitized.unlockedPlaygrounds.length}/${PLAYGROUND_ORDER.length} playgrounds.`,
      data: sanitized,
    };
  } catch {
    return { ok: false, message: 'Invalid Base64 or JSON save code.' };
  }
}

export class StorageManager {
  private data: SaveData;

  constructor() {
    this.data = this.loadFromLocalStorage();
  }

  private loadFromLocalStorage(): SaveData {
    try {
      const raw =
        globalThis.localStorage?.getItem(STORAGE_KEY) ??
        globalThis.localStorage?.getItem(LEGACY_STORAGE_KEY);
      if (!raw) return createDefaultSaveData();
      return sanitizeSaveData(JSON.parse(raw));
    } catch {
      return createDefaultSaveData();
    }
  }

  private persist(): void {
    try {
      globalThis.localStorage?.setItem(STORAGE_KEY, JSON.stringify(this.data));
    } catch {
      // Gracefully ignore quota errors
    }
  }

  public getData(): SaveData {
    return this.data;
  }

  public getSettings(): GameSettings {
    return this.data.settings;
  }

  public updateSettings(patch: Partial<GameSettings>): GameSettings {
    this.data.settings = { ...this.data.settings, ...patch };
    this.persist();
    return this.data.settings;
  }

  public setPlayerName(name: string): string {
    const clean = name.trim().replace(/\s+/g, ' ').slice(0, 44);
    this.data.playerName = clean;
    this.persist();
    return clean;
  }

  public addVerifiedCertId(certId: string): void {
    if (!/^AKQ-[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{4}$/.test(certId)) return;
    this.data.verifiedCertIds = [certId, ...this.data.verifiedCertIds.filter((c) => c !== certId)].slice(0, 25);
    this.persist();
  }

  public isStageUnlocked(stageId: StageId): boolean {
    return this.data.unlockedStages.includes(stageId);
  }

  public unlockAllStages(): void {
    this.data.unlockedStages = [...STAGE_ORDER];
    this.persist();
  }

  public getStageRecord(stageId: StageId): StageRecord | undefined {
    return this.data.stageRecords[stageId];
  }

  // -------- SKIN & PLAYGROUND COIN / ACHIEVEMENT SHOP --------

  public isSkinUnlocked(skinId: HeroSkinId): boolean {
    return this.data.unlockedSkins.includes(skinId);
  }

  public isPlaygroundUnlocked(pgId: PlaygroundId): boolean {
    return this.data.unlockedPlaygrounds.includes(pgId);
  }

  public buySkin(skinId: HeroSkinId): { ok: boolean; reason?: string } {
    if (this.isSkinUnlocked(skinId)) {
      this.data.equippedSkin = skinId;
      this.persist();
      return { ok: true };
    }
    const meta = HERO_SKINS[skinId];
    if (this.data.coins < meta.coinCost) {
      return { ok: false, reason: 'NOT_ENOUGH_COINS' };
    }
    this.data.coins -= meta.coinCost;
    this.data.unlockedSkins.push(skinId);
    this.data.equippedSkin = skinId;
    this.persist();
    return { ok: true };
  }

  public equipSkin(skinId: HeroSkinId): boolean {
    if (!this.isSkinUnlocked(skinId)) return false;
    this.data.equippedSkin = skinId;
    this.persist();
    return true;
  }

  public buyPlayground(pgId: PlaygroundId): { ok: boolean; reason?: string } {
    if (this.isPlaygroundUnlocked(pgId)) {
      this.data.equippedPlayground = pgId;
      this.data.settings.typingTestPlayground = pgId;
      this.persist();
      return { ok: true };
    }
    const meta = PLAYGROUNDS[pgId];
    if (this.data.coins < meta.coinCost) {
      return { ok: false, reason: 'NOT_ENOUGH_COINS' };
    }
    this.data.coins -= meta.coinCost;
    this.data.unlockedPlaygrounds.push(pgId);
    this.data.equippedPlayground = pgId;
    this.data.settings.typingTestPlayground = pgId;
    this.persist();
    return { ok: true };
  }

  public equipPlayground(sel: PlaygroundSelection): boolean {
    if (sel !== 'auto' && !this.isPlaygroundUnlocked(sel)) return false;
    this.data.equippedPlayground = sel;
    if (sel !== 'auto') {
      this.data.settings.typingTestPlayground = sel;
    }
    this.persist();
    return true;
  }

  /** Automatically unlocks any Hero Skins or Playgrounds whose achievement milestone was reached! */
  public evaluateMilestoneUnlocks(runMetrics?: {
    clearedStageId?: StageId;
    isBossCleared?: boolean;
    wpm?: number;
    accuracy?: number;
  }): UnlockEvent[] {
    const unlocked: UnlockEvent[] = [];

    const checkMilestone = (m: {
      type: string;
      stageId?: string;
      threshold?: number;
    }): boolean => {
      if (m.type === 'starter') return true;
      if (m.type === 'stage_clear' && m.stageId) {
        return Boolean(
          this.data.stageRecords[m.stageId as StageId]?.cleared ||
            runMetrics?.clearedStageId === m.stageId
        );
      }
      if (m.type === 'boss_clear') {
        return Boolean(
          runMetrics?.isBossCleared ||
            this.data.stageRecords['3-3']?.cleared ||
            this.data.stageRecords['4-3']?.cleared
        );
      }
      if (m.type === 'wpm' && typeof m.threshold === 'number') {
        return Math.max(this.data.bestOverallWpm, runMetrics?.wpm ?? 0) >= m.threshold;
      }
      if (m.type === 'accuracy' && typeof m.threshold === 'number') {
        return Math.max(this.data.bestOverallAccuracy, runMetrics?.accuracy ?? 0) >= m.threshold;
      }
      return false;
    };

    for (const skinId of HERO_SKIN_ORDER) {
      if (this.data.unlockedSkins.includes(skinId)) continue;
      const meta = HERO_SKINS[skinId];
      if (checkMilestone(meta.milestone)) {
        this.data.unlockedSkins.push(skinId);
        unlocked.push({ kind: 'skin', id: skinId, nameEn: meta.nameEn, nameKm: meta.nameKm });
      }
    }

    for (const pgId of PLAYGROUND_ORDER) {
      if (this.data.unlockedPlaygrounds.includes(pgId)) continue;
      const meta = PLAYGROUNDS[pgId];
      if (checkMilestone(meta.milestone)) {
        this.data.unlockedPlaygrounds.push(pgId);
        unlocked.push({ kind: 'playground', id: pgId, nameEn: meta.nameEn, nameKm: meta.nameKm });
      }
    }

    if (unlocked.length > 0) {
      this.persist();
    }
    return unlocked;
  }

  public recordStageOutcome(params: {
    stageId: StageId;
    stageTitleEn: string;
    stageTitleKm: string;
    isBoss: boolean;
    cleared: boolean;
    score: number;
    wpm: number;
    rawWpm: number;
    accuracy: number;
    consistency: number;
    stars: number;
    coinsEarned: number;
    defeats: number;
    typingLang: TypingLang;
    keyStats: Record<string, KeyStat>;
  }): { unlockedNext: StageId | null; newHighScore: boolean; newUnlocks: UnlockEvent[] } {
    this.mergeKeyStats(params.keyStats);
    const bonusClearCoins = params.cleared ? (params.isBoss ? 80 : 25) : 0;
    const gainedCoins = Math.max(0, Math.round(params.coinsEarned + bonusClearCoins));
    this.data.coins += gainedCoins;
    this.data.totalCoins += gainedCoins;
    this.data.totalDefeats += Math.max(0, Math.round(params.defeats));

    if (params.cleared) {
      this.data.bestOverallWpm = Math.max(this.data.bestOverallWpm, Math.round(params.wpm));
      this.data.bestOverallAccuracy = Math.max(
        this.data.bestOverallAccuracy,
        Math.round(params.accuracy * 10) / 10
      );
    }

    const prev = this.data.stageRecords[params.stageId];
    const newHighScore = !prev || params.score > prev.highScore;

    this.data.stageRecords[params.stageId] = {
      highScore: Math.max(prev?.highScore ?? 0, Math.round(params.score)),
      bestWpm: Math.max(prev?.bestWpm ?? 0, Math.round(params.wpm)),
      bestAccuracy: Math.max(prev?.bestAccuracy ?? 0, Math.round(params.accuracy * 10) / 10),
      stars: Math.max(prev?.stars ?? 0, params.cleared ? Math.max(1, Math.min(3, params.stars)) : 0),
      cleared: Boolean(prev?.cleared || params.cleared),
    };

    let unlockedNext: StageId | null = null;
    if (params.cleared) {
      const next = getNextStageId(params.stageId);
      if (next && !this.data.unlockedStages.includes(next)) {
        this.data.unlockedStages.push(next);
        unlockedNext = next;
      }
    }

    const newUnlocks = params.cleared
      ? this.evaluateMilestoneUnlocks({
          clearedStageId: params.stageId,
          isBossCleared: params.isBoss,
          wpm: params.wpm,
          accuracy: params.accuracy,
        })
      : [];

    this.persist();
    return { unlockedNext, newHighScore, newUnlocks };
  }

  public recordTypingTestResult(params: {
    pool: TypingPoolId;
    poolLabelEn: string;
    poolLabelKm: string;
    durationSec: number;
    typingLang: TypingLang;
    netWpm: number;
    rawWpm: number;
    accuracy: number;
    consistency: number;
    coinsEarned: number;
    keyStats: Record<string, KeyStat>;
  }): { isPersonalBest: boolean; previousBestWpm: number; newUnlocks: UnlockEvent[] } {
    this.mergeKeyStats(params.keyStats);
    const completionBonus = 15;
    const gained = Math.max(0, Math.round(params.coinsEarned + completionBonus));
    this.data.coins += gained;
    this.data.totalCoins += gained;
    this.data.bestOverallWpm = Math.max(this.data.bestOverallWpm, Math.round(params.netWpm));
    if (params.netWpm >= 5) {
      this.data.bestOverallAccuracy = Math.max(
        this.data.bestOverallAccuracy,
        Math.round(params.accuracy * 10) / 10
      );
    }

    const key = `${params.pool}_${params.durationSec}`;
    const prev = this.data.typingTestBests[key];
    const previousBestWpm = prev?.bestNetWpm ?? 0;
    const isPersonalBest = params.netWpm > previousBestWpm;

    if (!prev || params.netWpm >= prev.bestNetWpm) {
      this.data.typingTestBests[key] = {
        bestNetWpm: Math.round(params.netWpm),
        bestRawWpm: Math.round(params.rawWpm),
        bestAccuracy: Math.round(params.accuracy * 10) / 10,
        bestConsistency: Math.round(params.consistency),
        updatedAt: Date.now(),
      };
    }

    const newUnlocks = this.evaluateMilestoneUnlocks({
      wpm: params.netWpm,
      accuracy: params.netWpm >= 5 ? params.accuracy : 0,
    });

    this.persist();
    return { isPersonalBest, previousBestWpm, newUnlocks };
  }

  public getTypingTestBest(pool: TypingPoolId, durationSec: number): TypingTestBest | undefined {
    return this.data.typingTestBests[`${pool}_${durationSec}`];
  }

  public mergeKeyStats(stats: Record<string, KeyStat>): void {
    for (const [key, stat] of Object.entries(stats)) {
      if (FORBIDDEN_KEYS.has(key) || key.length !== 1) continue;
      if (!stat || stat.attempts <= 0) continue;
      const existing = this.data.weakKeys[key] ?? { attempts: 0, misses: 0 };
      existing.attempts += Math.max(0, Math.round(stat.attempts));
      existing.misses += Math.max(0, Math.round(stat.misses));
      this.data.weakKeys[key] = existing;
    }
  }

  public getGlobalWeakKeys(limit = 5): WeakKeyReport[] {
    return TypingEngine.rankWeakKeys(this.data.weakKeys, limit);
  }

  public exportSaveCode(): string {
    return encodeSaveCode(this.data);
  }

  public importSaveCode(code: string): ImportResult {
    const result = decodeSaveCode(code);
    if (result.ok && result.data) {
      this.data = result.data;
      this.persist();
    }
    return result;
  }

  public resetAllProgress(): void {
    const preservedSettings = { ...this.data.settings };
    this.data = createDefaultSaveData();
    this.data.settings = {
      ...preservedSettings,
      typingTestPlayground: 'angkor_sunrise',
    };
    this.persist();
  }
}
