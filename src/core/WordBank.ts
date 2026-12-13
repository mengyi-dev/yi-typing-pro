import { PlaygroundId } from './Catalog';
import { TypingLang } from './I18n';

export type WorldTheme = PlaygroundId;

export type StageId =
  | '1-1'
  | '1-2'
  | '1-3'
  | '2-1'
  | '2-2'
  | '2-3'
  | '3-1'
  | '3-2'
  | '3-3'
  | '4-1'
  | '4-2'
  | '4-3';

export type TypingPoolId = 'common' | 'numbers_symbols' | 'quotes_code';

export interface StageConfig {
  id: StageId;
  world: 1 | 2 | 3 | 4;
  stageNum: 1 | 2 | 3;
  title: string;
  titleKm: string;
  subtitle: string;
  theme: WorldTheme;
  isBoss: boolean;
  targetDefeats: number;
  bossHp: number;
  worldScrollSpeed: number;
  enemyWalkBonus: number;
  spawnIntervalSec: number;
  maxSimultaneousEnemies: number;
  qBlockChance: number;
  armoredChance: number;
  pipeChance: number;
  defaultFingerGuide: boolean;
  wordPool: readonly string[];
  secondaryPool: readonly string[];
  pipePool: readonly string[];
  bossSentences: readonly string[];
  bossFireballs: readonly string[];
  // Khmer Unicode NiDA pools for the same stage
  kmWordPool: readonly string[];
  kmSecondaryPool: readonly string[];
  kmPipePool: readonly string[];
  kmBossSentences: readonly string[];
  kmBossFireballs: readonly string[];
}

export const STAGE_ORDER: readonly StageId[] = [
  '1-1',
  '1-2',
  '1-3',
  '2-1',
  '2-2',
  '2-3',
  '3-1',
  '3-2',
  '3-3',
  '4-1',
  '4-2',
  '4-3',
];

// ================= ENGLISH POOLS =================

export const WORLD1_HOME_ROW: readonly string[] = [
  'asdf', 'jkl', 'as', 'df', 'jk', 'kl', 'sad', 'dad', 'lad', 'ask',
  'all', 'fall', 'hall', 'dash', 'lash', 'glad', 'half', 'flag', 'sash', 'gala',
  'hash', 'had', 'has', 'gas', 'ash', 'fad', 'jag', 'lag', 'gal', 'add',
  'adds', 'asks', 'lads', 'fads', 'jags', 'lags', 'dads', 'gals', 'saga', 'flak',
  'gall', 'gaff', 'kale', 'alga', 'flask', 'salad', 'flash', 'glass', 'shall', 'fjdk',
];

export const WORLD1_SHORT_WORDS: readonly string[] = [
  'cat', 'dog', 'jump', 'coin', 'star', 'pipe', 'fire', 'hero', 'run', 'hop',
  'red', 'hat', 'cap', 'box', 'hit', 'win', 'top', 'map', 'sun', 'sky',
  'gem', 'key', 'gold', 'fast', 'play', 'type', 'king', 'frog', 'duck', 'hill',
  'path', 'blue', 'warp', 'dash', 'kick', 'boot', 'bump', 'drop', 'flip', 'glow',
  'mash', 'zoom', 'boom', 'clap', 'grab', 'leap', 'rush', 'snap', 'spin', 'step',
  'trip', 'wish', 'flag', 'lava', 'cave', 'rock', 'tree', 'leaf', 'wind', 'rain',
  'snow', 'moon', 'time', 'life', 'plus', 'zero', 'four', 'five', 'nine', 'ten',
  'one', 'two', 'six', 'big', 'fun', 'joy', 'pow', 'zap', 'pop', 'tap',
  'zip', 'mix', 'fix', 'end', 'fox', 'owl', 'bee', 'ant', 'bat', 'ram',
  'elk', 'fin', 'paw', 'cup', 'mug', 'pan', 'pot', 'lid', 'jar', 'bag',
];

export const WORLD2_INTERMEDIATE_WORDS: readonly string[] = [
  'Through', 'String', 'Strong', 'Strike', 'Stretch', 'Scratch', 'Strange', 'Stream',
  'Street', 'Sprint', 'Spring', 'Thinking', 'Throwing', 'Thrust', 'Thunder', 'Throne',
  'Thread', 'Thirst', 'Thrift', 'Jumping', 'Running', 'Typing', 'Racing', 'Flying',
  'Gliding', 'Bouncing', 'Stomping', 'Crushing', 'Blazing', 'Flaming', 'Glowing', 'Spinning',
  'Sliding', 'Climbing', 'Catching', 'Chasing', 'Breaking', 'Shining', 'Landing', 'Scarab',
  'Angkor', 'Citadel', 'Bridge', 'Kingdom', 'Lantern', 'Shield', 'Knight', 'Dragon',
  'Crystal', 'Phoenix', 'Shadow', 'Breeze', 'Summit', 'Canyon', 'Harbor', 'Temple',
  'Palace', 'Portal', 'Switch', 'Hammer', 'Feather', 'Flower', 'Rocket', 'Turbo',
  'Combo', 'Score', 'Bonus', 'Power', 'Super', 'Speed', 'Quest', 'Stage',
  'World', 'Spark', 'Flash', 'Blast', 'Storm', 'Frost', 'Flame', 'Quake',
  'Quick', 'Quiet', 'Quartz', 'Queen', 'Shifting', 'Drifting', 'Lifting', 'Tracking',
  'Stacking', 'Packing', 'Checking', 'Blocking', 'Locking', 'Dodging', 'Charging', 'Guarding',
  'Victory', 'Journey', 'Harmony', 'Melody', 'Rhythm', 'Pattern', 'Combine', 'Explore',
  'Treasure', 'Creature', 'Control', 'Balance', 'Dynamic', 'Classic', 'Heroic', 'Swiftly',
];

export const WORLD2_PIPE_WORDS: readonly string[] = [
  'Spring', 'Vault', 'Launch', 'Bounce', 'Clear', 'Upward', 'Flight', 'Rocket',
  'Soaring', 'Leaping', 'Jumping', 'Skyward', 'Elevate', 'Hurdle', 'Gliding', 'Thruster',
  'Boost', 'Pounce', 'Ascend', 'Hopper', 'Vaulting', 'Striding', 'Springy', 'Clearing',
];

export const WORLD3_NUMBERS_PUNCTUATION: readonly string[] = [
  '1-UP!', '100', '99 coins!', 'Level 3', 'Jump?', "Don't stop!", 'Score: 500',
  '3, 2, 1!', 'Ready?', "It's me!", 'HP: 100', '2026', '7th star', 'Fire!',
  '"Go!"', '50/50', 'Stage 3-1', '10,000', '0.5s', 'Wait...', 'Win!',
  "Can't miss!", '42 hits.', 'Yes, run!', 'No fear.', '"Jump!"', '9 lives?',
  'Time: 60s', 'Top 10.', "Let's go!", '8-bit!', '64 bits', '250 pts',
  'Fast, clean.', '3rd lap!', 'Why stop?', '"Boom!"', '1234', '5678',
];

export const WORLD3_SYMBOLS_PHRASES: readonly string[] = [
  'hero@castle', '#1 champion!', 'cost $50 & up', '100% pure', 'a & b = c',
  'run & jump!', 'speed +50%', 'fire @ boss!', 'tag #win', 'gold $999',
  'shield & sword', 'fast & sharp', 'dodge the fire!', 'type with power!',
  'hit the switch!', 'dash past lava!', 'rank #1 @ 100%', 'save $25 & win',
  'angkor@world3', 'bonus +200%', 'coins & stars', 'power #99', 'jump & strike!',
  'burn @ 500F', 'combo #10!', '$100 prize', '100% accuracy', 'aim & fire!',
];

export const WORLD3_BOSS_SENTENCES: readonly string[] = [
  'The Obsidian Naga roars across the lava bridge; fire back now!',
  "Watch out for blazing embers: stay sharp, don't blink, and strike!",
  'Accuracy beats panic! Keep 100% focus & shatter his fortress shield.',
  'Score +500 bonus points by typing every symbol (#1, $99, @boss) cleanly.',
  "Don't let the fireballs reach you; finish this sentence to crack his crown!",
  'Jump over the boiling magma, lock onto the target, and unleash fire!',
  'Speed and rhythm win the castle: 3, 2, 1, launch the final barrage!',
  'Strike the dragon armor with crisp keystrokes: fast, steady, & fearless!',
];

export const WORLD3_BOSS_FIREBALLS: readonly string[] = [
  'FIRE!', '99%', '#BURN', '@HIT', 'DODGE!', '$50', 'HOT?', 'BOOM!',
  'ZAP#1', '75%', '&RUN', '100!', 'ASH!', '404!', '@NOW', '#99',
  'HEAT!', '50%', 'STOP!', 'ZING!', '$10', '911!', 'BURN?', 'POW!',
];

export const WORLD4_ANGKOR_WORDS: readonly string[] = [
  'Angkor', 'Temple', 'Lotus', 'Sunrise', 'Golden', 'Spire', 'Naga', 'Bridge',
  'Bayon', 'Apsara', 'Cambodia', 'Khmer', 'Sandstone', 'Gallery', 'Causeway', 'Horizon',
  'Kingdom', 'Heritage', 'Reflection', 'Palms', 'Carving', 'Sanctuary', 'Terrace', 'Tower',
  'Angkor Wat', '5 Towers', 'Dawn Light', '100% Gold', 'Naga #1', 'Sun@Dawn', 'Peace & Art',
  'Siem Reap', 'Ancient', 'Crown', 'Sacred', 'Legend', 'Shrine', 'Pillar', 'Lantern',
];

export const WORLD4_ANGKOR_BOSS_SENTENCES: readonly string[] = [
  'Golden sunrise lights the five lotus towers of Angkor Wat!',
  'Cross the carved Naga causeway with 100% focus & steady rhythm!',
  'Honor ancient stone artistry: type cleanly, jump high, and shine!',
  'The Guardian of Angkor tests your mastery—strike with pure precision!',
  'From Siem Reap to the sky bridge, every golden coin rewards discipline!',
  'Victory belongs to calm hands: 3, 2, 1, awaken the Golden Lotus!',
];

// ================= KHMER UNICODE (NiDA KBDKNI.DLL VERIFIED) POOLS =================
// Every single string below uses verified KBDKNI.DLL keystrokes (no hidden U+200B, pure NFC).

// World 1-1: Home Row & Elementary Khmer Syllables (ា ស ដ ថ ង ហ ក ល ើ ់ + basic vowels)
export const KM_WORLD1_HOME_ROW: readonly string[] = [
  'កា', 'សា', 'ដា', 'ថា', 'ហា', 'លា', 'កក', 'សក', 'ដក', 'លក',
  'កាល', 'សាល', 'ដាល', 'ហាល', 'កាស', 'សាស', 'ដាស', 'លាស', 'កាង', 'សាង',
  'ដាង', 'ហាង', 'លាង', 'កើត', 'ហើរ', 'លើក', 'កាក់', 'សាក់', 'ដាក់', 'លាក់',
  'ហាក់', 'កង់', 'សង់', 'ដង', 'លង', 'កោះ', 'សោះ', 'ដោះ', 'ហោះ', 'លោះ',
  'អាង', 'អាក', 'អាស', 'អាល', 'កហ', 'សហ', 'លហ', 'ដហ', 'កល', 'សល',
];

// World 1-2 & 1-3: Short Everyday Khmer Words (No heavy stacked clusters)
export const KM_WORLD1_SHORT_WORDS: readonly string[] = [
  'មាស', 'ទឹក', 'ដី', 'មេឃ', 'ឈើ', 'លោត', 'រត់', 'ដើរ', 'កាក់', 'ថ្ងៃ',
  'ខែ', 'ពេល', 'លឿន', 'ល្អ', 'ចាស់', 'ធំ', 'តូច', 'សុខ', 'ចិត្ត', 'ដៃ',
  'ជើង', 'មុខ', 'បាយ', 'ត្រី', 'សាច់', 'សួន', 'បឹង', 'កោះ', 'ភូមិ', 'ជាតិ',
  'ខ្មែរ', 'វត្ត', 'មិត្ត', 'គ្រូ', 'តុ', 'ទា', 'ឆ្មា', 'គោ', 'សេះ', 'ចាប',
  'ពន្លឺ', 'ភ្លៀង', 'ខ្យល់', 'ពពក', 'ផ្កា', 'ផ្លែ', 'ស្លឹក', 'ទន្លេ', 'ភ្នំ', 'ព្រៃ',
  'បេះ', 'ដាំ', 'ញុំ', 'សុំ', 'ចាំ', 'ដាំ', 'នំ', 'ទុំ', 'យំ', 'រាំ',
];

// World 2: Intermediate Khmer Words (Coeng Subscripts ្ & Compound Vowels)
export const KM_WORLD2_INTERMEDIATE: readonly string[] = [
  'សួស្តី', 'អរគុណ', 'កម្ពុជា', 'ប្រាសាទ', 'អង្គរវត្ត', 'ស្រុកខ្មែរ', 'ប្រទេស', 'សិល្បករ',
  'ក្លាហាន', 'ជោគជ័យ', 'ព្យាយាម', 'សាមគ្គី', 'សន្តិភាព', 'កុំព្យូទ័រ', 'អក្សរខ្មែរ', 'រៀនសូត្រ',
  'ឆ្លាតវៃ', 'ត្រឹមត្រូវ', 'ខ្លាំងក្លា', 'ភ្លឺថ្លា', 'រុងរឿង', 'សប្បាយ', 'រីករាយ', 'មិត្តភាព',
  'គ្រួសារ', 'សាលារៀន', 'ទឹកដី', 'ព្រះអាទិត្យ', 'ព្រះចន្ទ', 'ផ្កាឈូក', 'ដើមត្នោត', 'នាគរាជ',
  'កំពូល', 'រាជធានី', 'សៀមរាប', 'ភ្នំពេញ', 'ស្ពានថ្ម', 'ភ្លើងឆេះ', 'ផ្កាយភ្លឺ', 'សំឡេង',
  'បេះដូង', 'ក្តីសង្ឃឹម', 'ជំនាញ', 'ល្បឿន', 'ភាពជឿជាក់', 'ចំណេះដឹង', 'ប្រវត្តិ', 'វប្បធម៌',
];

export const KM_PIPE_WORDS: readonly string[] = [
  'លោត', 'ហោះ', 'លោតខ្ពស់', 'ឆ្លងស្ពាន', 'ហក់លោត', 'ឈានឡើង', 'រំលង', 'ហោះហើរ',
  'ស្ទុះលោត', 'ឡើងលើ', 'ឆ្លងកាត់', 'លោតទៅមុខ', 'លឿនឡើង', 'ហោះខ្ពស់',
];

// World 3: Khmer Digits (០-៩), Riel (៛), Punctuation (។ ៕ ៗ ? !) & Phrases
export const KM_WORLD3_NUMBERS_SYMBOLS: readonly string[] = [
  '១០០%', '២០២៦', '៥០០៛', '៩៩កាក់!', 'ឈ្នះហើយ!', 'លឿនៗ!', '១ ២ ៣!', 'សួស្តី!',
  'ត្រៀមខ្លួន?', 'ជ័យជម្នះ!', 'កាក់ ១០០០៛', 'ផ្កាយ ៥', 'ពិន្ទុ ៩៩៩', 'លេខ១!', 'វគ្គទី៣',
  'ពិតឬ?', 'ល្អណាស់!', 'ទៅមុខ!', 'តស៊ូៗ!', '៥០%', '២៤ម៉ោង', '៦០វិនាទី', '១២វគ្គ',
  'អង្គរ ២០២៦', 'មាស ៩៩%', 'កំពូល ៥!', 'ឈ្នះ ១០០%', 'ពិន្ទុ ២៥០', 'ប្រយ័ត្ន!', 'រួចរាល់?',
];

export const KM_WORLD4_ANGKOR: readonly string[] = [
  'អង្គរវត្ត', 'ប្រាសាទ', 'កំពូលប្រាំ', 'ផ្កាឈូក', 'ដើមត្នោត', 'នាគរាជ', 'បាយ័ន', 'អប្សរា',
  'សៀមរាប', 'កម្ពុជា', 'ថ្ងៃរះ', 'ស្ពានហាល', 'ថ្មភក់', 'ស្រះទឹក', 'ស្ថាបត្យកម្ម', 'បេតិកភណ្ឌ',
  'មរតកជាតិ', 'ប្រាសាទមាស', 'ពន្លឺព្រះអាទិត្យ', 'អង្គរធំ', 'តាព្រហ្ម', 'បន្ទាយស្រី', 'កំពូលមាស', 'សន្តិភាព',
  'អង្គរវត្ត ២០២៦', 'កំពូល ៥!', 'ផ្កាឈូកមាស', 'នាគក្បាល ៧', 'ថ្ងៃរះអង្គរ', 'ខ្មែរ ១០០%',
];

export const KM_BOSS_SENTENCES: readonly string[] = [
  'ប្រាសាទអង្គរវត្តគឺជាបេតិកភណ្ឌពិភពលោកដ៏អស្ចារ្យរបស់ខ្មែរ!',
  'វាយអក្សរខ្មែរឲ្យបានត្រឹមត្រូវ ១០០% ដើម្បីឈ្នះនាគរាជភ្លើង!',
  'ភាពត្រឹមត្រូវ និងល្បឿនលឿននឹងនាំអ្នកទៅកាន់ជ័យជម្នះ!',
  'រក្សាដៃលើជួរកណ្តាល ហើយបាញ់ដុំភ្លើងកម្ទេចសត្រូវទាំងអស់!',
  'សូមព្យាយាមបន្តដំណើរឆ្លងស្ពានថ្មទៅកាន់កំពូលប្រាសាទមាស!',
  'ប្រមូលកាក់មាស ៥០០៛ និងផ្កាយភ្លឺចែងចាំងនៅក្រោមពន្លឺព្រះអាទិត្យ!',
  'អក្សរសាស្ត្រខ្មែរដ៏ល្អផូរផង់ត្រូវការការហ្វឹកហាត់ជារៀងរាល់ថ្ងៃ!',
  'លោតឆ្លងអណ្តាតភ្លើង ហើយវាយប្រយោគនេះឲ្យលឿនបំផុត!',
];

export const KM_BOSS_FIREBALLS: readonly string[] = [
  'ភ្លើង!', '៩៩%', 'គេច!', 'ឈប់!', 'ក្តៅ!', '៥០០៛', 'បាញ់!', 'លឿន!',
  '១០០!', 'ឆេះ!', 'លោត!', 'ឈ្នះ!', '៧៥%', 'ដុំភ្លើង!', 'ប្រយ័ត្ន!', '៥០%',
];

export const ADVENTURE_STAGES: Record<StageId, StageConfig> = {
  '1-1': {
    id: '1-1',
    world: 1,
    stageNum: 1,
    title: 'Angkor Dawn Meadow',
    titleKm: 'ផ្លូវថ្មអង្គរជួរកណ្តាល',
    subtitle: 'World 1-1: Home Row & Tiny Words (Finger Guide On)',
    theme: 'angkor_sunrise',
    isBoss: false,
    targetDefeats: 12,
    bossHp: 0,
    worldScrollSpeed: 108,
    enemyWalkBonus: 26,
    spawnIntervalSec: 2.75,
    maxSimultaneousEnemies: 3,
    qBlockChance: 0.3,
    armoredChance: 0,
    pipeChance: 0,
    defaultFingerGuide: true,
    wordPool: WORLD1_HOME_ROW,
    secondaryPool: WORLD1_HOME_ROW,
    pipePool: WORLD1_HOME_ROW,
    bossSentences: [],
    bossFireballs: [],
    kmWordPool: KM_WORLD1_HOME_ROW,
    kmSecondaryPool: KM_WORLD1_HOME_ROW,
    kmPipePool: KM_PIPE_WORDS,
    kmBossSentences: [],
    kmBossFireballs: [],
  },
  '1-2': {
    id: '1-2',
    world: 1,
    stageNum: 2,
    title: 'Emerald Rice Valley',
    titleKm: 'ជ្រលងវាលស្រែមាស',
    subtitle: 'World 1-2: Short Words & Golden Relics',
    theme: 'rice_terraces',
    isBoss: false,
    targetDefeats: 16,
    bossHp: 0,
    worldScrollSpeed: 118,
    enemyWalkBonus: 32,
    spawnIntervalSec: 2.35,
    maxSimultaneousEnemies: 3,
    qBlockChance: 0.34,
    armoredChance: 0,
    pipeChance: 0,
    defaultFingerGuide: true,
    wordPool: WORLD1_SHORT_WORDS,
    secondaryPool: WORLD1_HOME_ROW,
    pipePool: WORLD1_SHORT_WORDS,
    bossSentences: [],
    bossFireballs: [],
    kmWordPool: KM_WORLD1_SHORT_WORDS,
    kmSecondaryPool: KM_WORLD1_HOME_ROW,
    kmPipePool: KM_PIPE_WORDS,
    kmBossSentences: [],
    kmBossFireballs: [],
  },
  '1-3': {
    id: '1-3',
    world: 1,
    stageNum: 3,
    title: 'Mekong Lantern Sprint',
    titleKm: 'ផ្លូវគោមមាត់ទន្លេមេគង្គ',
    subtitle: 'World 1-3: Fast Spirits & Short Word Combos',
    theme: 'mekong_dusk',
    isBoss: false,
    targetDefeats: 20,
    bossHp: 0,
    worldScrollSpeed: 128,
    enemyWalkBonus: 38,
    spawnIntervalSec: 1.95,
    maxSimultaneousEnemies: 4,
    qBlockChance: 0.32,
    armoredChance: 0,
    pipeChance: 0,
    defaultFingerGuide: true,
    wordPool: WORLD1_SHORT_WORDS,
    secondaryPool: WORLD1_SHORT_WORDS,
    pipePool: WORLD1_SHORT_WORDS,
    bossSentences: [],
    bossFireballs: [],
    kmWordPool: KM_WORLD1_SHORT_WORDS,
    kmSecondaryPool: KM_WORLD1_SHORT_WORDS,
    kmPipePool: KM_PIPE_WORDS,
    kmBossSentences: [],
    kmBossFireballs: [],
  },
  '2-1': {
    id: '2-1',
    world: 2,
    stageNum: 1,
    title: 'Ta Prohm Jungle Path',
    titleKm: 'ព្រៃប្រាសាទតាព្រហ្ម',
    subtitle: 'World 2-1: Full Alphabet / Coeng Subscripts',
    theme: 'ta_prohm',
    isBoss: false,
    targetDefeats: 15,
    bossHp: 0,
    worldScrollSpeed: 122,
    enemyWalkBonus: 30,
    spawnIntervalSec: 2.45,
    maxSimultaneousEnemies: 3,
    qBlockChance: 0.25,
    armoredChance: 0.38,
    pipeChance: 0.2,
    defaultFingerGuide: false,
    wordPool: WORLD2_INTERMEDIATE_WORDS,
    secondaryPool: WORLD2_INTERMEDIATE_WORDS,
    pipePool: WORLD2_PIPE_WORDS,
    bossSentences: [],
    bossFireballs: [],
    kmWordPool: KM_WORLD2_INTERMEDIATE,
    kmSecondaryPool: KM_WORLD1_SHORT_WORDS,
    kmPipePool: KM_PIPE_WORDS,
    kmBossSentences: [],
    kmBossFireballs: [],
  },
  '2-2': {
    id: '2-2',
    world: 2,
    stageNum: 2,
    title: 'Koh Rong Glow Shore',
    titleKm: 'ឆ្នេរកោះរ៉ុងពន្លឺផ្កាយ',
    subtitle: 'World 2-2: Armored 2-Word Scarabs & Hurdle Vaults',
    theme: 'koh_rong',
    isBoss: false,
    targetDefeats: 18,
    bossHp: 0,
    worldScrollSpeed: 132,
    enemyWalkBonus: 34,
    spawnIntervalSec: 2.2,
    maxSimultaneousEnemies: 4,
    qBlockChance: 0.24,
    armoredChance: 0.52,
    pipeChance: 0.28,
    defaultFingerGuide: false,
    wordPool: WORLD2_INTERMEDIATE_WORDS,
    secondaryPool: WORLD2_INTERMEDIATE_WORDS,
    pipePool: WORLD2_PIPE_WORDS,
    bossSentences: [],
    bossFireballs: [],
    kmWordPool: KM_WORLD2_INTERMEDIATE,
    kmSecondaryPool: KM_WORLD2_INTERMEDIATE,
    kmPipePool: KM_PIPE_WORDS,
    kmBossSentences: [],
    kmBossFireballs: [],
  },
  '2-3': {
    id: '2-3',
    world: 2,
    stageNum: 3,
    title: 'Kulen Falls Sanctuary',
    titleKm: 'ទឹកជ្រោះភ្នំគូលែន',
    subtitle: 'World 2-3: Heavy Armored Rush & Mastery',
    theme: 'kulen_falls',
    isBoss: false,
    targetDefeats: 22,
    bossHp: 0,
    worldScrollSpeed: 140,
    enemyWalkBonus: 40,
    spawnIntervalSec: 1.95,
    maxSimultaneousEnemies: 4,
    qBlockChance: 0.22,
    armoredChance: 0.65,
    pipeChance: 0.26,
    defaultFingerGuide: false,
    wordPool: WORLD2_INTERMEDIATE_WORDS,
    secondaryPool: WORLD2_INTERMEDIATE_WORDS,
    pipePool: WORLD2_PIPE_WORDS,
    bossSentences: [],
    bossFireballs: [],
    kmWordPool: KM_WORLD2_INTERMEDIATE,
    kmSecondaryPool: KM_WORLD2_INTERMEDIATE,
    kmPipePool: KM_PIPE_WORDS,
    kmBossSentences: [],
    kmBossFireballs: [],
  },
  '3-1': {
    id: '3-1',
    world: 3,
    stageNum: 1,
    title: 'Kampot Salt Mirrors',
    titleKm: 'វាលអំបិលកំពត',
    subtitle: 'World 3-1: Numbers & Punctuation',
    theme: 'kampot_salt',
    isBoss: false,
    targetDefeats: 16,
    bossHp: 0,
    worldScrollSpeed: 124,
    enemyWalkBonus: 32,
    spawnIntervalSec: 2.4,
    maxSimultaneousEnemies: 3,
    qBlockChance: 0.25,
    armoredChance: 0.4,
    pipeChance: 0.16,
    defaultFingerGuide: false,
    wordPool: WORLD3_NUMBERS_PUNCTUATION,
    secondaryPool: WORLD3_NUMBERS_PUNCTUATION,
    pipePool: WORLD3_NUMBERS_PUNCTUATION,
    bossSentences: [],
    bossFireballs: [],
    kmWordPool: KM_WORLD3_NUMBERS_SYMBOLS,
    kmSecondaryPool: KM_WORLD2_INTERMEDIATE,
    kmPipePool: KM_PIPE_WORDS,
    kmBossSentences: [],
    kmBossFireballs: [],
  },
  '3-2': {
    id: '3-2',
    world: 3,
    stageNum: 2,
    title: 'Phnom Penh Cyber 2099',
    titleKm: 'ភ្នំពេញសាយប័រ ២០៩៩',
    subtitle: 'World 3-2: Symbols & Multi-Word Phrases',
    theme: 'cyber_pp',
    isBoss: false,
    targetDefeats: 18,
    bossHp: 0,
    worldScrollSpeed: 128,
    enemyWalkBonus: 34,
    spawnIntervalSec: 2.45,
    maxSimultaneousEnemies: 3,
    qBlockChance: 0.24,
    armoredChance: 0.45,
    pipeChance: 0.16,
    defaultFingerGuide: false,
    wordPool: WORLD3_SYMBOLS_PHRASES,
    secondaryPool: WORLD3_NUMBERS_PUNCTUATION,
    pipePool: WORLD3_NUMBERS_PUNCTUATION,
    bossSentences: [],
    bossFireballs: [],
    kmWordPool: KM_WORLD3_NUMBERS_SYMBOLS,
    kmSecondaryPool: KM_WORLD3_NUMBERS_SYMBOLS,
    kmPipePool: KM_PIPE_WORDS,
    kmBossSentences: [],
    kmBossFireballs: [],
  },
  '3-3': {
    id: '3-3',
    world: 3,
    stageNum: 3,
    title: 'Volcano Obsidian Keep',
    titleKm: 'បន្ទាយមេនាគភ្លើង',
    subtitle: 'World 3-3 BOSS: Defeat the Obsidian Naga!',
    theme: 'volcano_citadel',
    isBoss: true,
    targetDefeats: 6,
    bossHp: 6,
    worldScrollSpeed: 28,
    enemyWalkBonus: 82,
    spawnIntervalSec: 4.8,
    maxSimultaneousEnemies: 2,
    qBlockChance: 0,
    armoredChance: 0,
    pipeChance: 0,
    defaultFingerGuide: false,
    wordPool: WORLD3_BOSS_FIREBALLS,
    secondaryPool: WORLD3_SYMBOLS_PHRASES,
    pipePool: WORLD3_BOSS_FIREBALLS,
    bossSentences: WORLD3_BOSS_SENTENCES,
    bossFireballs: WORLD3_BOSS_FIREBALLS,
    kmWordPool: KM_BOSS_FIREBALLS,
    kmSecondaryPool: KM_WORLD3_NUMBERS_SYMBOLS,
    kmPipePool: KM_BOSS_FIREBALLS,
    kmBossSentences: KM_BOSS_SENTENCES,
    kmBossFireballs: KM_BOSS_FIREBALLS,
  },
  '4-1': {
    id: '4-1',
    world: 4,
    stageNum: 1,
    title: 'Angkor Causeway',
    titleKm: 'ស្ពានហាលអង្គរវត្ត',
    subtitle: 'World 4-1: Golden Sunrise at Angkor Wat',
    theme: 'angkor_sunrise',
    isBoss: false,
    targetDefeats: 16,
    bossHp: 0,
    worldScrollSpeed: 126,
    enemyWalkBonus: 32,
    spawnIntervalSec: 2.35,
    maxSimultaneousEnemies: 3,
    qBlockChance: 0.28,
    armoredChance: 0.4,
    pipeChance: 0.2,
    defaultFingerGuide: false,
    wordPool: WORLD4_ANGKOR_WORDS,
    secondaryPool: WORLD4_ANGKOR_WORDS,
    pipePool: WORLD2_PIPE_WORDS,
    bossSentences: [],
    bossFireballs: [],
    kmWordPool: KM_WORLD4_ANGKOR,
    kmSecondaryPool: KM_WORLD1_SHORT_WORDS,
    kmPipePool: KM_PIPE_WORDS,
    kmBossSentences: [],
    kmBossFireballs: [],
  },
  '4-2': {
    id: '4-2',
    world: 4,
    stageNum: 2,
    title: 'Celestial Naga Bridge',
    titleKm: 'ស្ពាននាគលើពពក',
    subtitle: 'World 4-2: Sky Temples, Armored Guardians & Vaults',
    theme: 'celestial_naga',
    isBoss: false,
    targetDefeats: 20,
    bossHp: 0,
    worldScrollSpeed: 136,
    enemyWalkBonus: 38,
    spawnIntervalSec: 2.1,
    maxSimultaneousEnemies: 4,
    qBlockChance: 0.25,
    armoredChance: 0.55,
    pipeChance: 0.25,
    defaultFingerGuide: false,
    wordPool: WORLD4_ANGKOR_WORDS,
    secondaryPool: WORLD3_SYMBOLS_PHRASES,
    pipePool: WORLD2_PIPE_WORDS,
    bossSentences: [],
    bossFireballs: [],
    kmWordPool: KM_WORLD4_ANGKOR,
    kmSecondaryPool: KM_WORLD2_INTERMEDIATE,
    kmPipePool: KM_PIPE_WORDS,
    kmBossSentences: [],
    kmBossFireballs: [],
  },
  '4-3': {
    id: '4-3',
    world: 4,
    stageNum: 3,
    title: 'Guardian of Angkor',
    titleKm: 'នាគរាជអង្គរ (BOSS)',
    subtitle: 'World 4-3 BOSS: Golden Sunrise Angkor Wat Finale!',
    theme: 'angkor_sunrise',
    isBoss: true,
    targetDefeats: 6,
    bossHp: 6,
    worldScrollSpeed: 28,
    enemyWalkBonus: 86,
    spawnIntervalSec: 4.5,
    maxSimultaneousEnemies: 2,
    qBlockChance: 0,
    armoredChance: 0,
    pipeChance: 0,
    defaultFingerGuide: false,
    wordPool: WORLD3_BOSS_FIREBALLS,
    secondaryPool: WORLD4_ANGKOR_WORDS,
    pipePool: WORLD3_BOSS_FIREBALLS,
    bossSentences: WORLD4_ANGKOR_BOSS_SENTENCES,
    bossFireballs: WORLD3_BOSS_FIREBALLS,
    kmWordPool: KM_BOSS_FIREBALLS,
    kmSecondaryPool: KM_WORLD4_ANGKOR,
    kmPipePool: KM_BOSS_FIREBALLS,
    kmBossSentences: KM_BOSS_SENTENCES,
    kmBossFireballs: KM_BOSS_FIREBALLS,
  },
};

// ================= TYPING TEST POOLS (ENGLISH & KHMER) =================

export const TYPING_TEST_COMMON_WORDS: readonly string[] = [
  'the', 'be', 'to', 'of', 'and', 'a', 'in', 'that', 'have', 'it',
  'for', 'not', 'on', 'with', 'he', 'as', 'you', 'do', 'at', 'this',
  'but', 'his', 'by', 'from', 'they', 'we', 'say', 'her', 'she', 'or',
  'an', 'will', 'my', 'one', 'all', 'would', 'there', 'their', 'what', 'so',
  'up', 'out', 'if', 'about', 'who', 'get', 'which', 'go', 'me', 'when',
  'make', 'can', 'like', 'time', 'no', 'just', 'him', 'know', 'take', 'people',
  'into', 'year', 'your', 'good', 'some', 'could', 'them', 'see', 'other', 'than',
  'then', 'now', 'look', 'only', 'come', 'its', 'over', 'think', 'also', 'back',
  'after', 'use', 'two', 'how', 'our', 'work', 'first', 'well', 'way', 'even',
  'new', 'want', 'because', 'any', 'these', 'give', 'day', 'most', 'us', 'great',
  'between', 'need', 'large', 'often', 'hand', 'high', 'place', 'hold', 'turn', 'follow',
  'act', 'why', 'ask', 'change', 'went', 'light', 'kind', 'off', 'house', 'picture',
  'try', 'again', 'animal', 'point', 'world', 'near', 'build', 'self', 'earth', 'head',
  'stand', 'own', 'page', 'should', 'found', 'answer', 'school', 'grow', 'study', 'still',
  'learn', 'plant', 'cover', 'food', 'sun', 'four', 'thought', 'let', 'keep', 'eye',
  'never', 'last', 'door', 'city', 'tree', 'cross', 'since', 'hard', 'start', 'might',
  'story', 'far', 'sea', 'draw', 'left', 'late', 'run', 'while', 'press', 'close',
  'night', 'real', 'life', 'few', 'north', 'open', 'seem', 'together', 'next', 'white',
  'begin', 'got', 'walk', 'example', 'ease', 'paper', 'group', 'always', 'music', 'those',
  'both', 'mark', 'book', 'letter', 'until', 'mile', 'river', 'car', 'feet', 'care',
  'second', 'plain', 'usual', 'young', 'ready', 'above', 'ever', 'red', 'list', 'though',
  'feel', 'talk', 'bird', 'soon', 'body', 'dog', 'family', 'direct', 'pose', 'leave',
  'song', 'measure', 'state', 'product', 'black', 'short', 'class', 'wind', 'question', 'happen',
  'complete', 'ship', 'area', 'half', 'rock', 'order', 'fire', 'south', 'problem', 'piece',
];

export const TYPING_TEST_NUMBERS_SYMBOLS: readonly string[] = [
  '100%', '2026', '42', '$19.99', '#1', 'user@pc', 'a&b', '3.1415', '0xFF', 'v2.0',
  '99!', 'why?', '"ok"', "don't", '(50)', '[7]', '1/2', '8*9=72', '10-4', '5+5=10',
  'score:850', 'hp=100', 'fps:60', '1280x720', '98.5%', '$250', '#404', 'dev@local', 'x<y', 'a>=b',
  '1-UP!', '3,2,1', '00:30', '24/7', '64-bit', '80+wpm', 'tier#3', 'cost:$0', 'net&raw', 'fn()',
  'arr[0]', '{ok}', 'p->x', 'c++', '7th', '2nd', '1st', '3rd', '4096', '1024',
  '512MB', '1000ms', '2.5x', '0.01', '777!', '9001', '50/50', '9/10', '"yes!"', "can't",
];

export const TYPING_TEST_QUOTES_CODE: readonly string[] = [
  'Simplicity is prerequisite for reliability, and steady accuracy always beats frantic speed.',
  'const netWpm = Math.round((correctChars / 5) / Math.max(minutes, 0.01));',
  'Practice does not make perfect; only deliberate, accurate practice builds lasting muscle memory.',
  'for (let i = 0; i < coins.length; i++) { totalScore += coins[i].value * combo; }',
  'Golden sunrise over Angkor Wat reminds us that mastery is built stone by stone.',
  'fn toggle_fullscreen(win: tauri::WebviewWindow) -> Result<bool, String> { win.is_fullscreen().map_err(|e| e.to_string()) }',
  'It does not matter how slowly you go as long as you keep your rhythm and never stop.',
  'if (target.typedCount === target.word.length) { spawnFireball(hero.x, hero.y, target); }',
  'Well done is better than well said; every clean keystroke carries you closer to the temple.',
  'const clamp = (val: number, min: number, max: number): number => Math.min(max, Math.max(min, val));',
];

export const KM_TYPING_TEST_COMMON: readonly string[] = [
  ...KM_WORLD1_SHORT_WORDS,
  ...KM_WORLD2_INTERMEDIATE,
  ...KM_WORLD4_ANGKOR.filter((w) => !w.includes(' ')),
];

export const KM_TYPING_TEST_NUMBERS_SYMBOLS: readonly string[] = [
  '១០០%', '២០២៦', '៥០០៛', '១០០០៛', '៩៩!', '១២៣៤', '៥៦៧៨', '៩០%', '២៤ម៉ោង', '៥០%',
  'លេខ១!', 'វគ្គទី៤', 'កាក់៩៩', 'ផ្កាយ៥', 'លឿនៗ!', 'ឈ្នះហើយ!', 'ពិតឬ?', 'សួស្តី!', 'អង្គរ!', '(១២៣)',
  '(១០០)', '«ខ្មែរ»', '៥០០០៛', '៦០វិនាទី', '៣០វិនាទី', '១៥វិនាទី', '៨៥%', '៩៨%', '១២វគ្គ', '៤ពិភព',
];

export const KM_TYPING_TEST_QUOTES: readonly string[] = [
  'ប្រាសាទអង្គរវត្ត គឺជា បេតិកភណ្ឌ ពិភពលោក ដ៏អស្ចារ្យ របស់ ប្រជាជន ខ្មែរ!',
  'ព្យាយាម គង់ បាន សម្រេច ហើយ ការហ្វឹកហាត់ រាល់ថ្ងៃ នាំ មក នូវ ជោគជ័យ។',
  'ទឹក ហូរ មិន ដាច់ ថ្ម ក៏ អាច រលោង បាន ដូច ការ រៀន វាយ អក្សរ ខ្មែរ។',
  'សូម រក្សា ម្រាមដៃ លើ ជួរ កណ្តាល ដើម្បី វាយ អក្សរ បាន លឿន និង ត្រឹមត្រូវ ១០០%!',
  'ពន្លឺ ថ្ងៃរះ លើ កំពូល ប្រាំ នៃ ប្រាសាទ អង្គរវត្ត ភ្លឺ ចែងចាំង ដូច មាស!',
  'សាមគ្គីភាព ភាពក្លាហាន និង ចំណេះដឹង គឺជា កម្លាំង ដ៏ ខ្លាំងក្លា បំផុត។',
];

export function getNextStageId(current: StageId): StageId | null {
  const idx = STAGE_ORDER.indexOf(current);
  if (idx < 0 || idx >= STAGE_ORDER.length - 1) return null;
  return STAGE_ORDER[idx + 1];
}

export function pickNonCollidingWord(
  pool: readonly string[],
  avoidFirstChars: ReadonlySet<string>,
  recentWords: ReadonlySet<string>
): string {
  if (pool.length === 0) return 'jump';

  const preferred: string[] = [];
  const fallbackNoCollide: string[] = [];

  for (let i = 0; i < pool.length; i++) {
    const word = pool[i];
    if (!word) continue;
    const first = word[0];
    const collides = avoidFirstChars.has(first);
    const recent = recentWords.has(word);
    if (!collides && !recent) {
      preferred.push(word);
    } else if (!collides) {
      fallbackNoCollide.push(word);
    }
  }

  const source =
    preferred.length > 0
      ? preferred
      : fallbackNoCollide.length > 0
        ? fallbackNoCollide
        : pool;

  return source[Math.floor(Math.random() * source.length)];
}

export function buildTypingTestStream(
  poolId: TypingPoolId,
  minWordCount = 180,
  typingLang: TypingLang = 'en'
): string[] {
  const words: string[] = [];

  if (poolId === 'quotes_code') {
    const quotePool = typingLang === 'km' ? KM_TYPING_TEST_QUOTES : TYPING_TEST_QUOTES_CODE;
    const shuffled = [...quotePool].sort(() => Math.random() - 0.5);
    let cursor = 0;
    while (words.length < minWordCount) {
      const snippet = shuffled[cursor % shuffled.length];
      cursor += 1;
      const parts = snippet.split(' ').filter((p) => p.length > 0);
      for (const part of parts) {
        words.push(part);
      }
    }
    return words;
  }

  const source =
    typingLang === 'km'
      ? poolId === 'numbers_symbols'
        ? KM_TYPING_TEST_NUMBERS_SYMBOLS
        : KM_TYPING_TEST_COMMON
      : poolId === 'numbers_symbols'
        ? TYPING_TEST_NUMBERS_SYMBOLS
        : TYPING_TEST_COMMON_WORDS;

  let prev = '';
  for (let i = 0; i < minWordCount; i++) {
    let pick = source[Math.floor(Math.random() * source.length)];
    if (pick === prev && source.length > 1) {
      pick = source[(source.indexOf(pick) + 1 + Math.floor(Math.random() * (source.length - 1))) % source.length];
    }
    words.push(pick);
    prev = pick;
  }
  return words;
}
