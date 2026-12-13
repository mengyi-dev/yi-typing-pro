export type UiLang = 'en' | 'km';
export type TypingLang = 'en' | 'km';

export interface UiStrings {
  offlineBadge: string;
  coins: string;
  stages: string;
  sfx: string;
  music: string;
  crt: string;
  on: string;
  off: string;
  fullscreen: string;
  uiLangLabel: string;
  typingLangLabel: string;
  typingEn: string;
  typingKm: string;
  titleEyebrow: string;
  gameTitle: string;
  gameSubtitle: string;
  howToPlay: string;
  advTag: string;
  advTitle: string;
  advDesc: string;
  advPlayContinue: string;
  advBrowseWorlds: string;
  testTag: string;
  testTitle: string;
  testDesc: string;
  testStartBtn: string;
  examTag: string;
  examTitle: string;
  examDesc: string;
  examStartBtn: string;
  examTakeCertBtn: string;
  verifyLookupBtn: string;
  shopBtn: string;
  certMenuBtn: string;
  saveCodeBtn: string;
  weakestKeys: string;
  weakNone: string;
  backMenu: string;
  campaignBadge: string;
  fingerGuide: string;
  unlockAll: string;
  allStagesOpen: string;
  locked: string;
  clearPrev: string;
  defeatTargets: string;
  defeatBoss: string;
  score: string;
  progress: string;
  bossHp: string;
  wpm: string;
  acc: string;
  streak: string;
  guideShort: string;
  pauseBtn: string;
  strictBackspace: string;
  arcadeForgiving: string;
  tabRestart: string;
  time: string;
  netWpm: string;
  rawWpm: string;
  accuracy: string;
  consistency: string;
  ttHint: string;
  ttPlaygroundLabel: string;
  poolCommon: string;
  poolNumbers: string;
  poolQuotes: string;
  pauseTitle: string;
  resumeBtn: string;
  restartBtn: string;
  worldSelectBtn: string;
  mainMenuBtn: string;
  stageClear: string;
  bossDefeated: string;
  stageFailed: string;
  newHighScore: string;
  unlockedStage: string;
  unlockedReward: string;
  nextStage: string;
  playAgain: string;
  benchmarkComplete: string;
  newPb: string;
  runAgain: string;
  generateCertBtn: string;
  certModalEyebrow: string;
  certModalTitle: string;
  certNameLabel: string;
  certNamePlaceholder: string;
  certDownloadPng: string;
  certPrintPdf: string;
  shopEyebrow: string;
  shopTitle: string;
  shopTabSkins: string;
  shopTabPlaygrounds: string;
  shopBuy: string;
  shopEquip: string;
  shopEquipped: string;
  shopAutoMode: string;
  shopAutoDesc: string;
  shopOrMilestone: string;
  shopNeedCoins: string;
  top3Missed: string;
  flawlessRun: string;
  saveModalEyebrow: string;
  saveModalTitle: string;
  saveModalDesc: string;
  yourSaveCode: string;
  copySaveCode: string;
  importSaveLabel: string;
  importPlaceholder: string;
  pasteFromClipboard: string;
  importSaveCode: string;
  resetProgress: string;
  clickAgainReset: string;
  close: string;
  worldNames: Record<1 | 2 | 3 | 4, { name: string; desc: string; badge: string }>;
}

const EN_STRINGS: UiStrings = {
  offlineBadge: '100% LOCAL · ZERO CLOUD',
  coins: 'COINS',
  stages: 'STAGES',
  sfx: 'SFX',
  music: 'MUSIC',
  crt: 'CRT',
  on: 'ON',
  off: 'OFF',
  fullscreen: 'F11 FULL',
  uiLangLabel: 'UI',
  typingLangLabel: 'TYPE',
  typingEn: 'ENGLISH',
  typingKm: 'ខ្មែរ (NiDA)',
  titleEyebrow: 'ORIGINAL 8-BIT CAMBODIAN PIXEL TYPING ADVENTURE',
  gameTitle: 'ANGKOR KEY QUEST',
  gameSubtitle: '8 Unlockable Original Hero Skins · 10 Pixel Playgrounds · English & Khmer Unicode NiDA Typing',
  howToPlay: 'HOW TO PLAY: Type words above spirits, golden relics & hurdle gates to attack, vault, earn coins, unlock skins & claim your Cambodia Flag Certificate!',
  advTag: 'MODE 1 · STORY CAMPAIGN',
  advTitle: 'ADVENTURE MODE',
  advDesc: '4 Worlds · 12 Stages across Angkor Dawn, Rice Terraces, Mekong Dusk, Ta Prohm, Cyber Phnom Penh & Boss Keeps!',
  advPlayContinue: '▶ PLAY STAGE',
  advBrowseWorlds: 'CHOOSE WORLD (4)',
  testTag: 'MODE 2 · LOCAL PRACTICE',
  testTitle: 'TYPING TEST',
  testDesc: '15s–120s Offline Practice · Earn local Coins & sprint across unlocked Playgrounds (stored locally).',
  testStartBtn: '▶ PRACTICE TEST',
  examTag: 'MODE 3 · DATABASE + QR',
  examTitle: 'OFFICIAL EXAM',
  examDesc: 'Anti-Cheat Proctored Exam saved to Postgres DB · Earn a real tamper-proof QR-Verified Certificate!',
  examStartBtn: '🛡 TAKE OFFICIAL EXAM',
  examTakeCertBtn: '🛡 TAKE EXAM FOR QR CERT',
  verifyLookupBtn: 'VERIFY CERTIFICATE (QR / ID)',
  shopBtn: 'SKINS & PLAYGROUNDS SHOP',
  certMenuBtn: 'MY CERTIFICATE',
  saveCodeBtn: 'SAVE CODE (BACKUP / TRANSFER)',
  weakestKeys: 'WEAKEST KEYS:',
  weakNone: 'Play a round to track missed keys',
  backMenu: '← MAIN MENU',
  campaignBadge: 'ADVENTURE CAMPAIGN',
  fingerGuide: 'FINGER GUIDE',
  unlockAll: 'FREE PLAY: UNLOCK ALL',
  allStagesOpen: 'ALL 12 STAGES OPEN',
  locked: 'LOCKED',
  clearPrev: 'Clear previous stage',
  defeatTargets: 'Defeat {n} targets',
  defeatBoss: 'Defeat the Boss!',
  score: 'SCORE',
  progress: 'PROGRESS',
  bossHp: 'BOSS HP',
  wpm: 'WPM',
  acc: 'ACC',
  streak: 'STREAK',
  guideShort: 'GUIDE',
  pauseBtn: 'ESC PAUSE',
  strictBackspace: 'STRICT BACKSPACE',
  arcadeForgiving: 'ARCADE FORGIVING',
  tabRestart: 'TAB RESTART',
  time: 'TIME',
  netWpm: 'NET WPM',
  rawWpm: 'RAW WPM',
  accuracy: 'ACCURACY',
  consistency: 'CONSISTENCY',
  ttHint: 'Type the first key to start timer · TAB instant restart · SPACE next word',
  ttPlaygroundLabel: 'ARENA',
  poolCommon: 'Common Words',
  poolNumbers: 'Numbers & Symbols',
  poolQuotes: 'Quotes & Code',
  pauseTitle: 'PAUSE MENU',
  resumeBtn: 'RESUME (ESC)',
  restartBtn: 'RESTART',
  worldSelectBtn: 'WORLD SELECT',
  mainMenuBtn: 'MAIN MENU',
  stageClear: 'STAGE CLEAR!',
  bossDefeated: 'KINGDOM SAVED! BOSS DEFEATED!',
  stageFailed: 'STAGE FAILED',
  newHighScore: 'NEW HIGH SCORE!',
  unlockedStage: 'UNLOCKED STAGE {id}!',
  unlockedReward: 'UNLOCKED NEW {kind}: {name}!',
  nextStage: 'NEXT STAGE ({id}) →',
  playAgain: 'PLAY AGAIN',
  benchmarkComplete: 'BENCHMARK COMPLETE!',
  newPb: 'NEW PERSONAL BEST!',
  runAgain: 'RUN AGAIN (TAB)',
  generateCertBtn: 'GENERATE CERTIFICATE',
  certModalEyebrow: 'OFFICIAL CAMBODIA HERITAGE EDITION · 100% LOCAL',
  certModalTitle: 'CERTIFICATE OF EXCELLENCE',
  certNameLabel: 'YOUR NAME ON CERTIFICATE (EN / ខ្មែរ):',
  certNamePlaceholder: 'Enter your name (e.g., SOKHA DARA · សុខា តារា)',
  certDownloadPng: 'DOWNLOAD PNG (1200×850)',
  certPrintPdf: 'PRINT / SAVE PDF',
  shopEyebrow: 'UNLOCK VIA COINS OR STAGE / WPM MILESTONES',
  shopTitle: 'HERO SKINS & PLAYGROUNDS SHOP',
  shopTabSkins: 'HERO SKINS (8)',
  shopTabPlaygrounds: 'PLAYGROUNDS (10)',
  shopBuy: 'BUY',
  shopEquip: 'EQUIP',
  shopEquipped: 'EQUIPPED ✓',
  shopAutoMode: 'AUTO (WORLD NATIVE)',
  shopAutoDesc: 'Adventure stages automatically match each World’s signature Playground.',
  shopOrMilestone: 'OR:',
  shopNeedCoins: 'Need {n} more coins',
  top3Missed: 'TOP 3 MOST-MISSED KEYS',
  flawlessRun: 'FLAWLESS RUN — ZERO MISSED KEYS!',
  saveModalEyebrow: '100% LOCAL BROWSER STORAGE · BACKUP / TRANSFER',
  saveModalTitle: 'SAVE CODE EXPORT & IMPORT',
  saveModalDesc: 'All data stays 100% locally in your browser. Copy your Base64 save code to transfer unlocked skins, playgrounds, coins, and scores to any device.',
  yourSaveCode: 'YOUR CURRENT SAVE CODE:',
  copySaveCode: 'COPY SAVE CODE',
  importSaveLabel: 'IMPORT SAVE CODE (CTRL+V, RIGHT-CLICK PASTE, OR BUTTON):',
  importPlaceholder: 'Paste AKQ2:... Base64 save code here',
  pasteFromClipboard: 'PASTE FROM CLIPBOARD',
  importSaveCode: 'IMPORT SAVE CODE',
  resetProgress: 'RESET PROGRESS',
  clickAgainReset: 'CLICK AGAIN TO CONFIRM',
  close: 'CLOSE',
  worldNames: {
    1: {
      name: 'WORLD 1 — DAWN KINGDOM',
      desc: 'Home Row & Short Words · Angkor Sunrise, Rice Terraces & Mekong Dusk',
      badge: 'BEGINNER',
    },
    2: {
      name: 'WORLD 2 — MYSTIC EXPEDITION',
      desc: 'Full Alphabet / Coeng Subscripts · Ta Prohm, Koh Rong & Kulen Falls',
      badge: 'INTERMEDIATE',
    },
    3: {
      name: 'WORLD 3 — NEON & VOLCANO BOSS',
      desc: 'Numbers, Symbols & Punctuation · Kampot Salt, Cyber PP & Obsidian Naga',
      badge: 'ADVANCED',
    },
    4: {
      name: 'WORLD 4 — ANGKOR LEGEND FINALE',
      desc: 'Angkor Causeway, Celestial Sky Bridge & Guardian of Angkor Boss!',
      badge: 'ANGKOR WAT',
    },
  },
};

const KM_STRINGS: UiStrings = {
  offlineBadge: 'រក្សាទុកក្នុងម៉ាស៊ីន ១០០%',
  coins: 'កាក់មាស',
  stages: 'វគ្គឈ្នះ',
  sfx: 'សំឡេង',
  music: 'ភ្លេង',
  crt: 'CRT',
  on: 'បើក',
  off: 'បិទ',
  fullscreen: 'F11 ពេញអេក្រង់',
  uiLangLabel: 'ភាសា',
  typingLangLabel: 'វាយអក្សរ',
  typingEn: 'ENGLISH',
  typingKm: 'ខ្មែរ (NiDA)',
  titleEyebrow: 'ហ្គេមវាយអក្សរភីកសែលខ្មែរ ៨-ប៊ីត បង្កើតថ្មី ១០០%',
  gameTitle: 'អក្សរលឿនអង្គរ',
  gameSubtitle: 'តួអង្គ ៨ ម៉ូត · ទីលានលេង ១០ កន្លែង · គាំទ្រវាយអក្សរខ្មែរ (NiDA) និងអង់គ្លេស + វិញ្ញាបនបត្រ',
  howToPlay: 'របៀបលេង៖ វាយអក្សរលើសត្រូវ ប្លុកមាស ឬខ្លោងទ្វារដើម្បីវាយប្រហារ រកកាក់ទិញតួអង្គ និងទីលានថ្មី រួចទាញយកវិញ្ញាបនបត្រ!',
  advTag: 'របៀបទី១ · ដំណើរផ្សងព្រេង',
  advTitle: 'របៀបផ្សងព្រេង (ADVENTURE)',
  advDesc: '៤ ពិភព · ១២ វគ្គ៖ អង្គរថ្ងៃរះ វាលស្រែ មាត់ទន្លេមេគង្គ តាព្រហ្ម ភ្នំពេញសាយប័រ និងមេនាគ!',
  advPlayContinue: '▶ ចាប់ផ្តើមលេងវគ្គ',
  advBrowseWorlds: 'ជ្រើសរើសពិភព (៤)',
  testTag: 'របៀបទី២ · ហ្វឹកហាត់ក្នុងម៉ាស៊ីន',
  testTitle: 'តេស្តហ្វឹកហាត់ល្បឿន',
  testDesc: 'ហ្វឹកហាត់ ១៥–១២០ វិនាទី · រកកាក់ទិញតួអង្គ និងទីលាន (រក្សាទុកក្នុង Browser ធម្មតា)។',
  testStartBtn: '▶ ចាប់ផ្តើមហ្វឹកហាត់',
  examTag: 'របៀបទី៣ · ប្រឡងផ្លូវការ (DB + QR)',
  examTitle: 'ប្រឡងយកវិញ្ញាបនបត្រ',
  examDesc: 'ប្រឡងប្រឆាំងការបន្លំ រក្សាទុកក្នុង Database · ទទួលវិញ្ញាបនបត្រពិតមាន QR ស្កេនផ្ទៀងផ្ទាត់!',
  examStartBtn: '🛡 ចាប់ផ្តើមប្រឡងផ្លូវការ',
  examTakeCertBtn: '🛡 ប្រឡងយកវិញ្ញាបនបត្រ QR',
  verifyLookupBtn: 'ផ្ទៀងផ្ទាត់វិញ្ញាបនបត្រ (QR/ID)',
  shopBtn: 'ហាងតួអង្គ និងទីលាន',
  certMenuBtn: 'វិញ្ញាបនបត្ររបស់ខ្ញុំ',
  saveCodeBtn: 'កូដរក្សាទុកទិន្នន័យ (COPY/PASTE)',
  weakestKeys: 'គ្រាប់ចុចខុសច្រើន៖',
  weakNone: 'លេងមួយវគ្គដើម្បីមើលគ្រាប់ចុចខុសច្រើន',
  backMenu: '← ត្រឡប់ទំព័រដើម',
  campaignBadge: 'ដំណើរផ្សងព្រេង',
  fingerGuide: 'ជំនួយម្រាមដៃ',
  unlockAll: 'បើកគ្រប់វគ្គ (លេងសេរី)',
  allStagesOpen: 'បើកគ្រប់ ១២ វគ្គហើយ',
  locked: 'ជាប់សោ',
  clearPrev: 'ឈ្នះវគ្គមុនសិន',
  defeatTargets: 'កម្ទេចសត្រូវ {n} នាក់',
  defeatBoss: 'កម្ទេចមេនាគ!',
  score: 'ពិន្ទុ',
  progress: 'វឌ្ឍនភាព',
  bossHp: 'ឈាមមេ',
  wpm: 'WPM',
  acc: 'ត្រឹមត្រូវ',
  streak: 'ជាប់គ្នា',
  guideShort: 'ម្រាមដៃ',
  pauseBtn: 'ESC ផ្អាក',
  strictBackspace: 'កែតម្រូវតឹងរ៉ឹង',
  arcadeForgiving: 'វាយលឿនសេរី',
  tabRestart: 'TAB ចាប់ផ្តើមថ្មី',
  time: 'ពេលវេលា',
  netWpm: 'NET WPM',
  rawWpm: 'RAW WPM',
  accuracy: 'ភាពត្រឹមត្រូវ',
  consistency: 'ស្ថិរភាព',
  ttHint: 'វាយអក្សរដំបូងដើម្បីចាប់ផ្តើមពេល · ចុច TAB ចាប់ផ្តើមថ្មី · ចុច SPACE ទៅពាក្យបន្ទាប់',
  ttPlaygroundLabel: 'ទីលាន',
  poolCommon: 'ពាក្យសាមញ្ញ',
  poolNumbers: 'លេខ និងសញ្ញា',
  poolQuotes: 'សុភាសិត និងកូដ',
  pauseTitle: 'ផ្អាកហ្គេម',
  resumeBtn: 'បន្តលេង (ESC)',
  restartBtn: 'លេងម្តងទៀត',
  worldSelectBtn: 'ជ្រើសរើសពិភព',
  mainMenuBtn: 'ទំព័រដើម',
  stageClear: 'ឆ្លងវគ្គជោគជ័យ!',
  bossDefeated: 'ឈ្នះមេនាគ! អាណាចក្រមានសន្តិភាព!',
  stageFailed: 'បរាជ័យក្នុងវគ្គនេះ',
  newHighScore: 'ពិន្ទុខ្ពស់ថ្មី!',
  unlockedStage: 'បើកវគ្គថ្មី {id}!',
  unlockedReward: 'ទទួលបាន {kind} ថ្មី៖ {name}!',
  nextStage: 'វគ្គបន្ទាប់ ({id}) →',
  playAgain: 'លេងម្តងទៀត',
  benchmarkComplete: 'បញ្ចប់ការតេស្តល្បឿន!',
  newPb: 'កំណត់ត្រាល្អបំផុតថ្មី!',
  runAgain: 'តេស្តម្តងទៀត (TAB)',
  generateCertBtn: 'បង្កើតវិញ្ញាបនបត្រ',
  certModalEyebrow: 'វិញ្ញាបនបត្រមរតកកម្ពុជា · ទាញយកភ្លាមៗ',
  certModalTitle: 'វិញ្ញាបនបត្របញ្ជាក់ជំនាញវាយអក្សរ',
  certNameLabel: 'ឈ្មោះរបស់អ្នកលើវិញ្ញាបនបត្រ (ខ្មែរ / EN)៖',
  certNamePlaceholder: 'វាយឈ្មោះរបស់អ្នក (ឧ. សុខា តារា · SOKHA DARA)',
  certDownloadPng: 'ទាញយករូបភាព PNG',
  certPrintPdf: 'បោះពុម្ព / រក្សាទុក PDF',
  shopEyebrow: 'ទិញដោយកាក់មាស ឬឈ្នះវគ្គដើម្បីបើកដោយឥតគិតថ្លៃ',
  shopTitle: 'ហាងតួអង្គ (៨) និងទីលានលេង (១០)',
  shopTabSkins: 'តួអង្គ (៨)',
  shopTabPlaygrounds: 'ទីលានលេង (១០)',
  shopBuy: 'ទិញ',
  shopEquip: 'ប្រើប្រាស់',
  shopEquipped: 'កំពុងប្រើ ✓',
  shopAutoMode: 'ស្វ័យប្រវត្តិ (តាមពិភព)',
  shopAutoDesc: 'វគ្គនីមួយៗនឹងបង្ហាញទីលានដើមប្រចាំពិភពដោយស្វ័យប្រវត្តិ។',
  shopOrMilestone: 'ឬ៖',
  shopNeedCoins: 'ខ្វះ {n} កាក់ទៀត',
  top3Missed: 'គ្រាប់ចុចខុសច្រើនបំផុតទាំង ៣',
  flawlessRun: 'ឥតខ្ចោះ — គ្មានខុសសូម្បីតែមួយគ្រាប់!',
  saveModalEyebrow: 'ទិន្នន័យរក្សាទុកក្នុង Browser ១០០%',
  saveModalTitle: 'ចម្លង និងនាំចូលកូដរក្សាទុក',
  saveModalDesc: 'ទិន្នន័យទាំងអស់រក្សាទុកក្នុងម៉ាស៊ីនអ្នកផ្ទាល់។ ចម្លងកូដ Base64 ដើម្បីផ្ទេរតួអង្គ ទីលាន កាក់ និងពិន្ទុទៅឧបករណ៍ផ្សេង។',
  yourSaveCode: 'កូដរក្សាទុកបច្ចុប្បន្នរបស់អ្នក៖',
  copySaveCode: 'ចម្លងកូដ (COPY)',
  importSaveLabel: 'បិទភ្ជាប់កូដ (CTRL+V, ចុចស្តាំ PASTE ឬប៊ូតុងខាងក្រោម)៖',
  importPlaceholder: 'បិទភ្ជាប់កូដ AKQ2:... នៅទីនេះ',
  pasteFromClipboard: 'បិទភ្ជាប់ (PASTE)',
  importSaveCode: 'នាំចូលកូដ (IMPORT)',
  resetProgress: 'លុបទិន្នន័យទាំងអស់',
  clickAgainReset: 'ចុចម្តងទៀតដើម្បីបញ្ជាក់',
  close: 'បិទ',
  worldNames: {
    1: {
      name: 'ពិភពទី១ — ព្រលឹមអង្គរ',
      desc: 'ជួរកណ្តាល និងពាក្យខ្លី · អង្គរថ្ងៃរះ វាលស្រែ និងមាត់ទន្លេមេគង្គ',
      badge: 'កម្រិតដំបូង',
    },
    2: {
      name: 'ពិភពទី២ — ដំណើរព្រៃអាថ៌កំបាំង',
      desc: 'ព្យញ្ជនៈ និងជើងអក្សរ · តាព្រហ្ម កោះរ៉ុង និងទឹកជ្រោះភ្នំគូលែន',
      badge: 'កម្រិតមធ្យម',
    },
    3: {
      name: 'ពិភពទី៣ — សាយប័រ និងបន្ទាយភ្លើង',
      desc: 'លេខ សញ្ញា វណ្ណយុត្តិ · កំពត ភ្នំពេញសាយប័រ និងមេនាគភ្លើង',
      badge: 'កម្រិតខ្ពស់',
    },
    4: {
      name: 'ពិភពទី៤ — វីរជនប្រាសាទអង្គរវត្ត',
      desc: 'ស្ពានហាលអង្គរ ស្ពាននាគលើពពក និងនាគរាជអង្គរ!',
      badge: 'អង្គរវត្ត',
    },
  },
};

export function t(lang: UiLang): UiStrings {
  return lang === 'km' ? KM_STRINGS : EN_STRINGS;
}
