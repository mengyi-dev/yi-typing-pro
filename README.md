# Angkor Key Quest · Yi Typing Pro (`អក្សរលឿនអង្គរ`)

[![Live Demo](https://img.shields.io/badge/Live%20App-angkor--key--quest.vercel.app-16a34a?style=for-the-badge)](https://angkor-key-quest.vercel.app)
[![Verified QR Demo](https://img.shields.io/badge/Live%20QR%20Verify-AKQ--C6B0--8208--BFC6-d97706?style=for-the-badge)](https://angkor-key-quest.vercel.app/verify/AKQ-C6B0-8208-BFC6)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178c6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Neon Postgres](https://img.shields.io/badge/Neon-PostgreSQL%2018-00e599?style=for-the-badge&logo=postgresql&logoColor=black)](https://neon.tech/)
[![Vercel](https://img.shields.io/badge/Deployed%20on-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://vercel.com/)

A 100% original Cambodian-themed 8-bit pixel-art typing game & proctored certification platform built with **TypeScript**, **HTML5 Canvas**, **Web Audio API**, **Vite**, **Vercel Serverless Functions**, and **Neon PostgreSQL**.

Zero external sprite sheets, zero external audio files, and zero external web fonts — every pixel sprite, parallax Cambodian landscape, 8-bit chiptune soundtrack, and high-resolution QR-verifiable Cambodia Flag certificate is rendered procedurally in code.

---

## Live Links

- **Play Online:** https://angkor-key-quest.vercel.app
- **Live QR Certificate Verification Example:** https://angkor-key-quest.vercel.app/verify/AKQ-C6B0-8208-BFC6

---

## Key Features

### 1. Adventure Mode & Practice Typing Test (100% Browser-Local & Offline-Capable)
- **4 Worlds / 12 Stages:** Progressive mastery from Home Row to Capitalization, Numbers & Symbols, Boss Battles, and Khmer Unicode NiDA (`KBDKNI.DLL`).
- **Bilingual UI & Typing (`EN` + `ខ្មែរ`):** Full English & verified Khmer Unicode NiDA typing with Akshara-safe clustering, optional on-screen keyboard finger guide, and weak-key analytics.
- **8 Original Unlockable Hero Skins & 10 Pixel Playgrounds:** Unlock with earned **Coins** or gameplay **Milestones** in the in-game Coin Shop (`Krama Runner`, `Apsara Scholar`, `Hanuman Dash`, `Cyber Cat`, `Temple Guardian`, `Lotus Mage`, `Keybot-8`, `Naga Knight` across `Angkor Sunrise`, `Rice Terraces`, `Mekong Dusk`, `Ta Prohm`, `Koh Rong`, `Kampot Salt Fields`, `Kulen Falls`, `Cyber Phnom Penh`, `Celestial Naga`, and `Volcano Citadel`).
- **Offline Persistence + Portable Save Code:** Normal play saves 100% locally in `localStorage` with checksum-verified `AKQ2:` Base64 Save Codes and PWA Service Worker caching.

### 2. Official Proctored Typing Exam (PostgreSQL + Anti-Cheat + Scannable QR Certificate)
Only **Official Proctored Exams** connect to the PostgreSQL backend; normal Adventure and Practice runs stay completely local.

- **Server-Authoritative Exam Sessions (`/api/exam/start`):** Candidate name is locked in Neon PostgreSQL before the first keystroke, and a cryptographically shuffled prompt is generated server-side.
- **Anti-DOM-Scrape Canvas Prompt:** Exam words are painted directly onto HTML5 Canvas (`0` DOM text nodes) to deter trivial browser-extension DOM scrapers.
- **Live Server Checkpoints (`/api/exam/checkpoint`):** Periodic rolling FNV-1a chain-hash checkpoints validate real-time progress against server wall-clock time.
- **Deterministic Keystroke Replay & Biometric Audit (`/api/exam/submit`):** The server independently replays every raw `keydown`/`keyup` event against the stored prompt and enforces multi-signal anti-cheat rules:
  - Server wall-clock & deadline enforcement (blocks time-skip / instant submission)
  - Untrusted synthetic event (`isTrusted === false`), paste/drop, bulk text injection, and invalid hardware `KeyboardEvent.code` rejection
  - Window focus-loss (`blur` / `visibilitychange`) detection
  - Physical key-hold dwell timing (median & standard deviation) and inter-key interval (IKI) variance / quantization checks
  - Sustained burst & overall WPM ceiling + minimum qualification threshold (`>= 12 Net WPM`, `>= 75%` accuracy, `>= 8` completed words)
  - Single-use session consumption (blocks duplicate / replay submissions)
- **Tamper-Proof QR Verification (`/verify/:certId` & `/api/certificates/[id]`):** Passing attempts mint an HMAC-SHA256-signed record (`AKQ-XXXX-XXXX-XXXX`) and render a `1200×850` Heritage Certificate featuring a procedural pixel-art Cambodia Flag and a scannable ISO/IEC 18004 QR code that verifies live against PostgreSQL on desktop and mobile.

---

## Tech Stack

| Layer | Technologies |
|---|---|
| **Frontend & Game Engine** | TypeScript 5.9, Vite 6 (`vite-plugin-singlefile`), HTML5 Canvas 2D (offscreen-cached 60fps renderer), native Web Audio API chiptune synthesizer |
| **Desktop Packaging (Optional)** | Tauri v2 (`src-tauri/`) for standalone Windows portable `.exe` |
| **Certification Backend** | Vercel Serverless Functions (`api/exam/*`, `api/certificates/[id].ts`) |
| **Database & Verification** | Neon Serverless PostgreSQL (`@neondatabase/serverless`), Node `crypto` HMAC-SHA256 (`timingSafeEqual`), `qrcode` |

---

## Project Structure

```text
├── api/
│   ├── _lib/
│   │   ├── antiCheat.ts        # Deterministic server replay & biometric audit engine
│   │   ├── db.ts               # Neon Postgres client, schema bootstrap, HMAC-SHA256 helpers
│   │   └── examPrompts.ts      # Server-side EN & Khmer NiDA word banks
│   ├── exam/
│   │   ├── start.ts            # POST /api/exam/start
│   │   ├── checkpoint.ts       # POST /api/exam/checkpoint
│   │   └── submit.ts           # POST /api/exam/submit
│   └── certificates/
│       └── [id].ts             # GET  /api/certificates/:id
├── public/
│   ├── manifest.json           # PWA manifest
│   └── sw.js                   # Offline-capable service worker
├── src/
│   ├── audio/RetroSynth.ts     # Web Audio API 8-bit SFX & chiptune loops
│   ├── core/                   # Catalog, CertificateGenerator, I18n, KhmerLayout, Storage, TypingEngine, WordBank
│   ├── graphics/SpriteRenderer.ts # Procedural pixel sprites & cached 10-playground backgrounds
│   ├── modes/                  # AdventureScene, TypingTestScene, OfficialExamScene
│   ├── main.ts                 # App router, onboarding, HUD, Shop, & /verify/:id page
│   └── style.css               # Retro arcade UI & mobile-responsive styles
├── src-tauri/                  # Optional Tauri v2 Windows desktop wrapper
├── vercel.json                 # Vercel API routing & SPA rewrite rules
└── package.json
```

---

## Local Development & Environment Variables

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

## License

MIT
