import crypto from 'node:crypto';

// Curated authoritative server-side Exam word banks (Zero client tampering possible)
const EN_EXAM_WORDS: readonly string[] = [
  'angkor', 'temple', 'sunrise', 'golden', 'lotus', 'bridge', 'castle', 'river', 'mountain', 'forest',
  'garden', 'lantern', 'shadow', 'spirit', 'crystal', 'phoenix', 'shield', 'knight', 'dragon', 'harbor',
  'valley', 'horizon', 'journey', 'harmony', 'melody', 'rhythm', 'pattern', 'balance', 'dynamic', 'classic',
  'victory', 'freedom', 'wisdom', 'courage', 'respect', 'science', 'history', 'culture', 'artisan', 'carving',
  'sandstone', 'gallery', 'terrace', 'palace', 'village', 'morning', 'evening', 'weather', 'breeze', 'thunder',
  'lightning', 'rainbow', 'waterfall', 'emerald', 'diamond', 'silver', 'copper', 'bronze', 'marble', 'granite',
  'keyboard', 'typing', 'speed', 'focus', 'steady', 'accurate', 'quality', 'practice', 'master', 'student',
  'teacher', 'school', 'library', 'chapter', 'journal', 'letter', 'message', 'signal', 'network', 'system',
  'program', 'project', 'service', 'browser', 'canvas', 'render', 'pixel', 'sprite', 'arcade', 'motion',
  'engine', 'memory', 'buffer', 'stream', 'verify', 'secure', 'record', 'archive', 'server', 'client',
  'planet', 'island', 'ocean', 'coast', 'desert', 'canyon', 'summit', 'glacier', 'meadow', 'orchard',
  'harvest', 'bamboo', 'coconut', 'mango', 'jasmine', 'orchid', 'cypress', 'willow', 'cedar', 'maple',
  'falcon', 'eagle', 'heron', 'dolphin', 'turtle', 'panther', 'tiger', 'rabbit', 'monkey', 'scarab',
  'compass', 'anchor', 'voyage', 'beacon', 'citadel', 'fortress', 'sanctuary', 'monument', 'pavilion', 'courtyard',
  'through', 'string', 'strong', 'strike', 'stretch', 'scratch', 'strange', 'street', 'sprint', 'spring',
  'thinking', 'throwing', 'explore', 'treasure', 'control', 'combine', 'achieve', 'improve', 'inspire', 'create',
  'believe', 'discover', 'progress', 'challenge', 'champion', 'grateful', 'peaceful', 'bright', 'swift', 'clean',
  'always', 'before', 'between', 'during', 'enough', 'family', 'friend', 'future', 'global', 'growth',
  'honest', 'humble', 'impact', 'inside', 'leader', 'listen', 'moment', 'nature', 'notice', 'number',
  'object', 'office', 'orange', 'origin', 'output', 'people', 'period', 'person', 'public', 'puzzle',
];

// 100% KBDKNI.DLL Normal+Shift verified Khmer Unicode exam words (zero untypable chars!)
const KM_EXAM_WORDS: readonly string[] = [
  'អង្គរវត្ត', 'ប្រាសាទ', 'កម្ពុជា', 'សួស្តី', 'អរគុណ', 'ជោគជ័យ', 'ព្យាយាម', 'សាមគ្គី', 'សន្តិភាព', 'វប្បធម៌',
  'ផ្កាឈូក', 'ដើមត្នោត', 'នាគរាជ', 'អប្សរា', 'បាយ័ន', 'សៀមរាប', 'ភ្នំពេញ', 'ទន្លេ', 'ភ្នំ', 'ព្រៃ',
  'កំពូល', 'ស្ពានថ្ម', 'ថ្ងៃរះ', 'ពន្លឺ', 'មាស', 'ទឹក', 'មេឃ', 'ខ្យល់', 'ភ្លៀង', 'ពពក',
  'ក្លាហាន', 'ឆ្លាតវៃ', 'ត្រឹមត្រូវ', 'ខ្លាំងក្លា', 'ភ្លឺថ្លា', 'រុងរឿង', 'សប្បាយ', 'រីករាយ', 'មិត្តភាព', 'គ្រួសារ',
  'សាលារៀន', 'ចំណេះដឹង', 'ប្រវត្តិ', 'ជំនាញ', 'ល្បឿន', 'អក្សរខ្មែរ', 'កុំព្យូទ័រ', 'រៀនសូត្រ', 'បេះដូង', 'ក្តីសង្ឃឹម',
  'បេតិកភណ្ឌ', 'មរតកជាតិ', 'ស្ថាបត្យកម្ម', 'ស្ពានហាល', 'ថ្មភក់', 'ស្រះទឹក', 'អង្គរធំ', 'តាព្រហ្ម', 'បន្ទាយស្រី', 'ប្រទេស',
  'រាជធានី', 'សិល្បករ', 'ទឹកដី', 'ព្រះអាទិត្យ', 'ព្រះចន្ទ', 'ផ្កាយភ្លឺ', 'សំឡេង', 'ភ្លើងឆេះ', 'លោត', 'រត់',
  'ដើរ', 'កាក់', 'ថ្ងៃ', 'ពេល', 'លឿន', 'សុខ', 'ចិត្ត', 'មិត្ត', 'គ្រូ', 'ភូមិ',
  'ជាតិ', 'ខ្មែរ', 'សួន', 'បឹង', 'កោះ', 'ស្លឹក', 'ផ្កា', 'ផ្លែ', 'បាយ', 'ត្រី',
  'រៀបចំ', 'ការងារ', 'អនាគត', 'គំនិត', 'សៀវភៅ', 'សិស្ស', 'ជ័យជម្នះ', 'ប្រយ័ត្ន', 'សុវត្ថិភាព', 'គុណភាព',
];

export function generateServerExamPrompt(lang: 'en' | 'km', durationSec: 30 | 60 | 120): string[] {
  const pool = lang === 'km' ? KM_EXAM_WORDS : EN_EXAM_WORDS;
  // Generate enough words so even a 180 WPM typist never runs out during 120s
  const targetCount = durationSec === 30 ? 110 : durationSec === 60 ? 210 : 380;
  const words: string[] = [];
  let prev = '';

  for (let i = 0; i < targetCount; i++) {
    let idx = crypto.randomInt(0, pool.length);
    let pick = pool[idx];
    if (pick === prev) {
      pick = pool[(idx + 1 + crypto.randomInt(0, pool.length - 1)) % pool.length];
    }
    words.push(pick);
    prev = pick;
  }
  return words;
}
