import './style.css';
import { invoke } from '@tauri-apps/api/core';
import { RetroSynth } from './audio/RetroSynth';
import {
  HERO_SKIN_ORDER,
  HERO_SKINS,
  HeroSkinId,
  PLAYGROUND_ORDER,
  PLAYGROUNDS,
  PlaygroundId,
  PlaygroundSelection,
} from './core/Catalog';
import {
  downloadCertificatePng,
  printCertificate,
  renderVerifiedCertificateOption03,
  VerifiedCertificateRecord,
} from './core/CertificateGenerator';
import { t, TypingLang, UiLang } from './core/I18n';
import { StorageManager, UnlockEvent } from './core/Storage';
import { WeakKeyReport } from './core/TypingEngine';
import {
  ADVENTURE_STAGES,
  getNextStageId,
  STAGE_ORDER,
  StageId,
  TypingPoolId,
} from './core/WordBank';
import { CommonSpriteName, SpriteRenderer } from './graphics/SpriteRenderer';
import {
  AdventureHudSnapshot,
  AdventureOutcome,
  AdventureScene,
} from './modes/AdventureScene';
import {
  ExamDurationSec,
  ExamSessionBootstrap,
  ExamSubmitResponse,
  OfficialExamHudSnapshot,
  OfficialExamScene,
} from './modes/OfficialExamScene';
import {
  TypingDuration,
  TypingTestHudSnapshot,
  TypingTestOutcome,
  TypingTestScene,
} from './modes/TypingTestScene';

type ViewMode = 'menu' | 'world_select' | 'adventure' | 'typing_test' | 'official_exam' | 'verify';
type ShopTab = 'skins' | 'playgrounds';

const REJECT_REASON_LABELS: Record<string, { en: string; km: string }> = {
  TOO_FEW_KEYSTROKES: { en: 'Too few keystrokes recorded during the exam.', km: 'ចំនួនការវាយអក្សរតិចពេកក្នុងការប្រឡង។' },
  PASTE_OR_DROP_DETECTED: { en: 'Copy/paste or drag-drop attempt detected.', km: 'រកឃើញការបិទភ្ជាប់ (Copy/Paste) ហាមឃាត់។' },
  UNTRUSTED_SYNTHETIC_EVENT: { en: 'Untrusted scripted/synthetic keyboard event detected.', km: 'រកឃើញការប្រើស្គ្រីបវាយអក្សរស្វ័យប្រវត្តិ។' },
  EXAM_WINDOW_FOCUS_LOST: { en: 'Exam window focus was lost (tab switch / alt-tab detected).', km: 'បានចាកចេញពីផ្ទាំងប្រឡង (Switch Tab/Window)។' },
  SERVER_CLOCK_TOO_FAST: { en: 'Submission arrived faster than server wall-clock duration.', km: 'ពេលវេលាបញ្ជូនលឿនខុសប្រក្រតីធៀបនឹងម៉ោងម៉ាស៊ីនមេ។' },
  SESSION_TIME_EXPIRED: { en: 'Exam session expired past server deadline.', km: 'វគ្គប្រឡងផុតកំណត់ពេលវេលាម៉ាស៊ីនមេ។' },
  BULK_TEXT_INJECTION: { en: 'Multi-character bulk text injection detected.', km: 'រកឃើញការបញ្ចូលអក្សរច្រើនតួក្នុងពេលតែមួយ។' },
  INVALID_PHYSICAL_KEYCODES: { en: 'Invalid or synthetic hardware key codes detected.', km: 'រកឃើញកូដគ្រាប់ចុចមិនមែនក្តារចុចពិត។' },
  INCOMPLETE_EXAM_DURATION: { en: 'Active typing did not cover the required exam duration.', km: 'រយៈពេលវាយអក្សរមិនគ្រប់តាមកំណត់ប្រឡង។' },
  CLIENT_CLOCK_FASTER_THAN_SERVER: { en: 'Client timer speedup detected against server clock.', km: 'រកឃើញការបង្កើនល្បឿនម៉ោងកម្មវិធីខុសប្រក្រតី។' },
  CHECKPOINT_HASH_MISMATCH: { en: 'Live server checkpoint hash did not match final keystrokes.', km: 'កូដផ្ទៀងផ្ទាត់ពាក់កណ្តាលប្រឡងមិនត្រូវគ្នា។' },
  MISSING_LIVE_CHECKPOINTS: { en: 'Required live server checkpoints were missing.', km: 'ខ្វះការផ្ទៀងផ្ទាត់ផ្ទាល់ជាមួយម៉ាស៊ីនមេ។' },
  CHECKPOINT_TIMING_BURST_TAMPER: { en: 'Checkpoints arrived in a suspicious burst instead of real time.', km: 'ការបញ្ជូនព័ត៌មានផ្ទៀងផ្ទាត់មិនស្របតាមពេលវេលាពិត។' },
  MISSING_PHYSICAL_KEYUP_DWELL: { en: 'Physical key-release (keyup) timing missing (automated input).', km: 'ខ្វះទិន្នន័យការលែងគ្រាប់ចុចពិតប្រាកដ (សង្ស័យ Bot)។' },
  BOT_ZERO_MS_DWELL_TIME: { en: 'Sub-human 0ms key hold time detected (macro/bot).', km: 'រយៈពេលសង្កត់គ្រាប់ចុចលឿនដូចម៉ាស៊ីន (Bot/Macro)។' },
  ROBOTIC_CONSTANT_DWELL_TIME: { en: 'Unnaturally constant key hold duration detected (bot).', km: 'រយៈពេលសង្កត់គ្រាប់ចុចស្មើគ្នាដូចរ៉ូបូត។' },
  ROBOTIC_FIXED_CADENCE: { en: 'Robotic fixed typing interval cadence detected.', km: 'ចង្វាក់វាយអក្សរស្មើគ្នាដូចកម្មវិធីស្វ័យប្រវត្តិ។' },
  QUANTIZED_BOT_INTERVALS: { en: 'Quantized automated timer intervals detected.', km: 'រកឃើញចង្វាក់វាយអក្សរកំណត់ដោយម៉ាស៊ីន។' },
  IMPOSSIBLE_ZERO_MS_BURST: { en: 'Simultaneous 0ms multi-key burst detected.', km: 'រកឃើញការបាញ់អក្សរច្រើនគ្រាប់ក្នុង 0ms។' },
  SUPERHUMAN_SUSTAINED_BURST: { en: 'Sustained speed exceeded physical human limits (>265 WPM burst).', km: 'ល្បឿនវាយលើសដែនកំណត់មនុស្សធម្មតា។' },
  IMPOSSIBLE_OVERALL_WPM: { en: 'Overall speed exceeded verifiable physical limits.', km: 'ល្បឿន WPM សរុបលើសដែនកំណត់ធម្មជាតិ។' },
  INSUFFICIENT_TYPED_VOLUME: { en: 'Minimum 8 completed words & 50 correct characters required.', km: 'ត្រូវការវាយយ៉ាងតិច ៨ ពាក្យ និង ៥០ តួអក្សរត្រឹមត្រូវ។' },
  BELOW_MIN_WPM_12: { en: 'Minimum 12 Net WPM required to qualify for Official Certificate.', km: 'ត្រូវការល្បឿនយ៉ាងតិច 12 Net WPM ដើម្បីជាប់។' },
  BELOW_MIN_ACCURACY_75: { en: 'Minimum 75% accuracy required to qualify for Official Certificate.', km: 'ត្រូវការភាពត្រឹមត្រូវយ៉ាងតិច 75% ដើម្បីជាប់។' },
};

class AngkorKeyQuestApp {
  private readonly root: HTMLElement;
  private readonly storage = new StorageManager();
  private readonly sprites = new SpriteRenderer();
  private readonly synth = new RetroSynth();

  private view: ViewMode = 'menu';
  private activeAdventure: AdventureScene | null = null;
  private activeTypingTest: TypingTestScene | null = null;
  private activeExam: OfficialExamScene | null = null;
  private currentStageId: StageId = '1-1';
  private testDuration: TypingDuration = 60;
  private testPool: TypingPoolId = 'common';
  private paused = false;

  // Animated Playground backdrop for Menu / World Select / Verify
  private menuBgRaf: number | null = null;
  private menuBgScroll = 0;
  private menuBgTime = 0;
  private menuBgLastMs = 0;

  constructor(root: HTMLElement) {
    this.root = root;
    this.applySettings();
    this.installGuards();
    this.registerOfflineWorker();

    // Check if opened directly via QR scan: /verify/AKQ-XXXX-XXXX-XXXX
    const verifyMatch = window.location.pathname.match(/^\/verify\/([^/?#]+)/i);
    if (verifyMatch && verifyMatch[1]) {
      const certId = decodeURIComponent(verifyMatch[1]).trim().toUpperCase();
      void this.renderVerifyPage(certId);
    } else {
      this.renderMenu();
    }
  }

  private getUiLang(): UiLang {
    return this.storage.getSettings().uiLang;
  }

  private getMenuPlaygroundId(): PlaygroundId {
    const sel = this.storage.getData().equippedPlayground;
    return sel === 'auto' ? 'angkor_sunrise' : sel;
  }

  private resolveStagePlaygroundId(stageId: StageId): PlaygroundId {
    const sel = this.storage.getData().equippedPlayground;
    return sel === 'auto' ? ADVENTURE_STAGES[stageId].theme : sel;
  }

  private applySettings(): void {
    const s = this.storage.getSettings();
    this.synth.setSoundEnabled(s.soundEnabled);
    this.synth.setMusicEnabled(s.musicEnabled);
    this.synth.setVolume(s.volume);
    document.body.classList.toggle('crt-scanlines', s.crtScanlines);
    document.body.classList.toggle('lang-km', s.uiLang === 'km');
  }

  private registerOfflineWorker(): void {
    if (
      typeof window !== 'undefined' &&
      !this.isTauriRuntime() &&
      'serviceWorker' in navigator &&
      (window.location.protocol === 'https:' || window.location.hostname === 'localhost')
    ) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js').catch(() => {});
      });
    }
  }

  private installGuards(): void {
    window.addEventListener('contextmenu', (e) => {
      const target = e.target as HTMLElement | null;
      if (
        this.view !== 'official_exam' &&
        target &&
        (target.tagName === 'TEXTAREA' || target.tagName === 'INPUT')
      ) {
        return;
      }
      e.preventDefault();
    });

    window.addEventListener(
      'keydown',
      (e) => {
        const lower = e.key.toLowerCase();
        const activeTag = (document.activeElement?.tagName ?? '').toUpperCase();
        if (activeTag === 'INPUT' || activeTag === 'TEXTAREA') return;

        if (e.key === 'F11') {
          e.preventDefault();
          void this.toggleFullscreen();
          return;
        }
        if (this.isTauriRuntime() && (e.key === 'F5' || e.key === 'F12')) {
          e.preventDefault();
          return;
        }
        if ((e.ctrlKey || e.metaKey) && ['r', 's', 'u'].includes(lower)) {
          e.preventDefault();
          return;
        }
        if (e.altKey && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
          e.preventDefault();
        }
      },
      { capture: true }
    );

    const unlockOnce = () => {
      this.synth.unlock();
      if (this.view === 'menu' || this.view === 'world_select') {
        this.synth.startMusic(PLAYGROUNDS[this.getMenuPlaygroundId()].musicTrack);
      }
      window.removeEventListener('pointerdown', unlockOnce);
      window.removeEventListener('keydown', unlockOnce);
    };
    window.addEventListener('pointerdown', unlockOnce);
    window.addEventListener('keydown', unlockOnce);
  }

  private isTauriRuntime(): boolean {
    return typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;
  }

  private async toggleFullscreen(): Promise<void> {
    if (this.isTauriRuntime()) {
      try {
        await invoke<boolean>('toggle_fullscreen');
        return;
      } catch {}
    }
    try {
      if (!document.fullscreenElement) await document.documentElement.requestFullscreen();
      else await document.exitFullscreen();
    } catch {}
  }

  private cleanupScenes(): void {
    if (this.activeAdventure) {
      this.activeAdventure.destroy();
      this.activeAdventure = null;
    }
    if (this.activeTypingTest) {
      this.activeTypingTest.destroy();
      this.activeTypingTest = null;
    }
    if (this.activeExam) {
      this.activeExam.destroy();
      this.activeExam = null;
    }
    if (this.menuBgRaf !== null) {
      window.cancelAnimationFrame(this.menuBgRaf);
      this.menuBgRaf = null;
    }
    this.paused = false;
  }

  private getContinueStageId(): StageId {
    const save = this.storage.getData();
    for (const id of STAGE_ORDER) {
      if (save.unlockedStages.includes(id) && !save.stageRecords[id]?.cleared) {
        return id;
      }
    }
    return save.unlockedStages[save.unlockedStages.length - 1] ?? '1-1';
  }

  private getPoolLabel(pool: TypingPoolId, lang: UiLang = this.getUiLang()): string {
    const tr = t(lang);
    if (pool === 'numbers_symbols') return tr.poolNumbers;
    if (pool === 'quotes_code') return tr.poolQuotes;
    return tr.poolCommon;
  }

  // ---------------- PUBLIC QR CERTIFICATE VERIFICATION PAGE (/verify/:id) ----------------

  private async renderVerifyPage(certId: string): Promise<void> {
    this.cleanupScenes();
    this.view = 'verify';
    const tr = t(this.getUiLang());

    this.root.innerHTML = `
      <div class="screen verify-screen">
        <header class="top-utility-bar">
          <div class="utility-left">
            <button class="btn-chip btn-back" id="btn-ver-home">${escapeHtml(tr.backMenu)}</button>
            <span class="pill-badge">OFFICIAL DATABASE VERIFICATION</span>
          </div>
          <div class="utility-right">
            <span class="pill-stat">SERIAL: <strong>${escapeHtml(certId)}</strong></span>
          </div>
        </header>
        <main class="verify-body" id="verify-body">
          <div class="verify-loading">⏳ QUERYING POSTGRESQL CERTIFICATE LEDGER FOR <strong>${escapeHtml(certId)}</strong>...</div>
        </main>
        <div id="modal-host"></div>
      </div>
    `;

    document.getElementById('btn-ver-home')?.addEventListener('click', () => {
      window.history.pushState({}, '', '/');
      this.renderMenu();
    });

    const bodyEl = document.getElementById('verify-body');
    if (!bodyEl) return;

    try {
      const resp = await fetch(`/api/certificates/${encodeURIComponent(certId)}`);
      const data = (await resp.json()) as {
        valid: boolean;
        reason?: string;
        certificate?: VerifiedCertificateRecord;
      };

      if (!data.valid || !data.certificate) {
        bodyEl.innerHTML = `
          <div class="verify-card verify-invalid">
            <div class="verify-status-pill status-fail">✕ INVALID / UNVERIFIED CERTIFICATE</div>
            <h2>Certificate Not Found or Tampered</h2>
            <p>Serial <code>${escapeHtml(certId)}</code> does not match an active HMAC-signed official exam record in our PostgreSQL database.</p>
            <div class="verify-reason-code">REASON: ${escapeHtml(data.reason || 'NOT_FOUND')}</div>
            <div class="modal-actions">
              <button class="btn-retro btn-gold" id="btn-ver-take-exam">🛡 TAKE OFFICIAL EXAM</button>
              <button class="btn-retro btn-slate" id="btn-ver-go-home">← MAIN MENU</button>
            </div>
          </div>
        `;
        document.getElementById('btn-ver-take-exam')?.addEventListener('click', () => {
          window.history.pushState({}, '', '/');
          this.renderMenu();
          this.openExamSetupModal();
        });
        document.getElementById('btn-ver-go-home')?.addEventListener('click', () => {
          window.history.pushState({}, '', '/');
          this.renderMenu();
        });
        return;
      }

      const cert = data.certificate;
      bodyEl.innerHTML = `
        <div class="verify-layout">
          <div class="verify-card verify-valid">
            <div class="verify-status-pill status-ok">✓ AUTHENTIC DATABASE-VERIFIED CERTIFICATE</div>
            <h2 class="verify-name">${escapeHtml(cert.candidateName)}</h2>
            <div class="verify-sub">
              ${cert.durationSec}s Proctored ${cert.typingLang === 'km' ? 'Khmer Unicode (NiDA)' : 'English'} Exam · Issued ${new Date(cert.issuedAt).toLocaleString()}
            </div>

            <div class="verify-metrics-row">
              <div class="result-box result-highlight"><label>NET WPM</label><strong>${cert.netWpm}</strong></div>
              <div class="result-box"><label>RAW WPM</label><strong>${cert.rawWpm}</strong></div>
              <div class="result-box"><label>ACCURACY</label><strong>${cert.accuracy.toFixed(1)}%</strong></div>
              <div class="result-box"><label>CONSISTENCY</label><strong>${cert.consistency}%</strong></div>
              <div class="result-box verify-tier-box"><label>HONOR TIER</label><strong>${escapeHtml(cert.honorTier)}</strong></div>
            </div>

            <div class="verify-audit-box">
              <div class="verify-audit-title">🛡 SERVER ANTI-CHEAT INTEGRITY AUDIT (${cert.integrityScore}/100)</div>
              <div class="verify-audit-grid">
                <div class="audit-item"><span>Keystrokes Replayed</span><strong>${cert.keystrokeCount}</strong></div>
                <div class="audit-item"><span>Median Dwell</span><strong>${cert.medianDwellMs} ms</strong></div>
                <div class="audit-item"><span>Cadence Variance (CV)</span><strong>${cert.ikiCv}</strong></div>
                <div class="audit-item"><span>Live Checkpoints</span><strong>${cert.checkpointCount} Verified</strong></div>
                <div class="audit-item"><span>Server Wall-Clock</span><strong>${(cert.serverElapsedMs / 1000).toFixed(1)}s</strong></div>
                <div class="audit-item"><span>HMAC Signature</span><strong>${escapeHtml(cert.hmacShort)}</strong></div>
              </div>
              <div class="verify-excerpt">Prompt Sample: "${escapeHtml(cert.promptExcerpt)}..."</div>
            </div>

            <div class="verify-cert-preview">
              <canvas id="verify-cert-canvas" width="1200" height="850"></canvas>
            </div>

            <div class="modal-actions">
              <button class="btn-retro btn-green" id="btn-ver-dl">⬇ DOWNLOAD PNG (1200×850)</button>
              <button class="btn-retro btn-gold" id="btn-ver-print">🖨 PRINT / SAVE PDF</button>
              <button class="btn-retro btn-shop" id="btn-ver-exam">🛡 TAKE YOUR OWN OFFICIAL EXAM</button>
            </div>
          </div>
        </div>
      `;

      const canvas = document.getElementById('verify-cert-canvas') as HTMLCanvasElement;
      renderVerifiedCertificateOption03(canvas, cert, this.sprites);

      document.getElementById('btn-ver-dl')?.addEventListener('click', () => {
        downloadCertificatePng(canvas, cert.certId);
      });
      document.getElementById('btn-ver-print')?.addEventListener('click', () => {
        printCertificate(canvas);
      });
      document.getElementById('btn-ver-exam')?.addEventListener('click', () => {
        window.history.pushState({}, '', '/');
        this.renderMenu();
        this.openExamSetupModal();
      });
    } catch {
      bodyEl.innerHTML = `
        <div class="verify-card verify-invalid">
          <div class="verify-status-pill status-fail">✕ VERIFICATION UNAVAILABLE</div>
          <p>Could not reach the official certificate verification server. Please check your connection and reload.</p>
          <button class="btn-retro btn-slate" id="btn-ver-retry">← MAIN MENU</button>
        </div>
      `;
      document.getElementById('btn-ver-retry')?.addEventListener('click', () => {
        window.history.pushState({}, '', '/');
        this.renderMenu();
      });
    }
  }

  // ---------------- MAIN MENU ----------------

  private renderMenu(): void {
    this.cleanupScenes();
    this.view = 'menu';
    this.synth.startMusic(PLAYGROUNDS[this.getMenuPlaygroundId()].musicTrack);

    const save = this.storage.getData();
    const s = save.settings;
    const tr = t(s.uiLang);
    const clearedCount = Object.values(save.stageRecords).filter((r) => r?.cleared).length;
    const globalWeak = this.storage.getGlobalWeakKeys(3);
    const nextStageId = this.getContinueStageId();
    const nextStageTitle =
      s.uiLang === 'km' ? ADVENTURE_STAGES[nextStageId].titleKm : ADVENTURE_STAGES[nextStageId].title;
    const equippedSkinMeta = HERO_SKINS[save.equippedSkin];
    const heroIconUrl = this.sprites.getHeroSkinDataUrl(save.equippedSkin, 'idle', 3);

    this.root.innerHTML = `
      <div class="screen menu-screen">
        <canvas id="menu-bg-canvas" class="menu-bg-canvas"></canvas>
        <div class="menu-overlay">
          <header class="top-utility-bar">
            <div class="utility-left">
              <span class="pill-badge">${escapeHtml(tr.offlineBadge)}</span>
              <span class="pill-stat pill-coin">🪙 ${escapeHtml(tr.coins)}: <strong>${save.coins}</strong></span>
              <span class="pill-stat">${escapeHtml(tr.stages)}: <strong>${clearedCount}/${STAGE_ORDER.length}</strong></span>
              <button class="btn-chip btn-hero-chip" id="btn-top-shop">
                <img src="${heroIconUrl}" alt="" class="mini-hero-icon" />
                <span>${escapeHtml(s.uiLang === 'km' ? equippedSkinMeta.nameKm : equippedSkinMeta.nameEn)}</span>
              </button>
              ${
                save.playerName
                  ? `<button class="btn-chip btn-player-chip" id="btn-edit-player-name" title="Change Player Name">👤 ${escapeHtml(save.playerName)}</button>`
                  : ''
              }
            </div>
            <div class="utility-right">
              <div class="segmented" title="UI Translation">
                <button class="seg-btn ${s.uiLang === 'en' ? 'active' : ''}" id="btn-ui-en">EN</button>
                <button class="seg-btn ${s.uiLang === 'km' ? 'active' : ''}" id="btn-ui-km">ខ្មែរ</button>
              </div>
              <div class="segmented" title="Typing Language">
                <button class="seg-btn ${s.typingLang === 'en' ? 'active' : ''}" id="btn-type-en">TYPE: EN</button>
                <button class="seg-btn ${s.typingLang === 'km' ? 'active' : ''}" id="btn-type-km">TYPE: ខ្មែរ</button>
              </div>
              <button class="btn-chip" id="btn-toggle-sfx">${escapeHtml(tr.sfx)}: ${s.soundEnabled ? tr.on : tr.off}</button>
              <button class="btn-chip" id="btn-toggle-music">${escapeHtml(tr.music)}: ${s.musicEnabled ? tr.on : tr.off}</button>
              <button class="btn-chip" id="btn-toggle-crt">${escapeHtml(tr.crt)}: ${s.crtScanlines ? tr.on : tr.off}</button>
              <button class="btn-chip" id="btn-fullscreen">${escapeHtml(tr.fullscreen)}</button>
            </div>
          </header>

          <main class="menu-center">
            <div class="title-plaque">
              <div class="title-eyebrow">${escapeHtml(tr.titleEyebrow)}</div>
              <h1 class="game-title">${escapeHtml(tr.gameTitle)}</h1>
              <p class="game-subtitle">${escapeHtml(tr.gameSubtitle)}</p>
            </div>

            <div class="mode-cards mode-cards-3">
              <div class="mode-panel mode-panel-adventure">
                <div class="mode-tag">${escapeHtml(tr.advTag)}</div>
                <h2>${escapeHtml(tr.advTitle)}</h2>
                <p>${escapeHtml(tr.advDesc)}</p>
                <div class="card-action-row">
                  <button class="btn-retro btn-green btn-start-main" id="btn-quick-play">
                    ${escapeHtml(tr.advPlayContinue)} ${nextStageId}
                  </button>
                  <button class="btn-retro btn-slate" id="btn-mode-adventure">
                    ${escapeHtml(tr.advBrowseWorlds)}
                  </button>
                </div>
                <div class="card-sub-hint">${nextStageId} · ${escapeHtml(nextStageTitle)}</div>
              </div>

              <div class="mode-panel mode-panel-test">
                <div class="mode-tag">${escapeHtml(tr.testTag)}</div>
                <h2>${escapeHtml(tr.testTitle)}</h2>
                <p>${escapeHtml(tr.testDesc)}</p>
                <div class="card-action-row">
                  <button class="btn-retro btn-gold btn-start-main" id="btn-mode-test">
                    ${escapeHtml(tr.testStartBtn)}
                  </button>
                </div>
                <div class="card-sub-hint">${escapeHtml(s.typingLang === 'km' ? 'លេងធម្មតា · រក្សាទុកក្នុង Browser' : 'Normal Practice · 100% Local Storage')}</div>
              </div>

              <div class="mode-panel mode-panel-exam">
                <div class="mode-tag">${escapeHtml(tr.examTag)}</div>
                <h2>${escapeHtml(tr.examTitle)}</h2>
                <p>${escapeHtml(tr.examDesc)}</p>
                <div class="card-action-row">
                  <button class="btn-retro btn-cert btn-start-main" id="btn-mode-exam">
                    ${escapeHtml(tr.examStartBtn)}
                  </button>
                </div>
                <div class="card-sub-hint">${escapeHtml(s.typingLang === 'km' ? 'Postgres DB + QR ស្កេនផ្ទៀងផ្ទាត់ + Anti-Cheat' : 'Postgres DB · Anti-Cheat · QR Verified Cert')}</div>
              </div>
            </div>

            <div class="how-to-strip">${escapeHtml(tr.howToPlay)}</div>

            <div class="menu-footer-row">
              <button class="btn-retro btn-shop" id="btn-open-shop">
                🛍 ${escapeHtml(tr.shopBtn)} (${save.unlockedSkins.length}/${HERO_SKIN_ORDER.length} · ${save.unlockedPlaygrounds.length}/${PLAYGROUND_ORDER.length})
              </button>
              <button class="btn-retro btn-cert" id="btn-verify-lookup">
                🔍 ${escapeHtml(tr.verifyLookupBtn)}${save.verifiedCertIds.length > 0 ? ` (${save.verifiedCertIds.length})` : ''}
              </button>
              <button class="btn-retro btn-slate" id="btn-save-code">${escapeHtml(tr.saveCodeBtn)}</button>
              <div class="weak-keys-strip">
                <span class="weak-title">${escapeHtml(tr.weakestKeys)}</span>
                ${
                  globalWeak.length === 0
                    ? `<span class="weak-none">${escapeHtml(tr.weakNone)}</span>`
                    : globalWeak
                        .map(
                          (wk) =>
                            `<span class="weak-pill"><strong>${escapeHtml(wk.label)}</strong> ${wk.misses} (${wk.missRate}%)</span>`
                        )
                        .join('')
                }
              </div>
            </div>
          </main>
        </div>
        <div id="modal-host"></div>
      </div>
    `;

    this.startMenuBackdrop(document.getElementById('menu-bg-canvas') as HTMLCanvasElement);

    document.getElementById('btn-ui-en')?.addEventListener('click', () => {
      this.synth.playMenuClick();
      this.storage.updateSettings({ uiLang: 'en', typingLang: 'en' });
      this.applySettings();
      this.renderMenu();
    });
    document.getElementById('btn-ui-km')?.addEventListener('click', () => {
      this.synth.playMenuClick();
      this.storage.updateSettings({ uiLang: 'km', typingLang: 'km' });
      this.applySettings();
      this.renderMenu();
    });
    document.getElementById('btn-type-en')?.addEventListener('click', () => {
      this.synth.playMenuClick();
      this.storage.updateSettings({ typingLang: 'en' });
      this.renderMenu();
    });
    document.getElementById('btn-type-km')?.addEventListener('click', () => {
      this.synth.playMenuClick();
      this.storage.updateSettings({ typingLang: 'km' });
      this.renderMenu();
    });
    document.getElementById('btn-quick-play')?.addEventListener('click', () => {
      this.synth.playMenuClick();
      this.launchAdventureStage(nextStageId);
    });
    document.getElementById('btn-mode-adventure')?.addEventListener('click', () => {
      this.synth.playMenuClick();
      this.renderWorldSelect();
    });
    document.getElementById('btn-mode-test')?.addEventListener('click', () => {
      this.synth.playMenuClick();
      this.launchTypingTest();
    });
    document.getElementById('btn-mode-exam')?.addEventListener('click', () => {
      this.synth.playMenuClick();
      this.openExamSetupModal();
    });
    document.getElementById('btn-open-shop')?.addEventListener('click', () => {
      this.synth.playMenuClick();
      this.openShopModal('skins', () => this.renderMenu());
    });
    document.getElementById('btn-top-shop')?.addEventListener('click', () => {
      this.synth.playMenuClick();
      this.openShopModal('skins', () => this.renderMenu());
    });
    document.getElementById('btn-verify-lookup')?.addEventListener('click', () => {
      this.synth.playMenuClick();
      this.openVerifyLookupModal();
    });
    document.getElementById('btn-save-code')?.addEventListener('click', () => {
      this.synth.playMenuClick();
      this.openSaveCodeModal();
    });

    document.getElementById('btn-edit-player-name')?.addEventListener('click', () => {
      this.synth.playMenuClick();
      this.openFirstStartNameModal();
    });

    this.bindUtilityBarButtons(() => this.renderMenu());

    // Also allow resetting or editing player name on first start
    if (!save.playerName.trim()) {
      this.openFirstStartNameModal();
    }
  }

  private openFirstStartNameModal(draftValue?: string): void {
    const host = document.getElementById('modal-host');
    if (!host) return;
    const s = this.storage.getSettings();
    const isKm = s.uiLang === 'km';
    const currentName = this.storage.getData().playerName;
    const isEditing = Boolean(currentName);
    const initialValue = draftValue !== undefined ? draftValue : currentName;

    host.innerHTML = `
      <div class="modal-backdrop">
        <div class="retro-modal modal-welcome">
          <div class="welcome-top-row">
            <span class="modal-eyebrow">${isKm ? 'សូមស្វាគមន៍មកកាន់ អក្សរលឿនអង្គរ' : 'WELCOME TO ANGKOR KEY QUEST'}</span>
            <div class="segmented">
              <button class="seg-btn ${!isKm ? 'active' : ''}" id="btn-wel-en">EN</button>
              <button class="seg-btn ${isKm ? 'active' : ''}" id="btn-wel-km">ខ្មែរ</button>
            </div>
          </div>

          <h2 class="modal-title text-gold">${
            isEditing
              ? isKm
                ? 'កែប្រែឈ្មោះអ្នកលេង'
                : 'UPDATE YOUR NAME'
              : isKm
                ? 'តើអ្នកឈ្មោះអ្វី?'
                : 'ENTER YOUR FULL NAME'
          }</h2>
          <p class="save-desc">
            ${
              isKm
                ? 'សូមបញ្ចូលឈ្មោះពិតរបស់អ្នក (ភាសាខ្មែរ ឬអង់គ្លេស)។ ឈ្មោះនេះនឹងត្រូវប្រើសម្រាប់គណនីក្នុងម៉ាស៊ីន និងលើវិញ្ញាបនបត្រប្រឡងផ្លូវការ (QR Certificate)។'
                : 'Enter your real name (English or Khmer). Your name is stored locally in your browser and used on your profile and Official QR-Verified Exam Certificates.'
            }
          </p>

          <label class="field-label" for="welcome-name-input">
            ${isKm ? 'ឈ្មោះពេញរបស់អ្នក (២–៤៤ តួអក្សរ)៖' : 'YOUR FULL NAME (2–44 CHARACTERS):'}
          </label>
          <input
            type="text"
            id="welcome-name-input"
            class="cert-name-input"
            maxlength="44"
            autocomplete="name"
            value="${escapeHtml(initialValue)}"
            placeholder="${isKm ? 'វាយឈ្មោះរបស់អ្នកនៅទីនេះ...' : 'Type your real name here...'}"
          />
          <div id="welcome-name-err" class="import-feedback feedback-err"></div>

          <div class="modal-actions">
            <button class="btn-retro btn-green btn-start-main" id="btn-welcome-save">
              ▶ ${
                isEditing
                  ? isKm
                    ? 'រក្សាទុកឈ្មោះ'
                    : 'SAVE NAME'
                  : isKm
                    ? 'ចាប់ផ្តើមលេង (START)'
                    : 'SAVE NAME & START'
              }
            </button>
            ${
              isEditing
                ? `<button class="btn-retro btn-slate" id="btn-welcome-cancel">${escapeHtml(t(s.uiLang).close)}</button>`
                : ''
            }
          </div>
        </div>
      </div>
    `;

    const input = document.getElementById('welcome-name-input') as HTMLInputElement;
    const errEl = document.getElementById('welcome-name-err') as HTMLElement;
    window.setTimeout(() => input.focus(), 30);

    document.getElementById('btn-wel-en')?.addEventListener('click', () => {
      const draft = input.value;
      this.synth.playMenuClick();
      this.storage.updateSettings({ uiLang: 'en', typingLang: 'en' });
      this.applySettings();
      this.renderMenu();
      this.openFirstStartNameModal(draft);
    });

    document.getElementById('btn-wel-km')?.addEventListener('click', () => {
      const draft = input.value;
      this.synth.playMenuClick();
      this.storage.updateSettings({ uiLang: 'km', typingLang: 'km' });
      this.applySettings();
      this.renderMenu();
      this.openFirstStartNameModal(draft);
    });

    document.getElementById('btn-welcome-cancel')?.addEventListener('click', () => {
      this.synth.playMenuClick();
      this.clearModalHost();
    });

    const submitName = () => {
      const clean = input.value.trim().replace(/\s+/g, ' ');
      if (clean.length < 2) {
        errEl.textContent = isKm
          ? 'សូមបញ្ចូលឈ្មោះយ៉ាងតិច ២ តួអក្សរ។'
          : 'Please enter at least 2 characters for your name.';
        this.synth.playWrongKey();
        input.focus();
        return;
      }
      this.synth.playCoin();
      this.storage.setPlayerName(clean);
      this.clearModalHost();
      this.renderMenu();
    };

    document.getElementById('btn-welcome-save')?.addEventListener('click', submitName);
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        submitName();
      }
    });
  }

  // ---------------- OFFICIAL VERIFIED EXAM SETUP & LIVE RUN ----------------

  private openExamSetupModal(): void {
    const host = document.getElementById('modal-host');
    if (!host) return;
    const save = this.storage.getData();
    const isKm = save.settings.uiLang === 'km';
    let selectedDur: ExamDurationSec = 60;
    let selectedLang: TypingLang = save.settings.typingLang;

    host.innerHTML = `
      <div class="modal-backdrop">
        <div class="retro-modal modal-exam-setup">
          <div class="modal-eyebrow">🛡 SERVER-PROCTORED · POSTGRESQL DATABASE + QR CERTIFICATE</div>
          <h2 class="modal-title text-gold">${isKm ? 'ប្រឡងផ្លូវការយកវិញ្ញាបនបត្រមាន QR' : 'OFFICIAL VERIFIED TYPING EXAM'}</h2>

          <div class="exam-rules-box">
            <strong>${isKm ? 'ប្រព័ន្ធការពារការបន្លំ (ANTI-CHEAT PROCTORED):' : 'ANTI-CHEAT RULES ENFORCED BY SERVER:'}</strong>
            <ul>
              <li>${isKm ? 'ឈ្មោះបេក្ខជនត្រូវចាក់សោក្នុង Database មិនអាចកែក្រោយប្រឡងបានទេ។' : 'Candidate Name is locked in PostgreSQL at exam start — cannot be edited afterwards.'}</li>
              <li>${isKm ? 'អត្ថបទប្រឡងបង្ហាញលើ Canvas ផ្ទាល់ ដើម្បីការពារកម្មវិធីលួចអាន (Anti-DOM-Scrape)។' : 'Exam text is rendered on HTML5 Canvas (zero DOM text) + live server checkpoints every 8–12s.'}</li>
              <li>${isKm ? 'ហាម Copy/Paste ហាមប្តូរ Tab ហាមប្រើ Bot/Auto-Typer ។ Server វាស់រយៈពេលសង្កត់គ្រាប់ចុចពិត។' : 'No Copy/Paste, no switching tabs/windows, no scripts/bots — physical key dwell & cadence audited server-side.'}</li>
              <li>${isKm ? 'លក្ខខណ្ឌជាប់៖ យ៉ាងតិច 12 Net WPM និងភាពត្រឹមត្រូវ 75%+ ។' : 'Pass requirement: ≥ 12 Net WPM, ≥ 75% Accuracy, and ≥ 8 completed words.'}</li>
            </ul>
          </div>

          <label class="field-label" for="exam-name-input">
            ${isKm ? 'ឈ្មោះពេញរបស់អ្នកលើវិញ្ញាបនបត្រ (ចាក់សោជាអចិន្ត្រៃយ៍)៖' : 'CANDIDATE FULL NAME (LOCKED PERMANENTLY ON CERTIFICATE):'}
          </label>
          <input
            type="text"
            id="exam-name-input"
            class="cert-name-input"
            maxlength="44"
            value="${escapeHtml(save.playerName)}"
            placeholder="${isKm ? 'វាយឈ្មោះពេញរបស់អ្នកនៅទីនេះ...' : 'Enter your full name (English or Khmer)...'}"
          />

          <div class="exam-pickers-row">
            <div>
              <label class="field-label">${isKm ? 'រយៈពេលប្រឡង៖' : 'EXAM DURATION:'}</label>
              <div class="segmented" id="exam-dur-group">
                <button class="seg-btn" data-edur="30">30s</button>
                <button class="seg-btn active" data-edur="60">60s (Official)</button>
                <button class="seg-btn" data-edur="120">120s</button>
              </div>
            </div>
            <div>
              <label class="field-label">${isKm ? 'ភាសាវាយអក្សរ៖' : 'EXAM LANGUAGE:'}</label>
              <div class="segmented" id="exam-lang-group">
                <button class="seg-btn ${selectedLang === 'en' ? 'active' : ''}" data-elang="en">ENGLISH</button>
                <button class="seg-btn ${selectedLang === 'km' ? 'active' : ''}" data-elang="km">ខ្មែរ (NiDA)</button>
              </div>
            </div>
          </div>

          <div id="exam-setup-err" class="import-feedback feedback-err"></div>

          <div class="modal-actions">
            <button class="btn-retro btn-green" id="btn-begin-official-exam">▶ ${isKm ? 'ចាប់ផ្តើមប្រឡងឥឡូវនេះ' : 'BEGIN PROCTORED EXAM'}</button>
            <button class="btn-retro btn-slate" id="btn-cancel-exam-setup">${escapeHtml(t(save.settings.uiLang).close)}</button>
          </div>
        </div>
      </div>
    `;

    const nameInput = document.getElementById('exam-name-input') as HTMLInputElement;
    const errEl = document.getElementById('exam-setup-err') as HTMLElement;
    const beginBtn = document.getElementById('btn-begin-official-exam') as HTMLButtonElement;

    document.getElementById('exam-dur-group')?.addEventListener('click', (e) => {
      const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('button[data-edur]');
      if (!btn) return;
      selectedDur = Number(btn.dataset.edur) as ExamDurationSec;
      host.querySelectorAll('#exam-dur-group .seg-btn').forEach((b) => b.classList.toggle('active', b === btn));
    });

    document.getElementById('exam-lang-group')?.addEventListener('click', (e) => {
      const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('button[data-elang]');
      if (!btn) return;
      selectedLang = btn.dataset.elang as TypingLang;
      host.querySelectorAll('#exam-lang-group .seg-btn').forEach((b) => b.classList.toggle('active', b === btn));
    });

    document.getElementById('btn-cancel-exam-setup')?.addEventListener('click', () => {
      this.synth.playMenuClick();
      this.clearModalHost();
    });

    beginBtn.addEventListener('click', async () => {
      const candidateName = nameInput.value.trim().replace(/\s+/g, ' ');
      if (candidateName.length < 2) {
        errEl.textContent = isKm
          ? 'សូមបញ្ចូលឈ្មោះយ៉ាងតិច ២ តួអក្សរ។'
          : 'Please enter a valid candidate name (at least 2 characters).';
        this.synth.playWrongKey();
        return;
      }

      beginBtn.disabled = true;
      beginBtn.textContent = '⏳ CREATING VERIFIED SESSION...';
      errEl.textContent = '';

      try {
        this.storage.setPlayerName(candidateName);
        const pgId = this.getMenuPlaygroundId();
        const resp = await fetch('/api/exam/start', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            candidateName,
            typingLang: selectedLang,
            durationSec: selectedDur,
            skinId: save.equippedSkin,
            playgroundId: pgId,
          }),
        });
        const data = (await resp.json()) as ExamSessionBootstrap & { error?: string };
        if (!resp.ok || !data.sessionId) {
          throw new Error(data.error || 'Could not start official exam session.');
        }
        this.synth.playCoin();
        this.launchOfficialExam(data, pgId);
      } catch (err) {
        beginBtn.disabled = false;
        beginBtn.textContent = isKm ? '▶ ចាប់ផ្តើមប្រឡងឥឡូវនេះ' : '▶ BEGIN PROCTORED EXAM';
        errEl.textContent = err instanceof Error ? err.message : 'Network error starting exam.';
        this.synth.playWrongKey();
      }
    });
  }

  private launchOfficialExam(session: ExamSessionBootstrap, playgroundId: PlaygroundId): void {
    this.cleanupScenes();
    this.view = 'official_exam';
    const save = this.storage.getData();

    this.root.innerHTML = `
      <div class="screen typing-test-screen exam-live-screen">
        <header class="hud-bar">
          <div class="hud-group">
            <span class="pill-badge">🛡 OFFICIAL PROCTORED EXAM</span>
            <span class="pill-stat">CANDIDATE: <strong>${escapeHtml(session.candidateName)}</strong></span>
            <span class="pill-mini">${session.typingLang === 'km' ? 'ខ្មែរ NiDA' : 'EN'} · ${session.durationSec}s</span>
          </div>
          <div class="hud-group">
            <span class="pill-stat" id="exam-cp-pill">CHECKPOINTS: <strong>0</strong></span>
            <span class="pill-stat" id="exam-focus-pill">FOCUS: <strong>LOCKED ✓</strong></span>
            <button class="btn-chip" id="btn-exam-abort">ESC ABORT</button>
          </div>
        </header>

        <section class="tt-top-half">
          <div class="tt-telemetry">
            <div class="tt-stat tt-stat-timer"><label>TIME LEFT</label><strong id="ex-time">${session.durationSec}s</strong></div>
            <div class="tt-stat"><label>LIVE WPM</label><strong id="ex-wpm">0</strong></div>
            <div class="tt-stat"><label>ACCURACY</label><strong id="ex-acc">100%</strong></div>
            <div class="tt-stat"><label>WORDS</label><strong id="ex-words">0</strong></div>
          </div>

          <div class="exam-canvas-frame">
            <canvas id="exam-prompt-canvas"></canvas>
            <div class="tt-hint-bar">
              🛡 ANTI-CHEAT ACTIVE: Type directly now · SPACE after each completed word · Do NOT switch tabs or paste!
            </div>
          </div>
        </section>

        <section class="tt-bottom-half">
          <canvas id="exam-runner-canvas"></canvas>
        </section>

        <div id="modal-host"></div>
      </div>
    `;

    const promptCanvas = document.getElementById('exam-prompt-canvas') as HTMLCanvasElement;
    const runnerCanvas = document.getElementById('exam-runner-canvas') as HTMLCanvasElement;

    this.activeExam = new OfficialExamScene(
      promptCanvas,
      runnerCanvas,
      this.sprites,
      this.synth,
      session,
      { skinId: save.equippedSkin, playgroundId },
      {
        onHudUpdate: (hud) => this.updateOfficialExamHud(hud),
        onResult: (res) => this.handleOfficialExamResult(res),
        onAbort: () => {
          this.synth.playMenuClick();
          this.renderMenu();
        },
      }
    );
    this.activeExam.start();

    document.getElementById('btn-exam-abort')?.addEventListener('click', () => {
      this.synth.playMenuClick();
      this.renderMenu();
    });
  }

  private updateOfficialExamHud(hud: OfficialExamHudSnapshot): void {
    const set = (id: string, val: string) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };
    set('ex-time', `${hud.timeRemainingSec}s`);
    set('ex-wpm', String(hud.netWpm));
    set('ex-acc', `${hud.accuracy}%`);
    set('ex-words', String(hud.completedWords));
    const cpEl = document.getElementById('exam-cp-pill');
    if (cpEl) cpEl.innerHTML = `CHECKPOINTS: <strong>${hud.checkpointsSent}</strong>`;
    const focEl = document.getElementById('exam-focus-pill');
    if (focEl) {
      focEl.innerHTML =
        hud.blurCount === 0
          ? `FOCUS: <strong style="color:#4ade80">LOCKED ✓</strong>`
          : `FOCUS: <strong style="color:#ff4d6d">LOST (${hud.blurCount}x)</strong>`;
    }
  }

  private handleOfficialExamResult(res: ExamSubmitResponse): void {
    if (res.passed && res.verified && res.certificate) {
      this.storage.addVerifiedCertId(res.certificate.certId);
      this.openVerifiedCertificateModal(res.certificate, () => this.renderMenu());
      return;
    }

    const host = document.getElementById('modal-host');
    if (!host) return;
    const isKm = this.getUiLang() === 'km';
    const reasonsList = (res.reasons && res.reasons.length > 0 ? res.reasons : [res.error || 'VERIFICATION_FAILED']).map(
      (code) => {
        const mapped = REJECT_REASON_LABELS[code];
        return mapped ? (isKm ? mapped.km : mapped.en) : code;
      }
    );

    host.innerHTML = `
      <div class="modal-backdrop">
        <div class="retro-modal">
          <div class="modal-eyebrow">🛡 SERVER ANTI-CHEAT AUDIT VERDICT</div>
          <h2 class="modal-title text-red">${isKm ? 'មិនទទួលបានវិញ្ញាបនបត្រ' : 'EXAM NOT CERTIFIED'}</h2>
          <p class="save-desc">
            ${isKm ? 'ការប្រឡងនេះមិនបានបំពេញលក្ខខណ្ឌផ្ទៀងផ្ទាត់សុវត្ថិភាពរបស់ម៉ាស៊ីនមេទេ (គ្មានវិញ្ញាបនបត្រត្រូវបានចេញឡើយ)៖' : 'This attempt did not pass server-side verification or qualification rules (no certificate was stored in the database):'}
          </p>

          <ul class="reject-reason-list">
            ${reasonsList.map((r) => `<li>✕ ${escapeHtml(r)}</li>`).join('')}
          </ul>

          ${
            res.metrics
              ? `
            <div class="results-grid">
              <div class="result-box"><label>NET WPM</label><strong>${res.metrics.netWpm}</strong></div>
              <div class="result-box"><label>ACCURACY</label><strong>${res.metrics.accuracy}%</strong></div>
              <div class="result-box"><label>WORDS</label><strong>${res.metrics.completedWords}</strong></div>
              <div class="result-box"><label>INTEGRITY</label><strong>${res.metrics.integrityScore}/100</strong></div>
            </div>
          `
              : ''
          }

          <div class="modal-actions">
            <button class="btn-retro btn-gold" id="btn-ex-retry">↻ RETRY OFFICIAL EXAM</button>
            <button class="btn-retro btn-slate" id="btn-ex-menu">← MAIN MENU</button>
          </div>
        </div>
      </div>
    `;

    document.getElementById('btn-ex-retry')?.addEventListener('click', () => {
      this.synth.playMenuClick();
      this.renderMenu();
      this.openExamSetupModal();
    });
    document.getElementById('btn-ex-menu')?.addEventListener('click', () => {
      this.synth.playMenuClick();
      this.renderMenu();
    });
  }

  // ---------------- VERIFIED CERTIFICATE MODAL (DB-BACKED + QR CODE) ----------------

  private openVerifiedCertificateModal(cert: VerifiedCertificateRecord, onClose?: () => void): void {
    const host = document.getElementById('modal-host');
    if (!host) return;
    const tr = t(this.getUiLang());

    host.innerHTML = `
      <div class="modal-backdrop">
        <div class="retro-modal modal-cert">
          <div class="cert-header-bar">
            <div>
              <div class="modal-eyebrow">✓ POSTGRESQL DATABASE VERIFIED · QR CODE & HMAC SIGNED</div>
              <h2 class="modal-title text-gold">${escapeHtml(cert.certId)} — ${escapeHtml(cert.candidateName)}</h2>
            </div>
            <button class="btn-retro btn-slate" id="btn-cert-close">${escapeHtml(tr.close)}</button>
          </div>

          <div class="cert-verify-url-bar">
            <span>🔗 QR VERIFY URL:</span>
            <input type="text" id="cert-url-box" class="cert-url-input" readonly value="${escapeHtml(cert.verifyUrl)}" />
            <button class="btn-chip btn-gold-chip" id="btn-copy-verify-url">COPY LINK</button>
            <button class="btn-chip" id="btn-open-verify-page">OPEN VERIFY PAGE ↗</button>
          </div>

          <div class="cert-preview-wrap">
            <canvas id="cert-preview-canvas" width="1200" height="850"></canvas>
          </div>

          <div class="modal-actions">
            <button class="btn-retro btn-green" id="btn-cert-download">⬇ ${escapeHtml(tr.certDownloadPng)}</button>
            <button class="btn-retro btn-gold" id="btn-cert-print">🖨 ${escapeHtml(tr.certPrintPdf)}</button>
            <button class="btn-retro btn-slate" id="btn-cert-done">${escapeHtml(tr.close)}</button>
          </div>
        </div>
      </div>
    `;

    const canvas = document.getElementById('cert-preview-canvas') as HTMLCanvasElement;
    renderVerifiedCertificateOption03(canvas, cert, this.sprites);

    document.getElementById('btn-copy-verify-url')?.addEventListener('click', async (e) => {
      const btn = e.currentTarget as HTMLButtonElement;
      const inp = document.getElementById('cert-url-box') as HTMLInputElement;
      this.synth.playCoin();
      await copyToClipboardOffline(cert.verifyUrl, inp);
      btn.textContent = 'COPIED ✓';
    });

    document.getElementById('btn-open-verify-page')?.addEventListener('click', () => {
      this.synth.playMenuClick();
      window.history.pushState({}, '', `/verify/${cert.certId}`);
      void this.renderVerifyPage(cert.certId);
    });

    document.getElementById('btn-cert-download')?.addEventListener('click', () => {
      this.synth.playStageClear();
      downloadCertificatePng(canvas, cert.certId);
    });

    document.getElementById('btn-cert-print')?.addEventListener('click', () => {
      this.synth.playMenuClick();
      printCertificate(canvas);
    });

    const closeCert = () => {
      this.synth.playMenuClick();
      this.clearModalHost();
      if (onClose) onClose();
    };
    document.getElementById('btn-cert-close')?.addEventListener('click', closeCert);
    document.getElementById('btn-cert-done')?.addEventListener('click', closeCert);
  }

  private openVerifyLookupModal(): void {
    const host = document.getElementById('modal-host');
    if (!host) return;
    const save = this.storage.getData();
    const isKm = save.settings.uiLang === 'km';
    const myIds = save.verifiedCertIds;

    host.innerHTML = `
      <div class="modal-backdrop">
        <div class="retro-modal modal-save">
          <div class="modal-eyebrow">🔍 POSTGRESQL PUBLIC CERTIFICATE LEDGER</div>
          <h2 class="modal-title text-gold">${isKm ? 'ផ្ទៀងផ្ទាត់វិញ្ញាបនបត្រផ្លូវការ' : 'VERIFY OFFICIAL CERTIFICATE'}</h2>
          <p class="save-desc">
            ${isKm ? 'បញ្ចូលលេខកូដវិញ្ញាបនបត្រ (AKQ-XXXX-XXXX-XXXX) ឬស្កេន QR លើវិញ្ញាបនបត្រ ដើម្បីផ្ទៀងផ្ទាត់ទិន្នន័យពិតពី Database ។' : 'Enter a Certificate Serial (AKQ-XXXX-XXXX-XXXX) or scan its QR code to verify authentic exam results directly from PostgreSQL.'}
          </p>

          <label class="field-label" for="lookup-cert-input">CERTIFICATE SERIAL ID:</label>
          <div class="cert-controls-row">
            <input type="text" id="lookup-cert-input" class="cert-name-input" placeholder="AKQ-XXXX-XXXX-XXXX" maxlength="24" />
            <button class="btn-retro btn-green" id="btn-do-verify-lookup">🔍 VERIFY</button>
          </div>
          <div id="lookup-err" class="import-feedback feedback-err"></div>

          ${
            myIds.length > 0
              ? `
            <hr class="modal-divider" />
            <div class="field-label">${isKm ? 'វិញ្ញាបនបត្រផ្លូវការដែលអ្នកបានប្រឡងជាប់៖' : 'YOUR EARNED VERIFIED CERTIFICATES:'}</div>
            <div class="my-certs-list">
              ${myIds
                .map(
                  (id) =>
                    `<button class="btn-chip btn-gold-chip" data-open-cert="${escapeHtml(id)}">🏆 ${escapeHtml(id)}</button>`
                )
                .join('')}
            </div>
          `
              : `
            <hr class="modal-divider" />
            <p class="save-desc">${isKm ? 'អ្នកមិនទាន់មានវិញ្ញាបនបត្រផ្លូវការទេ។ សូមប្រឡងផ្លូវការដើម្បីទទួលបានវិញ្ញាបនបត្រមាន QR ពិត!' : 'No official certificates earned on this browser yet. Complete an Official Proctored Exam to earn a tamper-proof QR certificate!'}</p>
          `
          }

          <div class="modal-actions">
            <button class="btn-retro btn-cert" id="btn-lookup-take-exam">🛡 TAKE OFFICIAL EXAM</button>
            <button class="btn-retro btn-slate" id="btn-close-lookup">${escapeHtml(t(save.settings.uiLang).close)}</button>
          </div>
        </div>
      </div>
    `;

    const input = document.getElementById('lookup-cert-input') as HTMLInputElement;
    const errEl = document.getElementById('lookup-err') as HTMLElement;

    const verifyAndOpen = (rawId: string) => {
      const clean = rawId.trim().toUpperCase();
      if (!/^AKQ-[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{4}$/.test(clean)) {
        errEl.textContent = 'Format must be AKQ-XXXX-XXXX-XXXX';
        this.synth.playWrongKey();
        return;
      }
      this.synth.playCoin();
      window.history.pushState({}, '', `/verify/${clean}`);
      void this.renderVerifyPage(clean);
    };

    document.getElementById('btn-do-verify-lookup')?.addEventListener('click', () => verifyAndOpen(input.value));
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') verifyAndOpen(input.value);
    });

    host.querySelectorAll<HTMLButtonElement>('[data-open-cert]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.openCert;
        if (id) verifyAndOpen(id);
      });
    });

    document.getElementById('btn-lookup-take-exam')?.addEventListener('click', () => {
      this.synth.playMenuClick();
      this.openExamSetupModal();
    });
    document.getElementById('btn-close-lookup')?.addEventListener('click', () => {
      this.synth.playMenuClick();
      this.clearModalHost();
    });
  }

  // ---------------- WORLD SELECT (2x2 GRID FOR 4 WORLDS / 12 STAGES) ----------------

  private renderWorldSelect(): void {
    this.cleanupScenes();
    this.view = 'world_select';

    const save = this.storage.getData();
    const s = save.settings;
    const tr = t(s.uiLang);
    const allUnlocked = save.unlockedStages.length >= STAGE_ORDER.length;

    const worldsHtml = ([1, 2, 3, 4] as const)
      .map((wNum) => {
        const meta = tr.worldNames[wNum];
        const stages = STAGE_ORDER.filter((id) => ADVENTURE_STAGES[id].world === wNum);
        const cards = stages
          .map((id) => {
            const cfg = ADVENTURE_STAGES[id];
            const unlocked = this.storage.isStageUnlocked(id);
            const rec = this.storage.getStageRecord(id);
            const stars = rec?.stars ?? 0;
            const starStr = `${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}`;
            const titleText = s.uiLang === 'km' ? cfg.titleKm : cfg.title;
            return `
              <button
                class="stage-card ${unlocked ? '' : 'stage-locked'} ${cfg.isBoss ? 'stage-boss' : ''}"
                data-stage="${id}"
                ${unlocked ? '' : 'disabled'}
              >
                <div class="stage-top">
                  <span class="stage-id">${cfg.isBoss ? 'BOSS ' : ''}${id}</span>
                  <span class="stage-stars">${unlocked ? starStr : tr.locked}</span>
                </div>
                <div class="stage-name">${escapeHtml(titleText)}</div>
                <div class="stage-meta">
                  ${
                    rec && rec.highScore > 0
                      ? `HI: ${rec.highScore} · ${rec.bestWpm} WPM`
                      : unlocked
                        ? cfg.isBoss
                          ? escapeHtml(tr.defeatBoss)
                          : escapeHtml(tr.defeatTargets.replace('{n}', String(cfg.targetDefeats)))
                        : escapeHtml(tr.clearPrev)
                  }
                </div>
              </button>
            `;
          })
          .join('');

        return `
          <section class="world-block world-theme-${wNum}">
            <div class="world-header">
              <div>
                <h3>${escapeHtml(meta.name)}</h3>
                <p>${escapeHtml(meta.desc)}</p>
              </div>
              <span class="world-badge">${escapeHtml(meta.badge)}</span>
            </div>
            <div class="stage-grid">${cards}</div>
          </section>
        `;
      })
      .join('');

    this.root.innerHTML = `
      <div class="screen menu-screen">
        <canvas id="menu-bg-canvas" class="menu-bg-canvas"></canvas>
        <div class="menu-overlay">
          <header class="top-utility-bar">
            <div class="utility-left">
              <button class="btn-chip btn-back" id="btn-back-menu">${escapeHtml(tr.backMenu)}</button>
              <span class="pill-badge">${escapeHtml(tr.campaignBadge)}</span>
              <span class="pill-stat pill-coin">🪙 <strong>${save.coins}</strong></span>
            </div>
            <div class="utility-right">
              <button class="btn-chip btn-gold-chip" id="btn-ws-shop">🛍 ${escapeHtml(tr.shopBtn)}</button>
              <div class="segmented">
                <button class="seg-btn ${s.typingLang === 'en' ? 'active' : ''}" id="btn-ws-type-en">TYPE: EN</button>
                <button class="seg-btn ${s.typingLang === 'km' ? 'active' : ''}" id="btn-ws-type-km">TYPE: ខ្មែរ</button>
              </div>
              <button class="btn-chip" id="btn-toggle-guide">${escapeHtml(tr.fingerGuide)}: ${s.fingerGuide ? tr.on : tr.off}</button>
              ${
                allUnlocked
                  ? `<span class="pill-stat">${escapeHtml(tr.allStagesOpen)}</span>`
                  : `<button class="btn-chip btn-gold-chip" id="btn-unlock-all">${escapeHtml(tr.unlockAll)}</button>`
              }
              <button class="btn-chip" id="btn-toggle-sfx">${escapeHtml(tr.sfx)}: ${s.soundEnabled ? tr.on : tr.off}</button>
              <button class="btn-chip" id="btn-toggle-music">${escapeHtml(tr.music)}: ${s.musicEnabled ? tr.on : tr.off}</button>
              <button class="btn-chip" id="btn-fullscreen">F11</button>
            </div>
          </header>

          <main class="world-select-grid-2x2">
            ${worldsHtml}
          </main>
        </div>
        <div id="modal-host"></div>
      </div>
    `;

    this.startMenuBackdrop(document.getElementById('menu-bg-canvas') as HTMLCanvasElement);

    document.getElementById('btn-back-menu')?.addEventListener('click', () => {
      this.synth.playMenuClick();
      this.renderMenu();
    });
    document.getElementById('btn-ws-shop')?.addEventListener('click', () => {
      this.synth.playMenuClick();
      this.openShopModal('skins', () => this.renderWorldSelect());
    });
    document.getElementById('btn-ws-type-en')?.addEventListener('click', () => {
      this.synth.playMenuClick();
      this.storage.updateSettings({ typingLang: 'en' });
      this.renderWorldSelect();
    });
    document.getElementById('btn-ws-type-km')?.addEventListener('click', () => {
      this.synth.playMenuClick();
      this.storage.updateSettings({ typingLang: 'km' });
      this.renderWorldSelect();
    });
    document.getElementById('btn-toggle-guide')?.addEventListener('click', () => {
      this.synth.playMenuClick();
      this.storage.updateSettings({ fingerGuide: !this.storage.getSettings().fingerGuide });
      this.renderWorldSelect();
    });
    document.getElementById('btn-unlock-all')?.addEventListener('click', () => {
      this.synth.playCoin();
      this.storage.unlockAllStages();
      this.renderWorldSelect();
    });
    this.root.querySelectorAll<HTMLButtonElement>('.stage-card[data-stage]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.stage as StageId | undefined;
        if (!id || !this.storage.isStageUnlocked(id)) return;
        this.synth.playMenuClick();
        this.launchAdventureStage(id);
      });
    });

    this.bindUtilityBarButtons(() => this.renderWorldSelect());
  }

  private bindUtilityBarButtons(rerender: () => void): void {
    document.getElementById('btn-toggle-sfx')?.addEventListener('click', (e) => {
      (e.currentTarget as HTMLButtonElement).blur();
      const next = !this.storage.getSettings().soundEnabled;
      this.storage.updateSettings({ soundEnabled: next });
      this.applySettings();
      if (next) this.synth.playMenuClick();
      rerender();
    });
    document.getElementById('btn-toggle-music')?.addEventListener('click', (e) => {
      (e.currentTarget as HTMLButtonElement).blur();
      const next = !this.storage.getSettings().musicEnabled;
      this.storage.updateSettings({ musicEnabled: next });
      this.applySettings();
      this.synth.playMenuClick();
      rerender();
    });
    document.getElementById('btn-toggle-crt')?.addEventListener('click', (e) => {
      (e.currentTarget as HTMLButtonElement).blur();
      const next = !this.storage.getSettings().crtScanlines;
      this.storage.updateSettings({ crtScanlines: next });
      this.applySettings();
      this.synth.playMenuClick();
      rerender();
    });
    document.getElementById('btn-fullscreen')?.addEventListener('click', (e) => {
      (e.currentTarget as HTMLButtonElement).blur();
      this.synth.playMenuClick();
      void this.toggleFullscreen();
    });
  }

  private startMenuBackdrop(canvas: HTMLCanvasElement): void {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = Math.max(640, window.innerWidth);
      const h = Math.max(480, window.innerHeight);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    this.menuBgLastMs = performance.now();

    const tick = (nowMs: number) => {
      if (this.view !== 'menu' && this.view !== 'world_select') return;
      this.menuBgRaf = window.requestAnimationFrame(tick);

      const dt = Math.min(0.05, Math.max(0, (nowMs - this.menuBgLastMs) / 1000));
      this.menuBgLastMs = nowMs;
      this.menuBgTime += dt;
      this.menuBgScroll += 68 * dt;

      const w = window.innerWidth;
      const h = window.innerHeight;
      const groundY = h - 78;
      const pgId = this.getMenuPlaygroundId();
      const skinId = this.storage.getData().equippedSkin;

      this.sprites.drawPlaygroundBackground(ctx, w, h, this.menuBgScroll, pgId, this.menuBgTime, groundY);

      const step = Math.floor(this.menuBgTime * 7) % 2;
      const pose = step === 0 ? 'run' : 'idle';
      const heroScale = 4.5;
      const bottomRow = this.sprites.getHeroBottomRow(skinId, pose);
      const heroY = groundY - bottomRow * heroScale + (step === 0 ? -4 : 0);
      this.sprites.drawHeroSkin(ctx, skinId, pose, Math.round(w * 0.08), heroY, heroScale);

      const coinFrames: CommonSpriteName[] = ['coin_1', 'coin_2', 'coin_3', 'coin_4'];
      const coinSpr = coinFrames[Math.floor(this.menuBgTime * 10) % coinFrames.length];
      for (let i = 0; i < 3; i++) {
        const cx = w - ((this.menuBgScroll * 0.9 + i * 280) % (w + 180));
        const cy = groundY - 114 + Math.sin(this.menuBgTime * 4 + i) * 8;
        this.sprites.drawSprite(ctx, coinSpr, cx, cy, 2.8);
      }
    };

    this.menuBgRaf = window.requestAnimationFrame(tick);
  }

  // ---------------- ADVENTURE MODE (100% LOCAL) ----------------

  private launchAdventureStage(stageId: StageId): void {
    this.cleanupScenes();
    this.view = 'adventure';
    this.currentStageId = stageId;
    const cfg = ADVENTURE_STAGES[stageId];
    const save = this.storage.getData();
    const settings = save.settings;
    const tr = t(settings.uiLang);
    const initialGuide = cfg.world === 1 || settings.typingLang === 'km' ? settings.fingerGuide : false;
    const titleText = settings.uiLang === 'km' ? cfg.titleKm : cfg.title;
    const playgroundId = this.resolveStagePlaygroundId(stageId);

    this.root.innerHTML = `
      <div class="screen game-screen">
        <header class="hud-bar">
          <div class="hud-group">
            <span class="hud-stage-tag">${escapeHtml(cfg.id)} · ${escapeHtml(titleText)}</span>
            <div class="hud-hearts" id="hud-hearts"></div>
            <span class="pill-mini">${settings.typingLang === 'km' ? 'ខ្មែរ NiDA' : 'EN'}</span>
          </div>
          <div class="hud-group hud-stats-mid">
            <div class="hud-cell"><label>${escapeHtml(tr.score)}</label><strong id="hud-score">0</strong></div>
            <div class="hud-cell"><label>${escapeHtml(tr.coins)}</label><strong id="hud-coins">0</strong></div>
            <div class="hud-cell"><label>${escapeHtml(cfg.isBoss ? tr.bossHp : tr.progress)}</label><strong id="hud-progress">0/${cfg.targetDefeats}</strong></div>
            <div class="hud-cell"><label>${escapeHtml(tr.wpm)}</label><strong id="hud-wpm">0</strong></div>
            <div class="hud-cell"><label>${escapeHtml(tr.acc)}</label><strong id="hud-acc">100%</strong></div>
            <div class="hud-cell"><label>${escapeHtml(tr.streak)}</label><strong id="hud-streak">0 (1x)</strong></div>
          </div>
          <div class="hud-group">
            <button class="btn-chip" id="btn-adv-guide">${escapeHtml(tr.guideShort)}: ${initialGuide ? tr.on : tr.off}</button>
            <button class="btn-chip" id="btn-adv-pause">${escapeHtml(tr.pauseBtn)}</button>
          </div>
        </header>
        <div class="canvas-stage-wrap">
          <canvas id="adventure-canvas"></canvas>
        </div>
        <div id="modal-host"></div>
      </div>
    `;

    const canvas = document.getElementById('adventure-canvas') as HTMLCanvasElement;
    this.activeAdventure = new AdventureScene(
      canvas,
      this.sprites,
      this.synth,
      stageId,
      {
        fingerGuide: initialGuide,
        typingLang: settings.typingLang,
        uiLang: settings.uiLang,
        skinId: save.equippedSkin,
        playgroundId,
      },
      {
        onHudUpdate: (hud) => this.updateAdventureHud(hud),
        onComplete: (outcome) => this.showAdventureOutcomeModal(outcome),
        onPauseRequest: () => this.togglePauseModal(),
      }
    );
    this.activeAdventure.start();

    document.getElementById('btn-adv-guide')?.addEventListener('click', (e) => {
      const btn = e.currentTarget as HTMLButtonElement;
      btn.blur();
      this.synth.playMenuClick();
      const next = !this.storage.getSettings().fingerGuide;
      this.storage.updateSettings({ fingerGuide: next });
      this.activeAdventure?.setFingerGuide(next);
      btn.textContent = `${tr.guideShort}: ${next ? tr.on : tr.off}`;
    });

    document.getElementById('btn-adv-pause')?.addEventListener('click', (e) => {
      (e.currentTarget as HTMLButtonElement).blur();
      this.synth.playMenuClick();
      this.togglePauseModal();
    });
  }

  private updateAdventureHud(hud: AdventureHudSnapshot): void {
    const heartsEl = document.getElementById('hud-hearts');
    if (heartsEl) {
      heartsEl.textContent = `${'♥'.repeat(hud.hp)}${'♡'.repeat(Math.max(0, hud.maxHp - hud.hp))}`;
    }
    const set = (id: string, val: string) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };
    set('hud-score', String(hud.score));
    set('hud-coins', String(hud.coins));
    set(
      'hud-progress',
      hud.isBoss ? `${hud.bossHp}/${hud.bossMaxHp}` : `${hud.defeats}/${hud.targetDefeats}`
    );
    set('hud-wpm', String(hud.wpm));
    set('hud-acc', `${hud.accuracy}%`);
    set('hud-streak', `${hud.streak} (${hud.comboMultiplier}x)`);
  }

  private showAdventureOutcomeModal(outcome: AdventureOutcome): void {
    const uiLang = this.getUiLang();
    const tr = t(uiLang);
    const cfg = ADVENTURE_STAGES[outcome.stageId];
    const saved = this.storage.recordStageOutcome({
      stageId: outcome.stageId,
      stageTitleEn: cfg.title,
      stageTitleKm: cfg.titleKm,
      isBoss: cfg.isBoss,
      cleared: outcome.cleared,
      score: outcome.score,
      wpm: outcome.netWpm,
      rawWpm: outcome.rawWpm,
      accuracy: outcome.accuracy,
      consistency: outcome.consistency,
      stars: outcome.stars,
      coinsEarned: outcome.coins,
      defeats: outcome.defeats,
      typingLang: this.storage.getSettings().typingLang,
      keyStats: outcome.keyStats,
    });

    const nextStage = outcome.cleared ? getNextStageId(outcome.stageId) : null;
    const host = document.getElementById('modal-host');
    if (!host) return;

    const titleText = uiLang === 'km' ? cfg.titleKm : cfg.title;
    const starLine = outcome.cleared
      ? `<div class="outcome-stars">${'★'.repeat(outcome.stars)}${'☆'.repeat(3 - outcome.stars)}</div>`
      : '';
    const unlocksHtml = renderUnlockBadges(saved.newUnlocks, uiLang, tr.unlockedReward);

    host.innerHTML = `
      <div class="modal-backdrop">
        <div class="retro-modal">
          <div class="modal-eyebrow">${outcome.stageId} · ${escapeHtml(titleText)}</div>
          <h2 class="modal-title ${outcome.cleared ? 'text-gold' : 'text-red'}">
            ${outcome.cleared ? (cfg.isBoss ? escapeHtml(tr.bossDefeated) : escapeHtml(tr.stageClear)) : escapeHtml(tr.stageFailed)}
          </h2>
          ${starLine}
          ${saved.newHighScore && outcome.score > 0 ? `<div class="badge-pb">${escapeHtml(tr.newHighScore)}</div>` : ''}
          ${saved.unlockedNext ? `<div class="badge-unlock">${escapeHtml(tr.unlockedStage.replace('{id}', saved.unlockedNext))}</div>` : ''}
          ${unlocksHtml}

          <div class="results-grid">
            <div class="result-box"><label>${escapeHtml(tr.score)}</label><strong>${outcome.score}</strong></div>
            <div class="result-box"><label>${escapeHtml(tr.netWpm)}</label><strong>${outcome.netWpm}</strong></div>
            <div class="result-box"><label>${escapeHtml(tr.accuracy)}</label><strong>${outcome.accuracy}%</strong></div>
            <div class="result-box result-highlight"><label>🪙 ${escapeHtml(tr.coins)}</label><strong>+${outcome.coins + (outcome.cleared ? (cfg.isBoss ? 80 : 25) : 0)}</strong></div>
          </div>

          ${renderWeakKeysBlock(outcome.weakKeys, tr.top3Missed, tr.flawlessRun)}

          <div class="modal-actions">
            ${
              nextStage
                ? `<button class="btn-retro btn-green" id="btn-out-next">${escapeHtml(tr.nextStage.replace('{id}', nextStage))}</button>`
                : ''
            }
            <button class="btn-retro btn-cert" id="btn-out-exam">${escapeHtml(tr.examTakeCertBtn)}</button>
            <button class="btn-retro btn-shop" id="btn-out-shop">🛍 ${escapeHtml(tr.shopBtn)}</button>
            <button class="btn-retro btn-gold" id="btn-out-retry">${escapeHtml(tr.playAgain)}</button>
            <button class="btn-retro btn-slate" id="btn-out-menu">${escapeHtml(tr.mainMenuBtn)}</button>
          </div>
        </div>
      </div>
    `;

    document.getElementById('btn-out-exam')?.addEventListener('click', () => {
      this.synth.playMenuClick();
      this.renderMenu();
      this.openExamSetupModal();
    });
    document.getElementById('btn-out-shop')?.addEventListener('click', () => {
      this.synth.playMenuClick();
      this.openShopModal('skins', () => this.renderWorldSelect());
    });
    document.getElementById('btn-out-next')?.addEventListener('click', () => {
      this.synth.playMenuClick();
      if (nextStage) this.launchAdventureStage(nextStage);
    });
    document.getElementById('btn-out-retry')?.addEventListener('click', () => {
      this.synth.playMenuClick();
      this.launchAdventureStage(outcome.stageId);
    });
    document.getElementById('btn-out-menu')?.addEventListener('click', () => {
      this.synth.playMenuClick();
      this.renderMenu();
    });
  }

  // ---------------- PRACTICE TYPING TEST MODE (100% LOCAL) ----------------

  private launchTypingTest(): void {
    this.cleanupScenes();
    this.view = 'typing_test';

    const save = this.storage.getData();
    const settings = save.settings;
    const tr = t(settings.uiLang);
    const durations: TypingDuration[] = [15, 30, 60, 120];
    const pools: TypingPoolId[] = ['common', 'numbers_symbols', 'quotes_code'];
    const activePg = save.unlockedPlaygrounds.includes(settings.typingTestPlayground)
      ? settings.typingTestPlayground
      : 'angkor_sunrise';
    const pgLabel =
      settings.uiLang === 'km' ? PLAYGROUNDS[activePg].nameKm : PLAYGROUNDS[activePg].nameEn;

    this.root.innerHTML = `
      <div class="screen typing-test-screen">
        <header class="hud-bar tt-toolbar">
          <div class="hud-group">
            <button class="btn-chip btn-back" id="btn-tt-menu">${escapeHtml(tr.backMenu)}</button>
            <div class="segmented" id="tt-duration-group">
              ${durations
                .map(
                  (d) =>
                    `<button class="seg-btn ${d === this.testDuration ? 'active' : ''}" data-dur="${d}">${d}s</button>`
                )
                .join('')}
            </div>
            <div class="segmented" id="tt-pool-group">
              ${pools
                .map(
                  (p) =>
                    `<button class="seg-btn ${p === this.testPool ? 'active' : ''}" data-pool="${p}">${escapeHtml(this.getPoolLabel(p))}</button>`
                )
                .join('')}
            </div>
            <div class="segmented" id="tt-lang-group">
              <button class="seg-btn ${settings.typingLang === 'en' ? 'active' : ''}" data-lang="en">EN</button>
              <button class="seg-btn ${settings.typingLang === 'km' ? 'active' : ''}" data-lang="km">ខ្មែរ</button>
            </div>
          </div>

          <div class="hud-group">
            <button class="btn-chip" id="btn-tt-playground" title="Switch Unlocked Playground">
              ${escapeHtml(tr.ttPlaygroundLabel)}: ${escapeHtml(pgLabel)}
            </button>
            <button class="btn-chip ${settings.strictBackspace ? 'chip-active' : ''}" id="btn-tt-strict">
              ${settings.strictBackspace ? escapeHtml(tr.strictBackspace) : escapeHtml(tr.arcadeForgiving)}
            </button>
            <button class="btn-chip btn-gold-chip" id="btn-tt-restart">${escapeHtml(tr.tabRestart)}</button>
            <button class="btn-chip" id="btn-tt-pause">${escapeHtml(tr.pauseBtn)}</button>
          </div>
        </header>

        <section class="tt-top-half">
          <div class="tt-telemetry">
            <div class="tt-stat tt-stat-timer"><label>${escapeHtml(tr.time)}</label><strong id="tt-time">${this.testDuration}s</strong></div>
            <div class="tt-stat"><label>${escapeHtml(tr.netWpm)}</label><strong id="tt-wpm">0</strong></div>
            <div class="tt-stat"><label>${escapeHtml(tr.rawWpm)}</label><strong id="tt-raw">0</strong></div>
            <div class="tt-stat"><label>${escapeHtml(tr.accuracy)}</label><strong id="tt-acc">100%</strong></div>
            <div class="tt-stat"><label>${escapeHtml(tr.consistency)}</label><strong id="tt-cons">100%</strong></div>
            <div class="tt-stat"><label>🪙 ${escapeHtml(tr.coins)}</label><strong id="tt-coins">0</strong></div>
          </div>

          <div class="tt-ribbon-frame">
            <div class="tt-ribbon-viewport" id="tt-ribbon-viewport">
              <div class="tt-ribbon-track" id="tt-ribbon-track"></div>
            </div>
            <div class="tt-hint-bar" id="tt-hint-bar">
              ${escapeHtml(tr.ttHint)}
            </div>
          </div>
        </section>

        <section class="tt-bottom-half">
          <canvas id="tt-bridge-canvas"></canvas>
        </section>

        <div id="modal-host"></div>
      </div>
    `;

    const viewport = document.getElementById('tt-ribbon-viewport') as HTMLElement;
    const track = document.getElementById('tt-ribbon-track') as HTMLElement;
    const canvas = document.getElementById('tt-bridge-canvas') as HTMLCanvasElement;

    this.activeTypingTest = new TypingTestScene(
      viewport,
      track,
      canvas,
      this.sprites,
      this.synth,
      {
        durationSec: this.testDuration,
        pool: this.testPool,
        strictBackspace: settings.strictBackspace,
        typingLang: settings.typingLang,
        playgroundId: activePg,
        skinId: save.equippedSkin,
      },
      {
        onHudUpdate: (hud) => this.updateTypingTestHud(hud),
        onComplete: (outcome) => this.showTypingTestResultsModal(outcome),
        onPauseRequest: () => this.togglePauseModal(),
      }
    );
    this.activeTypingTest.start();

    document.getElementById('btn-tt-menu')?.addEventListener('click', (e) => {
      (e.currentTarget as HTMLButtonElement).blur();
      this.synth.playMenuClick();
      this.renderMenu();
    });

    document.getElementById('tt-duration-group')?.addEventListener('click', (e) => {
      const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('button[data-dur]');
      if (!btn) return;
      btn.blur();
      const dur = Number(btn.dataset.dur) as TypingDuration;
      if (![15, 30, 60, 120].includes(dur)) return;
      this.synth.playMenuClick();
      this.testDuration = dur;
      this.root.querySelectorAll('#tt-duration-group .seg-btn').forEach((b) => {
        b.classList.toggle('active', b === btn);
      });
      this.clearModalHost();
      this.activeTypingTest?.setConfig({ durationSec: dur });
    });

    document.getElementById('tt-pool-group')?.addEventListener('click', (e) => {
      const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('button[data-pool]');
      if (!btn) return;
      btn.blur();
      const pool = btn.dataset.pool as TypingPoolId;
      this.synth.playMenuClick();
      this.testPool = pool;
      this.root.querySelectorAll('#tt-pool-group .seg-btn').forEach((b) => {
        b.classList.toggle('active', b === btn);
      });
      this.clearModalHost();
      this.activeTypingTest?.setConfig({ pool });
    });

    document.getElementById('tt-lang-group')?.addEventListener('click', (e) => {
      const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('button[data-lang]');
      if (!btn) return;
      btn.blur();
      const lang = btn.dataset.lang as TypingLang;
      this.synth.playMenuClick();
      this.storage.updateSettings({ typingLang: lang });
      this.root.querySelectorAll('#tt-lang-group .seg-btn').forEach((b) => {
        b.classList.toggle('active', b === btn);
      });
      this.clearModalHost();
      this.activeTypingTest?.setConfig({ typingLang: lang });
    });

    document.getElementById('btn-tt-playground')?.addEventListener('click', (e) => {
      const btn = e.currentTarget as HTMLButtonElement;
      btn.blur();
      const unlocked = this.storage.getData().unlockedPlaygrounds;
      if (unlocked.length <= 1) {
        this.synth.playMenuClick();
        this.openShopModal('playgrounds', () => this.launchTypingTest());
        return;
      }
      const cur = this.storage.getSettings().typingTestPlayground;
      const idx = unlocked.indexOf(cur);
      const nextPg = unlocked[(idx + 1) % unlocked.length];
      this.storage.updateSettings({ typingTestPlayground: nextPg });
      this.synth.playMenuClick();
      const nextLabel =
        this.getUiLang() === 'km' ? PLAYGROUNDS[nextPg].nameKm : PLAYGROUNDS[nextPg].nameEn;
      btn.textContent = `${tr.ttPlaygroundLabel}: ${nextLabel}`;
      this.activeTypingTest?.setConfig({ playgroundId: nextPg });
    });

    document.getElementById('btn-tt-strict')?.addEventListener('click', (e) => {
      const btn = e.currentTarget as HTMLButtonElement;
      btn.blur();
      const next = !this.storage.getSettings().strictBackspace;
      this.storage.updateSettings({ strictBackspace: next });
      this.synth.playMenuClick();
      btn.classList.toggle('chip-active', next);
      btn.textContent = next ? tr.strictBackspace : tr.arcadeForgiving;
      this.activeTypingTest?.setConfig({ strictBackspace: next });
    });

    document.getElementById('btn-tt-restart')?.addEventListener('click', (e) => {
      (e.currentTarget as HTMLButtonElement).blur();
      this.synth.playMenuClick();
      this.clearModalHost();
      this.activeTypingTest?.resetTest();
    });

    document.getElementById('btn-tt-pause')?.addEventListener('click', (e) => {
      (e.currentTarget as HTMLButtonElement).blur();
      this.synth.playMenuClick();
      this.togglePauseModal();
    });
  }

  private updateTypingTestHud(hud: TypingTestHudSnapshot): void {
    const set = (id: string, val: string) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };
    set('tt-time', `${hud.timeRemainingSec}s`);
    set('tt-wpm', String(hud.netWpm));
    set('tt-raw', String(hud.rawWpm));
    set('tt-acc', `${hud.accuracy}%`);
    set('tt-cons', `${hud.consistency}%`);
    set('tt-coins', String(hud.coins));
  }

  private showTypingTestResultsModal(outcome: TypingTestOutcome): void {
    const uiLang = this.getUiLang();
    const tr = t(uiLang);
    const saved = this.storage.recordTypingTestResult({
      pool: outcome.pool,
      poolLabelEn: this.getPoolLabel(outcome.pool, 'en'),
      poolLabelKm: this.getPoolLabel(outcome.pool, 'km'),
      durationSec: outcome.durationSec,
      typingLang: outcome.typingLang,
      netWpm: outcome.netWpm,
      rawWpm: outcome.rawWpm,
      accuracy: outcome.accuracy,
      consistency: outcome.consistency,
      coinsEarned: outcome.coinsEarned,
      keyStats: outcome.keyStats,
    });

    const host = document.getElementById('modal-host');
    if (!host) return;
    const unlocksHtml = renderUnlockBadges(saved.newUnlocks, uiLang, tr.unlockedReward);

    host.innerHTML = `
      <div class="modal-backdrop">
        <div class="retro-modal">
          <div class="modal-eyebrow">PRACTICE BENCHMARK (LOCAL) · ${escapeHtml(this.getPoolLabel(outcome.pool))} · ${outcome.durationSec}s</div>
          <h2 class="modal-title text-gold">${escapeHtml(tr.benchmarkComplete)}</h2>
          ${
            saved.isPersonalBest && outcome.netWpm > 0
              ? `<div class="badge-pb">${escapeHtml(tr.newPb)} ${saved.previousBestWpm > 0 ? `(PREV: ${saved.previousBestWpm} WPM)` : ''}</div>`
              : ''
          }
          ${unlocksHtml}

          <div class="results-grid results-grid-4">
            <div class="result-box result-highlight"><label>${escapeHtml(tr.netWpm)}</label><strong>${outcome.netWpm}</strong></div>
            <div class="result-box"><label>${escapeHtml(tr.rawWpm)}</label><strong>${outcome.rawWpm}</strong></div>
            <div class="result-box"><label>${escapeHtml(tr.accuracy)}</label><strong>${outcome.accuracy}%</strong></div>
            <div class="result-box"><label>${escapeHtml(tr.consistency)}</label><strong>${outcome.consistency}%</strong></div>
          </div>

          <div class="sub-metrics-row">
            <span>CHARS: <strong>${outcome.correctChars}</strong> OK / <strong class="text-red">${outcome.incorrectChars}</strong> MISS</span>
            <span>WORDS: <strong>${outcome.completedWords}</strong></span>
            <span>🪙 ${escapeHtml(tr.coins)}: <strong class="text-gold">+${outcome.coinsEarned + 15}</strong></span>
          </div>

          ${renderWeakKeysBlock(outcome.topMissedKeys, tr.top3Missed, tr.flawlessRun)}

          <div class="modal-actions">
            <button class="btn-retro btn-cert" id="btn-res-exam">${escapeHtml(tr.examTakeCertBtn)}</button>
            <button class="btn-retro btn-shop" id="btn-res-shop">🛍 ${escapeHtml(tr.shopBtn)}</button>
            <button class="btn-retro btn-green" id="btn-res-retry">${escapeHtml(tr.runAgain)}</button>
            <button class="btn-retro btn-slate" id="btn-res-menu">${escapeHtml(tr.mainMenuBtn)}</button>
          </div>
        </div>
      </div>
    `;

    document.getElementById('btn-res-exam')?.addEventListener('click', () => {
      this.synth.playMenuClick();
      this.renderMenu();
      this.openExamSetupModal();
    });
    document.getElementById('btn-res-shop')?.addEventListener('click', () => {
      this.synth.playMenuClick();
      this.openShopModal('skins', () => this.launchTypingTest());
    });
    document.getElementById('btn-res-retry')?.addEventListener('click', () => {
      this.synth.playMenuClick();
      this.clearModalHost();
      this.activeTypingTest?.resetTest();
    });
    document.getElementById('btn-res-menu')?.addEventListener('click', () => {
      this.synth.playMenuClick();
      this.renderMenu();
    });
  }

  // ---------------- HERO SKINS (8) & PLAYGROUNDS (10) SHOP MODAL ----------------

  private openShopModal(initialTab: ShopTab, onClose: () => void): void {
    const host = document.getElementById('modal-host');
    if (!host) return;
    let currentTab: ShopTab = initialTab;

    const renderShop = () => {
      const save = this.storage.getData();
      const lang = save.settings.uiLang;
      const tr = t(lang);

      const skinsGridHtml = HERO_SKIN_ORDER.map((skinId) => {
        const meta = HERO_SKINS[skinId];
        const unlocked = save.unlockedSkins.includes(skinId);
        const equipped = save.equippedSkin === skinId;
        const canAfford = save.coins >= meta.coinCost;
        const imgUrl = this.sprites.getHeroSkinDataUrl(skinId, 'idle', 5);
        const name = lang === 'km' ? meta.nameKm : meta.nameEn;
        const desc = lang === 'km' ? meta.descKm : meta.descEn;
        const milestone = lang === 'km' ? meta.milestone.labelKm : meta.milestone.labelEn;

        let btnHtml = '';
        if (equipped) {
          btnHtml = `<button class="btn-shop-action btn-equipped" disabled>${escapeHtml(tr.shopEquipped)}</button>`;
        } else if (unlocked) {
          btnHtml = `<button class="btn-shop-action btn-equip" data-equip-skin="${skinId}">${escapeHtml(tr.shopEquip)}</button>`;
        } else if (canAfford) {
          btnHtml = `<button class="btn-shop-action btn-buy" data-buy-skin="${skinId}">🪙 ${escapeHtml(tr.shopBuy)} ${meta.coinCost}</button>`;
        } else {
          btnHtml = `<button class="btn-shop-action btn-locked" disabled>🔒 🪙 ${meta.coinCost}</button>`;
        }

        return `
          <div class="shop-card ${equipped ? 'shop-card-equipped' : unlocked ? 'shop-card-owned' : 'shop-card-locked'}" style="--accent:${meta.accent}">
            <div class="shop-card-top">
              <span class="shop-code">#${meta.code}</span>
              <span class="shop-milestone">${escapeHtml(unlocked ? (equipped ? 'ACTIVE' : 'OWNED') : `${tr.shopOrMilestone} ${milestone}`)}</span>
            </div>
            <div class="shop-hero-stage">
              <img src="${imgUrl}" alt="${escapeHtml(name)}" class="shop-hero-img" />
            </div>
            <div class="shop-card-name">${escapeHtml(name)}</div>
            <div class="shop-card-desc">${escapeHtml(desc)}</div>
            ${btnHtml}
          </div>
        `;
      }).join('');

      const autoEquipped = save.equippedPlayground === 'auto';
      const autoCardHtml = `
        <div class="shop-card shop-pg-card ${autoEquipped ? 'shop-card-equipped' : 'shop-card-owned'}" style="--accent:#fbd000">
          <div class="shop-card-top">
            <span class="shop-code">AUTO</span>
            <span class="shop-milestone">ALL 4 WORLDS</span>
          </div>
          <div class="shop-auto-preview">🌍 1-1 → 4-3</div>
          <div class="shop-card-name">${escapeHtml(tr.shopAutoMode)}</div>
          <div class="shop-card-desc">${escapeHtml(tr.shopAutoDesc)}</div>
          ${
            autoEquipped
              ? `<button class="btn-shop-action btn-equipped" disabled>${escapeHtml(tr.shopEquipped)}</button>`
              : `<button class="btn-shop-action btn-equip" data-equip-pg="auto">${escapeHtml(tr.shopEquip)}</button>`
          }
        </div>
      `;

      const pgGridHtml =
        autoCardHtml +
        PLAYGROUND_ORDER.map((pgId) => {
          const meta = PLAYGROUNDS[pgId];
          const unlocked = save.unlockedPlaygrounds.includes(pgId);
          const equipped = save.equippedPlayground === pgId;
          const canAfford = save.coins >= meta.coinCost;
          const name = lang === 'km' ? meta.nameKm : meta.nameEn;
          const desc = lang === 'km' ? meta.descKm : meta.descEn;
          const milestone = lang === 'km' ? meta.milestone.labelKm : meta.milestone.labelEn;

          let btnHtml = '';
          if (equipped) {
            btnHtml = `<button class="btn-shop-action btn-equipped" disabled>${escapeHtml(tr.shopEquipped)}</button>`;
          } else if (unlocked) {
            btnHtml = `<button class="btn-shop-action btn-equip" data-equip-pg="${pgId}">${escapeHtml(tr.shopEquip)}</button>`;
          } else if (canAfford) {
            btnHtml = `<button class="btn-shop-action btn-buy" data-buy-pg="${pgId}">🪙 ${escapeHtml(tr.shopBuy)} ${meta.coinCost}</button>`;
          } else {
            btnHtml = `<button class="btn-shop-action btn-locked" disabled>🔒 🪙 ${meta.coinCost}</button>`;
          }

          return `
            <div class="shop-card shop-pg-card ${equipped ? 'shop-card-equipped' : unlocked ? 'shop-card-owned' : 'shop-card-locked'}" style="--accent:${meta.accent}">
              <div class="shop-card-top">
                <span class="shop-code">#${meta.code}</span>
                <span class="shop-milestone">${escapeHtml(unlocked ? (equipped ? 'ACTIVE' : 'OWNED') : `${tr.shopOrMilestone} ${milestone}`)}</span>
              </div>
              <canvas class="shop-pg-thumb" data-pg-thumb="${pgId}" width="240" height="90"></canvas>
              <div class="shop-card-name">${escapeHtml(name)}</div>
              <div class="shop-card-desc">${escapeHtml(desc)}</div>
              ${btnHtml}
            </div>
          `;
        }).join('');

      host.innerHTML = `
        <div class="modal-backdrop">
          <div class="retro-modal modal-shop">
            <div class="shop-header-row">
              <div>
                <div class="modal-eyebrow">${escapeHtml(tr.shopEyebrow)}</div>
                <h2 class="modal-title text-gold">${escapeHtml(tr.shopTitle)}</h2>
              </div>
              <div class="shop-wallet">🪙 ${escapeHtml(tr.coins)}: <strong>${save.coins}</strong></div>
            </div>

            <div class="shop-tabs">
              <button class="shop-tab-btn ${currentTab === 'skins' ? 'active' : ''}" id="tab-shop-skins">
                🦸 ${escapeHtml(tr.shopTabSkins)} (${save.unlockedSkins.length}/${HERO_SKIN_ORDER.length})
              </button>
              <button class="shop-tab-btn ${currentTab === 'playgrounds' ? 'active' : ''}" id="tab-shop-pgs">
                🗺 ${escapeHtml(tr.shopTabPlaygrounds)} (${save.unlockedPlaygrounds.length}/${PLAYGROUND_ORDER.length})
              </button>
              <button class="btn-retro btn-slate shop-close-top" id="btn-close-shop">${escapeHtml(tr.close)}</button>
            </div>

            <div class="shop-grid ${currentTab === 'playgrounds' ? 'shop-grid-pg' : ''}">
              ${currentTab === 'skins' ? skinsGridHtml : pgGridHtml}
            </div>
          </div>
        </div>
      `;

      if (currentTab === 'playgrounds') {
        host.querySelectorAll<HTMLCanvasElement>('canvas[data-pg-thumb]').forEach((c) => {
          const pgId = c.dataset.pgThumb as PlaygroundId | undefined;
          const ctx = c.getContext('2d');
          if (pgId && ctx) {
            this.sprites.renderPlaygroundThumbnail(ctx, pgId, c.width, c.height);
          }
        });
      }

      document.getElementById('tab-shop-skins')?.addEventListener('click', () => {
        this.synth.playMenuClick();
        currentTab = 'skins';
        renderShop();
      });
      document.getElementById('tab-shop-pgs')?.addEventListener('click', () => {
        this.synth.playMenuClick();
        currentTab = 'playgrounds';
        renderShop();
      });
      document.getElementById('btn-close-shop')?.addEventListener('click', () => {
        this.synth.playMenuClick();
        this.clearModalHost();
        onClose();
      });

      host.querySelectorAll<HTMLButtonElement>('[data-buy-skin]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.buySkin as HeroSkinId;
          if (this.storage.buySkin(id).ok) {
            this.synth.playStageClear();
            renderShop();
          } else {
            this.synth.playWrongKey();
          }
        });
      });
      host.querySelectorAll<HTMLButtonElement>('[data-equip-skin]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.equipSkin as HeroSkinId;
          if (this.storage.equipSkin(id)) {
            this.synth.playCoin();
            renderShop();
          }
        });
      });
      host.querySelectorAll<HTMLButtonElement>('[data-buy-pg]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.buyPg as PlaygroundId;
          if (this.storage.buyPlayground(id).ok) {
            this.synth.playStageClear();
            renderShop();
          } else {
            this.synth.playWrongKey();
          }
        });
      });
      host.querySelectorAll<HTMLButtonElement>('[data-equip-pg]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const sel = btn.dataset.equipPg as PlaygroundSelection;
          if (this.storage.equipPlayground(sel)) {
            this.synth.playCoin();
            renderShop();
          }
        });
      });
    };

    renderShop();
  }

  // ---------------- PAUSE & SAVE CODE MODALS ----------------

  private togglePauseModal(): void {
    if (this.view !== 'adventure' && this.view !== 'typing_test') return;
    const host = document.getElementById('modal-host');
    if (!host) return;

    if (this.paused) {
      this.paused = false;
      this.clearModalHost();
      this.activeAdventure?.setPaused(false);
      this.activeTypingTest?.setPaused(false);
      return;
    }

    this.paused = true;
    this.activeAdventure?.setPaused(true);
    this.activeTypingTest?.setPaused(true);

    const s = this.storage.getSettings();
    const tr = t(s.uiLang);
    const stageCfg = ADVENTURE_STAGES[this.currentStageId];
    const pauseContext =
      this.view === 'adventure'
        ? `${this.currentStageId} · ${s.uiLang === 'km' ? stageCfg.titleKm : stageCfg.title}`
        : `${tr.testTitle} (${this.testDuration}s)`;

    host.innerHTML = `
      <div class="modal-backdrop">
        <div class="retro-modal modal-compact">
          <div class="modal-eyebrow">${escapeHtml(pauseContext)}</div>
          <h2 class="modal-title text-gold">${escapeHtml(tr.pauseTitle)}</h2>
          <div class="pause-toggles">
            <button class="btn-chip" id="pause-sfx">${escapeHtml(tr.sfx)}: ${s.soundEnabled ? tr.on : tr.off}</button>
            <button class="btn-chip" id="pause-music">${escapeHtml(tr.music)}: ${s.musicEnabled ? tr.on : tr.off}</button>
            <button class="btn-chip" id="pause-crt">${escapeHtml(tr.crt)}: ${s.crtScanlines ? tr.on : tr.off}</button>
            <button class="btn-chip" id="pause-fs">F11</button>
          </div>
          <div class="modal-actions modal-actions-col">
            <button class="btn-retro btn-green" id="pause-resume">${escapeHtml(tr.resumeBtn)}</button>
            <button class="btn-retro btn-gold" id="pause-restart">${escapeHtml(tr.restartBtn)}</button>
            ${
              this.view === 'adventure'
                ? `<button class="btn-retro btn-slate" id="pause-worlds">${escapeHtml(tr.worldSelectBtn)}</button>`
                : ''
            }
            <button class="btn-retro btn-slate" id="pause-menu">${escapeHtml(tr.mainMenuBtn)}</button>
          </div>
        </div>
      </div>
    `;

    document.getElementById('pause-resume')?.addEventListener('click', () => {
      this.synth.playMenuClick();
      this.togglePauseModal();
    });
    document.getElementById('pause-restart')?.addEventListener('click', () => {
      this.synth.playMenuClick();
      this.paused = false;
      this.clearModalHost();
      if (this.view === 'adventure') this.activeAdventure?.restart();
      else this.activeTypingTest?.resetTest();
    });
    document.getElementById('pause-worlds')?.addEventListener('click', () => {
      this.synth.playMenuClick();
      this.renderWorldSelect();
    });
    document.getElementById('pause-menu')?.addEventListener('click', () => {
      this.synth.playMenuClick();
      this.renderMenu();
    });
    document.getElementById('pause-sfx')?.addEventListener('click', (e) => {
      const next = !this.storage.getSettings().soundEnabled;
      this.storage.updateSettings({ soundEnabled: next });
      this.applySettings();
      (e.currentTarget as HTMLButtonElement).textContent = `${tr.sfx}: ${next ? tr.on : tr.off}`;
      if (next) this.synth.playMenuClick();
    });
    document.getElementById('pause-music')?.addEventListener('click', (e) => {
      const next = !this.storage.getSettings().musicEnabled;
      this.storage.updateSettings({ musicEnabled: next });
      this.applySettings();
      (e.currentTarget as HTMLButtonElement).textContent = `${tr.music}: ${next ? tr.on : tr.off}`;
      this.synth.playMenuClick();
    });
    document.getElementById('pause-crt')?.addEventListener('click', (e) => {
      const next = !this.storage.getSettings().crtScanlines;
      this.storage.updateSettings({ crtScanlines: next });
      this.applySettings();
      (e.currentTarget as HTMLButtonElement).textContent = `${tr.crt}: ${next ? tr.on : tr.off}`;
      this.synth.playMenuClick();
    });
    document.getElementById('pause-fs')?.addEventListener('click', () => {
      this.synth.playMenuClick();
      void this.toggleFullscreen();
    });
  }

  private openSaveCodeModal(): void {
    const host = document.getElementById('modal-host');
    if (!host) return;
    const tr = t(this.getUiLang());
    const currentCode = this.storage.exportSaveCode();

    host.innerHTML = `
      <div class="modal-backdrop">
        <div class="retro-modal modal-save">
          <div class="modal-eyebrow">${escapeHtml(tr.saveModalEyebrow)}</div>
          <h2 class="modal-title text-gold">${escapeHtml(tr.saveModalTitle)}</h2>
          <p class="save-desc">${escapeHtml(tr.saveModalDesc)}</p>

          <label class="field-label" for="export-code-box">${escapeHtml(tr.yourSaveCode)}</label>
          <textarea id="export-code-box" class="code-box" readonly rows="4">${escapeHtml(currentCode)}</textarea>
          <div class="save-btn-row">
            <button class="btn-retro btn-gold" id="btn-copy-code">${escapeHtml(tr.copySaveCode)}</button>
            <span id="copy-feedback" class="inline-feedback"></span>
          </div>

          <hr class="modal-divider" />

          <label class="field-label" for="import-code-box">${escapeHtml(tr.importSaveLabel)}</label>
          <textarea id="import-code-box" class="code-box" rows="4" placeholder="${escapeHtml(tr.importPlaceholder)}"></textarea>
          <div class="save-btn-row">
            <button class="btn-retro btn-gold" id="btn-paste-code">${escapeHtml(tr.pasteFromClipboard)}</button>
            <button class="btn-retro btn-green" id="btn-import-code">${escapeHtml(tr.importSaveCode)}</button>
            <button class="btn-retro btn-red-outline" id="btn-reset-save">${escapeHtml(tr.resetProgress)}</button>
            <button class="btn-retro btn-slate" id="btn-close-save">${escapeHtml(tr.close)}</button>
          </div>
          <div id="import-feedback" class="import-feedback"></div>
        </div>
      </div>
    `;

    const exportBox = document.getElementById('export-code-box') as HTMLTextAreaElement;
    const importBox = document.getElementById('import-code-box') as HTMLTextAreaElement;
    const copyFeedback = document.getElementById('copy-feedback') as HTMLElement;
    const importFeedback = document.getElementById('import-feedback') as HTMLElement;

    const previewPasteValidity = () => {
      const val = importBox.value.trim();
      if (!val) {
        importFeedback.textContent = '';
        return;
      }
      if (val.startsWith('AKQ2:') || val.startsWith('TMM1:')) {
        importFeedback.textContent = `Pasted ${val.length} chars — click IMPORT SAVE CODE to load.`;
        importFeedback.className = 'import-feedback feedback-ok';
      } else {
        importFeedback.textContent = `Entered ${val.length} chars — click IMPORT SAVE CODE to validate.`;
        importFeedback.className = 'import-feedback';
      }
    };

    importBox.addEventListener('input', previewPasteValidity);
    importBox.addEventListener('paste', () => window.setTimeout(previewPasteValidity, 0));

    const onModalPaste = (ev: ClipboardEvent) => {
      if (document.activeElement === importBox) return;
      const pasted = ev.clipboardData?.getData('text');
      if (pasted) {
        ev.preventDefault();
        importBox.focus();
        importBox.value = pasted;
        previewPasteValidity();
      }
    };
    window.addEventListener('paste', onModalPaste);

    document.getElementById('btn-copy-code')?.addEventListener('click', async () => {
      this.synth.playCoin();
      const copied = await copyToClipboardOffline(exportBox.value, exportBox);
      copyFeedback.textContent = copied ? 'Copied to clipboard!' : 'Selected — press Ctrl+C';
      copyFeedback.className = 'inline-feedback feedback-ok';
    });

    document.getElementById('btn-paste-code')?.addEventListener('click', async () => {
      this.synth.playMenuClick();
      importBox.focus();
      try {
        if (navigator.clipboard && typeof navigator.clipboard.readText === 'function') {
          const text = await navigator.clipboard.readText();
          if (text) {
            importBox.value = text;
            previewPasteValidity();
            return;
          }
        }
      } catch {}
      try {
        importBox.select();
        if (document.execCommand('paste') && importBox.value.trim()) {
          previewPasteValidity();
          return;
        }
      } catch {}
      importFeedback.textContent = 'Box focused — press Ctrl+V or right-click -> Paste.';
      importFeedback.className = 'import-feedback';
    });

    document.getElementById('btn-import-code')?.addEventListener('click', () => {
      const res = this.storage.importSaveCode(importBox.value);
      if (res.ok) {
        this.synth.playStageClear();
        this.applySettings();
        importFeedback.textContent = res.message;
        importFeedback.className = 'import-feedback feedback-ok';
        exportBox.value = this.storage.exportSaveCode();
      } else {
        this.synth.playWrongKey();
        importFeedback.textContent = res.message;
        importFeedback.className = 'import-feedback feedback-err';
      }
    });

    let resetArmed = false;
    document.getElementById('btn-reset-save')?.addEventListener('click', (e) => {
      const btn = e.currentTarget as HTMLButtonElement;
      if (!resetArmed) {
        resetArmed = true;
        btn.textContent = tr.clickAgainReset;
        this.synth.playWrongKey();
        return;
      }
      this.storage.resetAllProgress();
      this.synth.playHurt();
      resetArmed = false;
      btn.textContent = tr.resetProgress;
      exportBox.value = this.storage.exportSaveCode();
      importFeedback.textContent = 'All local progress reset (DB-verified certificates remain safe on server).';
      importFeedback.className = 'import-feedback feedback-ok';
    });

    document.getElementById('btn-close-save')?.addEventListener('click', () => {
      window.removeEventListener('paste', onModalPaste);
      this.synth.playMenuClick();
      this.renderMenu();
    });
  }

  private clearModalHost(): void {
    const host = document.getElementById('modal-host');
    if (host) host.innerHTML = '';
  }
}

function renderUnlockBadges(unlocks: UnlockEvent[], lang: UiLang, template: string): string {
  if (!unlocks.length) return '';
  return unlocks
    .map((u) => {
      const kindLabel =
        u.kind === 'skin'
          ? lang === 'km'
            ? 'តួអង្គ'
            : 'HERO SKIN'
          : lang === 'km'
            ? 'ទីលានលេង'
            : 'PLAYGROUND';
      const name = lang === 'km' ? u.nameKm : u.nameEn;
      const text = template.replace('{kind}', kindLabel).replace('{name}', name);
      return `<div class="badge-reward">✨ ${escapeHtml(text)}</div>`;
    })
    .join('');
}

function renderWeakKeysBlock(
  weakKeys: WeakKeyReport[],
  title: string,
  flawlessLabel: string
): string {
  if (weakKeys.length === 0) {
    return `
      <div class="weak-box">
        <div class="weak-box-title">${escapeHtml(title)}</div>
        <div class="weak-perfect">${escapeHtml(flawlessLabel)}</div>
      </div>
    `;
  }
  return `
    <div class="weak-box">
      <div class="weak-box-title">${escapeHtml(title)}</div>
      <div class="weak-cards">
        ${weakKeys
          .map(
            (wk) => `
          <div class="weak-card">
            <div class="weak-key-cap">${escapeHtml(wk.label)}</div>
            <div class="weak-key-meta">${wk.misses} miss · ${wk.missRate}%</div>
          </div>
        `
          )
          .join('')}
      </div>
    </div>
  `;
}

async function copyToClipboardOffline(
  text: string,
  el: HTMLTextAreaElement | HTMLInputElement
): Promise<boolean> {
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {}
  try {
    el.focus();
    el.select();
    return document.execCommand('copy');
  } catch {
    return false;
  }
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const appRoot = document.getElementById('app');
if (appRoot) {
  new AngkorKeyQuestApp(appRoot);
}
