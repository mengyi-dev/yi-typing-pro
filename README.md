<div align="center">

# ⚔️ Angkor Key Quest · Yi Typing Pro (`អក្សរលឿនអង្គរ`)

**100% Original Cambodian 8-Bit Pixel Typing Adventure & Anti-Cheat Proctored Certification Platform**

[![Live App](https://img.shields.io/badge/PLAY%20LIVE-angkor--key--quest.vercel.app-16a34a?style=for-the-badge&logo=vercel&logoColor=white)](https://angkor-key-quest.vercel.app)
[![Verified QR Demo](https://img.shields.io/badge/LIVE%20QR%20VERIFY-AKQ--C6B0--8208--BFC6-d97706?style=for-the-badge&logo=qrcode&logoColor=white)](https://angkor-key-quest.vercel.app/verify/AKQ-C6B0-8208-BFC6)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178c6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Neon Postgres](https://img.shields.io/badge/Neon-PostgreSQL%2018-00e599?style=for-the-badge&logo=postgresql&logoColor=black)](https://neon.tech/)
[![Zero External Assets](https://img.shields.io/badge/Assets-100%25%20Procedural%20Code-7c3aed?style=for-the-badge)](#tech-stack)

<br />

<img src="docs/demos/01-adventure-gameplay.gif" alt="Angkor Key Quest Live Adventure Gameplay" width="800" />

*Every pixel sprite, 10 Cambodian parallax playgrounds, 8-bit Web Audio chiptune soundtrack, and high-resolution QR-verified Cambodia Flag certificate is generated 100% in code — zero external sprite sheets, audio files, or web fonts.*

</div>

---

## 🎮 Live Feature Showcase (Animated Demos)

### 1. Story Adventure Mode & Bilingual Khmer Unicode NiDA Boss Battles

<table>
  <tr>
    <td width="50%" valign="top">
      <h4 align="center">🏛️ Adventure Campaign & Finger Guide</h4>
      <p align="center">
        <img src="docs/demos/01-adventure-gameplay.gif" alt="Adventure Mode Gameplay" width="100%" />
      </p>
      <ul>
        <li><b>4 Worlds / 12 Stages</b> from Home Row to Capitalization, Numbers, Symbols &amp; Boss Keeps.</li>
        <li><b>Real-time Target-Locking:</b> Type words above spirits, golden bonus relics &amp; hurdle gates to launch attacks, vault, and collect coins.</li>
        <li>Color-coded <b>on-screen Finger Guide</b> lights up the exact key &amp; finger in real time.</li>
      </ul>
    </td>
    <td width="50%" valign="top">
      <h4 align="center">🐉 Khmer Unicode NiDA (ខ្មែរ) & Boss Arena</h4>
      <p align="center">
        <img src="docs/demos/02-khmer-boss-battle.gif" alt="Khmer Unicode NiDA and Boss Battle" width="100%" />
      </p>
      <ul>
        <li>Full <b>English + Khmer (ខ្មែរ)</b> UI and verified <b>Khmer Unicode NiDA (<code>KBDKNI.DLL</code>)</b> typing with Akshara-safe cluster shaping.</li>
        <li><b>Auto-NiDA Engine</b> works right out of the box on standard US QWERTY keyboards without switching OS keyboard layouts.</li>
        <li>Type full sentences to shatter the <b>Naga Boss Shield</b> and drain the multi-segment Boss HP bar.</li>
      </ul>
    </td>
  </tr>
</table>

---

### 2. Speed Typing Test Sprint & Unlockable Skins / Playgrounds Coin Shop

<table>
  <tr>
    <td width="50%" valign="top">
      <h4 align="center">⚡ Typing Test Speed Sprint (15s–120s)</h4>
      <p align="center">
        <img src="docs/demos/03-typing-test-sprint.gif" alt="Typing Test Mode Speed Sprint" width="100%" />
      </p>
      <ul>
        <li>Selectable timers (<code>15s</code>, <code>30s</code>, <code>60s</code>, <code>120s</code>) &amp; pools (<b>Common Words</b>, <b>Numbers &amp; Symbols</b>, <b>Quotes &amp; Code</b>).</li>
        <li>Dynamic <b>Bridge Pace runner</b> accelerates smoothly with live WPM while jumping to collect spinning coins.</li>
        <li>Toggleable <b>Strict Backspace vs. Arcade Forgiving</b> mode, plus weak-key analytics — stored 100% locally in your browser.</li>
      </ul>
    </td>
    <td width="50%" valign="top">
      <h4 align="center">🛍️ 8 Original Hero Skins & 10 Pixel Playgrounds</h4>
      <p align="center">
        <img src="docs/demos/04-skins-playgrounds-shop.gif" alt="Hero Skins and Playgrounds Coin Shop" width="100%" />
      </p>
      <ul>
        <li><b>8 Original Hero Skins:</b> Krama Runner, Khmer Pixel Scholar, Hanuman Spirit Hero, Champa Cyber-Cat, Angkor Golden Guardian, Lotus Shadow Runner, KeyBot-KH, and Baby Naga Spark.</li>
        <li><b>10 Cambodian Pixel Biomes:</b> Angkor Sunrise, Emerald Rice Terraces, Mekong Dusk, Ta Prohm Ruins, Koh Rong Glow Beach, Kampot Salt Fields, Kulen Falls, Cyber Phnom Penh 2099, Celestial Naga &amp; Volcano Citadel.</li>
        <li>Unlock via earned <b>Coins</b> or gameplay <b>Stage / WPM / Accuracy Milestones</b>.</li>
      </ul>
    </td>
  </tr>
</table>

---

### 3. Official Proctored Typing Exam (PostgreSQL + Anti-Cheat Engine)

<div align="center">
  <img src="docs/demos/05-official-exam-anticheat.gif" alt="Official Proctored Anti-Cheat Exam" width="800" />
</div>

> **Privacy-First Hybrid Storage:** Normal Adventure and Practice Typing Test runs stay **100% local** in `localStorage` (+ offline `AKQ2:` Base64 Save Codes & PWA Service Worker). **Only Official Proctored Exams** connect to Neon PostgreSQL.

- **Locked Candidate Identity (`/api/exam/start`):** First-launch player name onboarding asks for the player's real name (no hardcoded default), and Official Exam sessions lock the candidate name + cryptographically shuffled server prompt in PostgreSQL before the first keystroke.
- **Anti-DOM-Scrape Canvas Prompt:** Exam words paint directly onto HTML5 Canvas (`0` DOM text nodes) to deter trivial browser-extension scrapers.
- **Live Server Checkpoints (`/api/exam/checkpoint`):** Rolling FNV-1a chain-hash checkpoints every 8–12s bind client keystrokes to server wall-clock time.
- **Deterministic Replay & Biometric Audit (`/api/exam/submit`):** The server replays every raw `keydown`/`keyup` event independently and rejects:
  - Copy/paste, drag-drop, bulk multi-char text injection, and untrusted synthetic events (`isTrusted === false`)
  - Tab/window focus loss (`blur` / `visibilitychange`)
  - Wall-clock tampering, client timer speedup, missing/burst checkpoints, or expired/replayed single-use sessions
  - Robotic constant key-hold dwell times, 0ms macro holds, quantized fixed-cadence intervals, and superhuman burst/overall WPM
  - Attempts below qualification threshold (`>= 12 Net WPM`, `>= 75%` accuracy, `>= 8` completed words)

---

### 4. Tamper-Proof QR Certificate & Public Verification (Desktop + Mobile Phone Scan)

<table>
  <tr>
    <td width="67%" valign="top">
      <h4 align="center">🏆 Desktop Verification & 1200×850 Heritage Certificate</h4>
      <p align="center">
        <img src="docs/demos/06-qr-certificate-verify.gif" alt="Desktop QR Certificate Verification" width="100%" />
      </p>
      <p>
        Passing exams mint an <b>HMAC-SHA256-signed</b> serial (<code>AKQ-XXXX-XXXX-XXXX</code>) in Neon PostgreSQL and render a downloadable <code>1200×850</code> Heritage Certificate with a procedural pixel-art <b>Cambodia Flag</b>, embossed gold seal, and scannable ISO/IEC 18004 QR code.
      </p>
    </td>
    <td width="33%" valign="top">
      <h4 align="center">📱 Mobile QR Scan View</h4>
      <p align="center">
        <img src="docs/demos/07-mobile-qr-verify.gif" alt="Mobile QR Code Verification Page" width="100%" />
      </p>
      <p>
        Scanning the QR code on any phone opens a responsive zero-overflow verification view showing verified WPM, Accuracy, Honor Tier, <b>Server Anti-Cheat Audit</b>, and PNG/PDF export.
      </p>
    </td>
  </tr>
</table>

<p align="center">
  🔗 Try live database verification right now: <a href="https://angkor-key-quest.vercel.app/verify/AKQ-C6B0-8208-BFC6"><b>https://angkor-key-quest.vercel.app/verify/AKQ-C6B0-8208-BFC6</b></a>
</p>

---

## 🛠️ Tech Stack

| Layer | Technologies |
|---|---|
| **Frontend & Game Engine** | TypeScript 5.9, Vite 6 (`vite-plugin-singlefile`), HTML5 Canvas 2D (offscreen-cached 60fps renderer), native Web Audio API chiptune synthesizer |
| **Desktop Packaging (Optional)** | Tauri v2 (`src-tauri/`) for standalone Windows portable `.exe` |
| **Certification Backend** | Vercel Serverless Functions (`api/exam/*`, `api/certificates/[id].ts`) |
| **Database & Verification** | Neon Serverless PostgreSQL (`@neondatabase/serverless`), Node `crypto` HMAC-SHA256 (`timingSafeEqual`), `qrcode` |

---

## 📁 Project Structure

```text
├── api/
│   ├── _lib/
│   │   ├── antiCheat.ts          # Deterministic server replay & biometric audit engine
│   │   ├── db.ts                 # Neon Postgres client, schema bootstrap, HMAC-SHA256 helpers
│   │   └── examPrompts.ts        # Server-side EN & Khmer NiDA word banks
│   ├── exam/
│   │   ├── start.ts              # POST /api/exam/start
│   │   ├── checkpoint.ts         # POST /api/exam/checkpoint
│   │   └── submit.ts             # POST /api/exam/submit
│   └── certificates/
│       └── [id].ts               # GET  /api/certificates/:id
├── docs/demos/                   # Live captured gameplay & verification showcase GIFs
├── public/
│   ├── manifest.json             # PWA manifest
│   └── sw.js                     # Offline-capable service worker (network-first navigation)
├── src/
│   ├── audio/RetroSynth.ts       # Web Audio API 8-bit SFX & chiptune loops
│   ├── core/                     # Catalog, CertificateGenerator, I18n, KhmerLayout, Storage, TypingEngine, WordBank
│   ├── graphics/SpriteRenderer.ts # Procedural pixel sprites & cached 10-playground backgrounds
│   ├── modes/                    # AdventureScene, TypingTestScene, OfficialExamScene
│   ├── main.ts                   # App router, first-start onboarding, HUD, Shop, & /verify/:id page
│   └── style.css                 # Retro arcade UI & mobile-responsive styles
├── src-tauri/                    # Optional Tauri v2 Windows desktop wrapper
├── vercel.json                   # Vercel API routing & SPA rewrite rules
└── package.json
```

---

## 🚀 Local Development & Environment Variables

```bash
npm install
npm run dev
```

To run the Official Proctored Exam API locally (e.g., via `vercel dev`), configure `.env.local` (never committed):

```env
DATABASE_URL="postgresql://<user>:<password>@<neon-host>/<db>?sslmode=require"
EXAM_SIGNING_SECRET="<strong-random-hex-secret>"
```

### Build & Typecheck

```bash
npx tsc -p tsconfig.api.json --noEmit
npm run build
```

---

## 📄 License

MIT
