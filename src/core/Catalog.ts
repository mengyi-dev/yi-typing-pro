import type { MusicTrack } from '../audio/RetroSynth';

export type HeroSkinId =
  | 'krama'
  | 'guardian'
  | 'hanuman'
  | 'cybercat'
  | 'naga'
  | 'keybot'
  | 'lotus'
  | 'scholar';

export type PlaygroundId =
  | 'angkor_sunrise'
  | 'mekong_dusk'
  | 'rice_terraces'
  | 'ta_prohm'
  | 'koh_rong'
  | 'kampot_salt'
  | 'cyber_pp'
  | 'kulen_falls'
  | 'celestial_naga'
  | 'volcano_citadel';

export type PlaygroundSelection = 'auto' | PlaygroundId;

export type LightEnemyId =
  | 'shadow_wisp'
  | 'river_frog'
  | 'straw_imp'
  | 'vine_slime'
  | 'spark_jelly'
  | 'salt_sprite'
  | 'glitch_drone'
  | 'magma_slime';

export type HeavyEnemyId = 'stone_scarab' | 'mecha_beetle' | 'lava_sentinel';

export type ChestThemeId = 'gold_relic' | 'lantern_box' | 'holo_cube' | 'ember_core';

export type GateThemeId =
  | 'naga_pillar'
  | 'bamboo_arch'
  | 'wood_hurdle'
  | 'root_gate'
  | 'tiki_post'
  | 'salt_post'
  | 'laser_gate'
  | 'river_gate'
  | 'cloud_pillar'
  | 'flame_gate';

export interface MilestoneSpec {
  type: 'starter' | 'stage_clear' | 'wpm' | 'accuracy' | 'boss_clear';
  stageId?: string;
  threshold?: number;
  labelEn: string;
  labelKm: string;
}

export interface HeroSkinMeta {
  id: HeroSkinId;
  code: string;
  nameEn: string;
  nameKm: string;
  descEn: string;
  descKm: string;
  accent: string;
  coinCost: number;
  milestone: MilestoneSpec;
}

export interface PlaygroundMeta {
  id: PlaygroundId;
  code: string;
  nameEn: string;
  nameKm: string;
  descEn: string;
  descKm: string;
  accent: string;
  coinCost: number;
  milestone: MilestoneSpec;
  enemy1: LightEnemyId;
  enemy2: HeavyEnemyId;
  chest: ChestThemeId;
  gateType: GateThemeId;
  boltColor: string;
  musicTrack: MusicTrack;
}

export const HERO_SKIN_ORDER: readonly HeroSkinId[] = [
  'krama',
  'scholar',
  'hanuman',
  'cybercat',
  'guardian',
  'lotus',
  'keybot',
  'naga',
];

export const PLAYGROUND_ORDER: readonly PlaygroundId[] = [
  'angkor_sunrise',
  'rice_terraces',
  'mekong_dusk',
  'ta_prohm',
  'koh_rong',
  'kampot_salt',
  'kulen_falls',
  'cyber_pp',
  'celestial_naga',
  'volcano_citadel',
];

export const HERO_SKINS: Record<HeroSkinId, HeroSkinMeta> = {
  krama: {
    id: 'krama',
    code: '01',
    nameEn: 'Krama Runner (Sokha)',
    nameKm: 'សុខា ក្រមា',
    descEn: 'Fluttering red-white Krama scarf, golden headband & sprint shoes.',
    descKm: 'ក្រមាពណ៌ក្រហម-ស ខ្សែក្បាលមាស និងស្បែកជើងរត់លឿន។',
    accent: '#e00025',
    coinCost: 0,
    milestone: { type: 'starter', labelEn: 'Free Starter', labelKm: 'ឥតគិតថ្លៃ (ដំបូង)' },
  },
  scholar: {
    id: 'scholar',
    code: '08',
    nameEn: 'Khmer Pixel Scholar',
    nameKm: 'សិស្សឆ្លាតកម្ពុជា',
    descEn: 'Crisp white student uniform, crimson backpack & golden sneakers.',
    descKm: 'ឯកសណ្ឋានសិស្សសាលា កាតាបក្រហម និងស្បែកជើងមាស។',
    accent: '#3b82f6',
    coinCost: 50,
    milestone: { type: 'stage_clear', stageId: '1-1', labelEn: 'Clear Stage 1-1', labelKm: 'ឈ្នះវគ្គ 1-1' },
  },
  hanuman: {
    id: 'hanuman',
    code: '03',
    nameEn: 'Hanuman Spirit Hero',
    nameKm: 'ហនុមានតូច',
    descEn: 'Legendary white monkey warrior with golden circlet & wind sparks.',
    descKm: 'វីរជនហនុមានស មកុដមាស និងថាមពលខ្យល់។',
    accent: '#f97316',
    coinCost: 90,
    milestone: { type: 'stage_clear', stageId: '1-3', labelEn: 'Clear World 1 (1-3)', labelKm: 'ឈ្នះពិភពទី១ (1-3)' },
  },
  cybercat: {
    id: 'cybercat',
    code: '04',
    nameEn: 'Champa Cyber-Cat',
    nameKm: 'ឆ្មាផ្កាចំប៉ា',
    descEn: 'Glowing cyan visor goggles, Cambodia neckerchief & jet boots.',
    descKm: 'វ៉ែនតាពន្លឺសាយប័រ កន្សែងទង់ជាតិ និងស្បែកជើងហោះ។',
    accent: '#fb923c',
    coinCost: 130,
    milestone: { type: 'wpm', threshold: 35, labelEn: 'Reach 35+ WPM', labelKm: 'ល្បឿន 35+ WPM' },
  },
  guardian: {
    id: 'guardian',
    code: '02',
    nameEn: 'Angkor Golden Guardian',
    nameKm: 'អ្នកចម្បាំងមាសអង្គរ',
    descEn: 'Golden Mokot crown, royal crimson cape & cyan energy gauntlets.',
    descKm: 'មកុដមាសអង្គរ អាវគ្រោះក្រហម និងស្រោមដៃថាមពល។',
    accent: '#fbd000',
    coinCost: 175,
    milestone: { type: 'stage_clear', stageId: '2-3', labelEn: 'Clear World 2 (2-3)', labelKm: 'ឈ្នះពិភពទី២ (2-3)' },
  },
  lotus: {
    id: 'lotus',
    code: '07',
    nameEn: 'Lotus Shadow Runner',
    nameKm: 'អ្នករត់ផ្កាឈូក',
    descEn: 'Royal indigo ninja-dash armor with magenta lotus crest.',
    descKm: 'ឈុតពណ៌ស្វាយ-មាស ខ្សែក្បាលផ្កាឈូក និងល្បឿនរន្ទះ។',
    accent: '#ec4899',
    coinCost: 220,
    milestone: { type: 'accuracy', threshold: 96, labelEn: 'Finish with 96%+ Acc', labelKm: 'ភាពត្រឹមត្រូវ 96%+' },
  },
  keybot: {
    id: 'keybot',
    code: '06',
    nameEn: 'KeyBot-KH',
    nameKm: 'រ៉ូបូតគ្រាប់ចុច',
    descEn: 'Mechanical keycap head, glowing LED eyes & rocket boots.',
    descKm: 'ក្បាលគ្រាប់ចុចមេកានិច ភ្នែក LED និងស្បែកជើងរ៉ុក្កែត។',
    accent: '#38bdf8',
    coinCost: 280,
    milestone: { type: 'wpm', threshold: 55, labelEn: 'Reach 55+ WPM', labelKm: 'ល្បឿន 55+ WPM' },
  },
  naga: {
    id: 'naga',
    code: '05',
    nameEn: 'Baby Naga Spark',
    nameKm: 'នាគតូចមាស',
    descEn: 'Emerald baby Naga dragon with golden horns & blazing spark breath.',
    descKm: 'នាគតូចពណ៌បៃតង-មាស ស្នែងមាស និងដុំភ្លើងវាយអក្សរ។',
    accent: '#22c55e',
    coinCost: 350,
    milestone: { type: 'boss_clear', labelEn: 'Defeat Any World Boss', labelKm: 'កម្ទេចមេនាគវគ្គណាមួយ' },
  },
};

export const PLAYGROUNDS: Record<PlaygroundId, PlaygroundMeta> = {
  angkor_sunrise: {
    id: 'angkor_sunrise',
    code: '01',
    nameEn: 'Angkor Sunrise Causeway',
    nameKm: 'ផ្លូវថ្មអង្គរថ្ងៃរះ',
    descEn: 'Golden Angkor Wat dawn, lotus pond reflections & laterite temple causeway.',
    descKm: 'ប្រាសាទអង្គរវត្តពេលថ្ងៃរះ ស្រះផ្កាឈូក និងផ្លូវថ្មភក់បុរាណ។',
    accent: '#f59e0b',
    coinCost: 0,
    milestone: { type: 'starter', labelEn: 'Free Starter', labelKm: 'ឥតគិតថ្លៃ (ដំបូង)' },
    enemy1: 'shadow_wisp',
    enemy2: 'stone_scarab',
    chest: 'gold_relic',
    gateType: 'naga_pillar',
    boltColor: '#fbd000',
    musicTrack: 'angkor',
  },
  rice_terraces: {
    id: 'rice_terraces',
    code: '03',
    nameEn: 'Emerald Rice Terraces',
    nameKm: 'វាលស្រែបៃតងកម្ពុជា',
    descEn: 'Stepped green paddies, Cardamom hills, stilt huts & sugar palms (ដើមត្នោត).',
    descKm: 'វាលស្រែបៃតងខ្ចី ជួរភ្នំក្រវាញ ផ្ទះឈើ និងដើមត្នោតខ្មែរ។',
    accent: '#22c55e',
    coinCost: 70,
    milestone: { type: 'stage_clear', stageId: '1-1', labelEn: 'Clear Stage 1-1', labelKm: 'ឈ្នះវគ្គ 1-1' },
    enemy1: 'straw_imp',
    enemy2: 'stone_scarab',
    chest: 'gold_relic',
    gateType: 'wood_hurdle',
    boltColor: '#4ade80',
    musicTrack: 'overworld',
  },
  mekong_dusk: {
    id: 'mekong_dusk',
    code: '02',
    nameEn: 'Mekong Riverfront Dusk',
    nameKm: 'មាត់ទន្លេមេគង្គពេលល្ងាច',
    descEn: 'Royal Palace spires at twilight, shimmering river & crimson lanterns.',
    descKm: 'កំពូលព្រះបរមរាជវាំងពេលល្ងាច ទន្លេមេគង្គ និងគោមភ្លើងក្រហម។',
    accent: '#ec4899',
    coinCost: 90,
    milestone: { type: 'stage_clear', stageId: '1-3', labelEn: 'Clear World 1 (1-3)', labelKm: 'ឈ្នះពិភពទី១ (1-3)' },
    enemy1: 'river_frog',
    enemy2: 'stone_scarab',
    chest: 'lantern_box',
    gateType: 'bamboo_arch',
    boltColor: '#f472b6',
    musicTrack: 'twilight',
  },
  ta_prohm: {
    id: 'ta_prohm',
    code: '04',
    nameEn: 'Ta Prohm Jungle Ruins',
    nameKm: 'ព្រៃប្រាសាទតាព្រហ្ម',
    descEn: 'Emerald rainforest sunbeams & giant silk-cotton roots wrapping ancient ruins.',
    descKm: 'ពន្លឺព្រៃត្រូពិច និងឫសដើមស្ពុងឱបប្រាសាទថ្មបុរាណតាព្រហ្ម។',
    accent: '#10b981',
    coinCost: 140,
    milestone: { type: 'stage_clear', stageId: '2-2', labelEn: 'Clear Stage 2-2', labelKm: 'ឈ្នះវគ្គ 2-2' },
    enemy1: 'vine_slime',
    enemy2: 'stone_scarab',
    chest: 'gold_relic',
    gateType: 'root_gate',
    boltColor: '#38bdf8',
    musicTrack: 'angkor',
  },
  koh_rong: {
    id: 'koh_rong',
    code: '05',
    nameEn: 'Koh Rong Glow Beach',
    nameKm: 'ឆ្នេរកោះរ៉ុងពន្លឺផ្កាយ',
    descEn: 'Starlit tropical night, crescent moon & glowing cyan bioluminescent surf.',
    descKm: 'ឆ្នេរកោះរ៉ុងពេលយប់ ព្រះចន្ទមួយចំណិត និងរលកពន្លឺពណ៌ខៀវ។',
    accent: '#06b6d4',
    coinCost: 170,
    milestone: { type: 'wpm', threshold: 30, labelEn: 'Reach 30+ WPM', labelKm: 'ល្បឿន 30+ WPM' },
    enemy1: 'spark_jelly',
    enemy2: 'mecha_beetle',
    chest: 'lantern_box',
    gateType: 'tiki_post',
    boltColor: '#22d3ee',
    musicTrack: 'twilight',
  },
  kampot_salt: {
    id: 'kampot_salt',
    code: '06',
    nameEn: 'Kampot Mist & Salt Fields',
    nameKm: 'វាលអំបិលកំពតពេលព្រឹក',
    descEn: 'Rose-gold dawn over reflective salt mirrors, salt pyramids & Bokor mist.',
    descKm: 'ព្រលឹមពណ៌ផ្កាឈូកលើស្រែអំបិលកំពត និងអ័ព្ទភ្នំបូកគោ។',
    accent: '#fb7185',
    coinCost: 210,
    milestone: { type: 'accuracy', threshold: 95, labelEn: 'Finish with 95%+ Acc', labelKm: 'ភាពត្រឹមត្រូវ 95%+' },
    enemy1: 'salt_sprite',
    enemy2: 'stone_scarab',
    chest: 'gold_relic',
    gateType: 'salt_post',
    boltColor: '#f43f5e',
    musicTrack: 'sprint',
  },
  kulen_falls: {
    id: 'kulen_falls',
    code: '08',
    nameEn: 'Kulen Waterfall Sanctuary',
    nameKm: 'ទឹកជ្រោះភ្នំគូលែន',
    descEn: 'Sacred Phnom Kulen waterfalls, curved pixel rainbow & wet basalt bridge.',
    descKm: 'ទឹកធ្លាក់ភ្នំគូលែន ឥន្ទធនូ និងស្ពានថ្មធម្មជាតិ។',
    accent: '#3b82f6',
    coinCost: 250,
    milestone: { type: 'stage_clear', stageId: '2-3', labelEn: 'Clear World 2 (2-3)', labelKm: 'ឈ្នះពិភពទី២ (2-3)' },
    enemy1: 'river_frog',
    enemy2: 'stone_scarab',
    chest: 'gold_relic',
    gateType: 'river_gate',
    boltColor: '#60a5fa',
    musicTrack: 'overworld',
  },
  cyber_pp: {
    id: 'cyber_pp',
    code: '07',
    nameEn: 'Phnom Penh Cyber 2099',
    nameKm: 'ភ្នំពេញសាយប័រ ២០៩៩',
    descEn: 'Neon Independence Monument (វិមានឯករាជ្យ), synthwave sun & cyber highway.',
    descKm: 'វិមានឯករាជ្យពន្លឺនីអុង ទីក្រុងអនាគត និងផ្លូវហាយវេឌីជីថល។',
    accent: '#38bdf8',
    coinCost: 290,
    milestone: { type: 'wpm', threshold: 50, labelEn: 'Reach 50+ WPM', labelKm: 'ល្បឿន 50+ WPM' },
    enemy1: 'glitch_drone',
    enemy2: 'mecha_beetle',
    chest: 'holo_cube',
    gateType: 'laser_gate',
    boltColor: '#38bdf8',
    musicTrack: 'sprint',
  },
  celestial_naga: {
    id: 'celestial_naga',
    code: '09',
    nameEn: 'Celestial Naga Sky Bridge',
    nameKm: 'ស្ពាននាគលើពពក',
    descEn: 'Floating golden Khmer sky-temples above clouds & cloud pillar bridge.',
    descKm: 'ប្រាសាទមាសអណ្តែតលើពពក និងស្ពាននាគឋានសួគ៌។',
    accent: '#a855f7',
    coinCost: 340,
    milestone: { type: 'wpm', threshold: 60, labelEn: 'Reach 60+ WPM', labelKm: 'ល្បឿន 60+ WPM' },
    enemy1: 'shadow_wisp',
    enemy2: 'mecha_beetle',
    chest: 'gold_relic',
    gateType: 'cloud_pillar',
    boltColor: '#e879f9',
    musicTrack: 'angkor',
  },
  volcano_citadel: {
    id: 'volcano_citadel',
    code: '10',
    nameEn: 'Volcano Obsidian Citadel',
    nameKm: 'បន្ទាយភ្លើងភ្នំភ្លើង',
    descEn: 'Volcanic peaks, glowing lava falls, dark fortress towers & obsidian floor.',
    descKm: 'កំពូលភ្នំភ្លើង ទឹកជ្រោះកម្អែលភ្លើង និងបន្ទាយថ្មខ្មៅមេនាគ។',
    accent: '#ef4444',
    coinCost: 420,
    milestone: { type: 'boss_clear', labelEn: 'Defeat Any World Boss', labelKm: 'កម្ទេចមេនាគវគ្គណាមួយ' },
    enemy1: 'magma_slime',
    enemy2: 'lava_sentinel',
    chest: 'ember_core',
    gateType: 'flame_gate',
    boltColor: '#fb923c',
    musicTrack: 'castle',
  },
};

/**
 * 36x24 Pixel-Art Flag of Cambodia (ទង់ជាតិកម្ពុជា)
 * Royal Blue bands (rows 0..5, 18..23), Crimson Red center (rows 6..17),
 * crisp White 3-tower Angkor Wat emblem with subtle silver stone shading.
 */
export const CAMBODIA_FLAG_PIXELS: readonly string[] = [
  'BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB',
  'BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB',
  'BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB',
  'BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB',
  'BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB',
  'BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB',
  'RRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRR',
  'RRRRRRRRRRRRRRRRRWWWRRRRRRRRRRRRRRRR',
  'RRRRRRRRRRRRRRRRWWWWWWRRRRRRRRRRRRRR',
  'RRRRRRRRRRWWWRRRWWWWWWRRRWWWRRRRRRRR',
  'RRRRRRRRRWWWWWRRWWWWWWWRWWWWWRRRRRRR',
  'RRRRRRRRRWWWWWWRWWWWWWWRWWWWWRRRRRRR',
  'RRRRRRRRWWWWWWWGGWWWWGGWWWWWWWRRRRRR',
  'RRRRRRRWWWWWWWWWWWWWWWWWWWWWWWWRRRRR',
  'RRRRRRRWWGGWWGGWWGGWWGGWWGGWWGWRRRRR',
  'RRRRRRWWWWWWWWWWWWWWWWWWWWWWWWWWRRRR',
  'RRRRRWWWWWWWWWWWWWWWWWWWWWWWWWWWWRRR',
  'RRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRR',
  'BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB',
  'BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB',
  'BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB',
  'BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB',
  'BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB',
  'BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB',
];

export const CAMBODIA_FLAG_PALETTE: Record<string, string> = {
  B: '#032ea1',
  R: '#e00025',
  W: '#ffffff',
  G: '#cbd5e1',
};
