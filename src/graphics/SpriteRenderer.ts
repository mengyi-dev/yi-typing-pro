import {
  CAMBODIA_FLAG_PALETTE,
  CAMBODIA_FLAG_PIXELS,
  ChestThemeId,
  GateThemeId,
  HeavyEnemyId,
  HERO_SKIN_ORDER,
  HeroSkinId,
  LightEnemyId,
  PlaygroundId,
} from '../core/Catalog';

export type HeroPose = 'idle' | 'run' | 'jump' | 'attack';

export type CommonSpriteName =
  | LightEnemyId
  | HeavyEnemyId
  | ChestThemeId
  | 'chest_empty'
  | 'coin_1'
  | 'coin_2'
  | 'coin_3'
  | 'coin_4'
  | 'star_16'
  | 'fireball_p1'
  | 'fireball_p2'
  | 'fireball_b1'
  | 'fireball_b2'
  | 'boss_idle1'
  | 'boss_idle2'
  | 'boss_roar'
  | 'boss_hurt'
  | 'cambodia_flag';

const PAL: Record<string, string | null> = {
  '.': null,
  K: '#141013',
  W: '#ffffff',
  C: '#e2e8f0',
  S: '#f5c293',
  s: '#d2935c',
  H: '#1e1b2e',
  R: '#e00025',
  r: '#991b1b',
  B: '#032ea1',
  b: '#1e3a8a',
  A: '#38bdf8',
  T: '#0d9488',
  t: '#115e59',
  Y: '#fbd000',
  y: '#ca8a04',
  L: '#fef08a',
  G: '#22c55e',
  g: '#15803d',
  O: '#f97316',
  o: '#c2410c',
  P: '#a855f7',
  p: '#6b21a8',
  M: '#ec4899',
  D: '#475569',
  d: '#1e293b',
  N: '#78350f',
  n: '#b45309',
  E: '#10b981',
  e: '#065f46',
  F: '#ef4444',
  Q: '#06b6d4',
  q: '#0e7490',
};

// All 8 verified original 16x16 Hero Skins (Zero Mario IP!)
export const HERO_MATRICES: Record<HeroSkinId, Record<HeroPose, readonly string[]>> = {
  krama: {
    idle: [
      '.....HHHHHH.....',
      '....HHHHHHHH....',
      '....YYYYYYYY....',
      '....HSSSSSSH....',
      '....HSKSSKSH....',
      '....HSSSSSSH....',
      '..RWRWSSSS......',
      '.WRWRWTTTTT.....',
      '..RWRTTTTTTT....',
      '....STTTTTTS....',
      '....SSBBBBSS....',
      '.....BBBBBB.....',
      '.....BB..BB.....',
      '....BBB..BBB....',
      '....WWW..WWW....',
      '...RWWW..WWWR...',
    ],
    run: [
      '......HHHHHH....',
      '.....HHHHHHHH...',
      '.....YYYYYYYY...',
      '.....HSSSSSSH...',
      '.....HSKSSKSH...',
      '.....HSSSSSSH...',
      '.RWRWRSSSS......',
      'WRWRW.TTTTTS....',
      '.RWR..TTTTTS....',
      '.....STTTTT.....',
      '......BBBBBB....',
      '....BBBB..BBB...',
      '...BBB.....BBB..',
      '..RWW.......WWR.',
      '..WW.........WW.',
      '................',
    ],
    jump: [
      '.....HHHHHH.....',
      '....HHHHHHHH....',
      '....YYYYYYYY.SS.',
      '....HSSSSSSH.SS.',
      '....HSKSSKSHTT..',
      '..RWHSSSSSSHTT..',
      '.WRWRWTTTTTTT...',
      '.RWR.STTTTT.....',
      '.....TTTTTT.....',
      '.....BBBBBBWW...',
      '....BBBB.BBWWR..',
      '...BBB..........',
      '..RWW...........',
      '..WW............',
      '................',
      '................',
    ],
    attack: [
      '.....HHHHHH.....',
      '....HHHHHHHH....',
      '....YYYYYYYY....',
      '....HSSSSSSH....',
      '....HSKSSKSH....',
      '....HSSSSSSH....',
      '.RWRWRTTTT...LY.',
      'WRWRWTTTTTSSLYAL',
      '.RWR.TTTTT...LY.',
      '.....BBBBBB.....',
      '....BBBBBBBB....',
      '....BBB..BBB....',
      '...BBB....BBB...',
      '...WWW....WWW...',
      '..RWWW....WWWR..',
      '................',
    ],
  },
  guardian: {
    idle: [
      '.......YY.......',
      '......YLLY......',
      '.....YYYYYY.....',
      '....YYyYYyYY....',
      '....HSSSSSSH....',
      '....HSKSSKSH....',
      '...RRSSSSSSRR...',
      '..RRRYYYYYYRRR..',
      '..RRRYGGGGYRRR..',
      '..RRAYGGGGYARR..',
      '..RR.YYYYYY.RR..',
      '...R.BBBBBB.R...',
      '.....YY..YY.....',
      '....YYY..YYY....',
      '....yyy..yyy....',
      '................',
    ],
    run: [
      '........YY......',
      '.......YLLY.....',
      '......YYYYYY....',
      '.....YYyYYyYY...',
      '.....HSSSSSSH...',
      '.....HSKSSKSH...',
      '.RRRR.SSSSSS....',
      'RRRRR.YYYYYAA...',
      '.RRRR.YGGGGYA...',
      '..RR..YYYYYY....',
      '.....BBBBBBB....',
      '...YYYY...YYY...',
      '..YYY......YYY..',
      '..yy........yy..',
      '................',
      '................',
    ],
    jump: [
      '.......YY.......',
      '......YLLY......',
      '.....YYYYYY.AA..',
      '....YYyYYyYYAA..',
      '....HSSSSSSHY...',
      '...RRHSKSSKSHY..',
      '..RRRYYYYYYYY...',
      '.RRRR.YGGGGY....',
      '..RR..YYYYYY....',
      '.....BBBBBBYY...',
      '....YYYY.YYYY...',
      '...YYY..........',
      '...yy...........',
      '................',
      '................',
      '................',
    ],
    attack: [
      '.......YY.......',
      '......YLLY......',
      '.....YYYYYY.....',
      '....YYyYYyYY....',
      '....HSSSSSSH....',
      '....HSKSSKSH....',
      '..RRRSSSSSS..AA.',
      '.RRRRYYYYYYAAWWA',
      '..RRRYGGGGY..AA.',
      '...RRYYYYYY.....',
      '.....BBBBBB.....',
      '....YYY..YYY....',
      '...YYY....YYY...',
      '...yyy....yyy...',
      '................',
      '................',
    ],
  },
  hanuman: {
    idle: [
      '......YYYY......',
      '.....YWWWWY.....',
      '....WWWWWWWW....',
      '...CWWKWWKWWC...',
      '...CWWSSSSWWC...',
      '....WWSSSSWW....',
      '.....WWWWWW.....',
      '.W..RRRRRRRR....',
      'WW..RRYYYYRR....',
      '.W..WWRRRRWW....',
      '..WW..WWWW......',
      '....WWWWWWWW....',
      '....WWW..WWW....',
      '....CCC..CCC....',
      '...YYYY..YYYY...',
      '................',
    ],
    run: [
      '.......YYYY.....',
      '......YWWWWY....',
      '.....WWWWWWWW...',
      '....CWWKWWKWWC..',
      '....CWWSSSSWWC..',
      '.....WWSSSSWW...',
      'WW....RRRRRRW...',
      '.WW..RRYYYYRWW..',
      '..WW.WRRRRRW....',
      '.....WWWWWWW....',
      '....WWWW..WWW...',
      '...CCC.....CCC..',
      '..YYY.......YYY.',
      '................',
      '................',
      '................',
    ],
    jump: [
      '......YYYY......',
      '.....YWWWWY.....',
      '....WWWWWWWW.WW.',
      '...CWWKWWKWWCWW.',
      '...CWWSSSSWWCR..',
      '....WWSSSSWWRR..',
      '.WW.RRRRRRRRR...',
      '..WWRRYYYYR.....',
      '....WWWWWWWYY...',
      '...WWWW..WWYY...',
      '..CCC...........',
      '..YYY...........',
      '................',
      '................',
      '................',
      '................',
    ],
    attack: [
      '......YYYY......',
      '.....YWWWWY.....',
      '....WWWWWWWW....',
      '...CWWKWWKWWC...',
      '...CWWSSSSWWC...',
      '....WWSSSSWW....',
      'WW..RRRRRR...OY.',
      '.WW.RRYYYYWWOYLO',
      '..W.WRRRRR...OY.',
      '.....WWWWWW.....',
      '....WWW..WWW....',
      '...CCC....CCC...',
      '...YYY....YYY...',
      '................',
      '................',
      '................',
    ],
  },
  cybercat: {
    idle: [
      '...OO......OO...',
      '..OLLO....OLLO..',
      '..OOOOOOOOOOOO..',
      '..OAAAAAAAAAAO..',
      '..OAWAOOOOAWAO..',
      '..OOOWWWWWWWOO..',
      '...OOWWRRWWOO...',
      '....BBBBBBBB....',
      '..O.BRRRRRRB.O..',
      '.OO.OOOOOOOO.OO.',
      '.O..OOWWWWOO..O.',
      '....OOOOOOOO....',
      '....OOO..OOO....',
      '....WWW..WWW....',
      '...BAAA..AAAB...',
      '................',
    ],
    run: [
      '....OO......OO..',
      '...OLLO....OLLO.',
      '...OOOOOOOOOOOO.',
      '...OAAAAAAAAAAO.',
      '...OAWAOOOOAWAO.',
      '...OOOWWWWWWWOO.',
      'OO..BBBBBBBB....',
      '.OO.BRRRRRRBO...',
      '..O.OOOOOOOOO...',
      '....OOWWWWO.....',
      '...OOOO..OOO....',
      '..WWW.....WWW...',
      '.BAAA.....AAAB..',
      '................',
      '................',
      '................',
    ],
    jump: [
      '...OO......OO...',
      '..OLLO....OLLO..',
      '..OOOOOOOOOOOO..',
      '..OAAAAAAAAAAO..',
      '..OAWAOOOOAWAO..',
      '..OOOWWWWWWWOO..',
      '.O..BBBBBBBB.O..',
      'OO..BRRRRRRBOO..',
      '....OOOOOOOO....',
      '...OOOO.OOOBB...',
      '..WWW....BAAA...',
      '.BAAA...........',
      '................',
      '................',
      '................',
      '................',
    ],
    attack: [
      '...OO......OO...',
      '..OLLO....OLLO..',
      '..OOOOOOOOOOOO..',
      '..OAAAAAAAAAAO..',
      '..OAWAOOOOAWAO..',
      '..OOOWWWWWWWOO..',
      '.OO.BBBBBB...AL.',
      '..O.BRRRRROOALWA',
      '....OOWWWW...AL.',
      '....OOOOOOOO....',
      '...OOO....OOO...',
      '...WWW....WWW...',
      '..BAAA....AAAB..',
      '................',
      '................',
      '................',
    ],
  },
  naga: {
    idle: [
      '....YY....YY....',
      '....YGGGGGGY....',
      '...GGGGGGGGGG...',
      '..GGWKGGGGWKGG..',
      '..GGWKGGGGWKGG..',
      '..GGGGGGGGGGGG..',
      '...GGRRRRRRGG...',
      '.G..RRRRRRRR....',
      'GG..GGYYYYGG....',
      '.GG.GGYYYYGG....',
      '..GGGGYYYYGG....',
      '....GGYYYYGG....',
      '....GGG..GGG....',
      '...GGGG..GGGG...',
      '...WWGG..GGWW...',
      '................',
    ],
    run: [
      '.....YY....YY...',
      '.....YGGGGGGY...',
      '....GGGGGGGGGG..',
      '...GGWKGGGGWKGG.',
      '...GGWKGGGGWKGG.',
      '...GGGGGGGGGGGG.',
      'GG..RRRRRRRR....',
      '.GGG.GGYYYYGG...',
      '..GG.GGYYYYGG...',
      '.....GGYYYYG....',
      '...GGGG...GGG...',
      '..WWGG.....GGWW.',
      '................',
      '................',
      '................',
      '................',
    ],
    jump: [
      '....YY....YY....',
      '....YGGGGGGY....',
      '...GGGGGGGGGG...',
      '..GGWKGGGGWKGG..',
      '..GGWKGGGGWKGG..',
      '..GGGGGGGGGGGG..',
      '.GG.RRRRRRRR....',
      '..GGGGYYYYGGG...',
      '....GGYYYYGGWW..',
      '...GGG...GGGWW..',
      '..WWGG..........',
      '................',
      '................',
      '................',
      '................',
      '................',
    ],
    attack: [
      '....YY....YY....',
      '....YGGGGGGY....',
      '...GGGGGGGGGG...',
      '..GGWKGGGGWKGG..',
      '..GGWKGGGGWKGG..',
      '..GGGGGGGGGG.OY.',
      'GG..RRRRRRRRROYL',
      '.GG.GGYYYYGG.OY.',
      '..GGGGYYYYGG....',
      '....GGG..GGG....',
      '...GGGG..GGGG...',
      '...WWGG..GGWW...',
      '................',
      '................',
      '................',
      '................',
    ],
  },
  keybot: {
    idle: [
      '.......AA.......',
      '.......DD.......',
      '...WWWWWWWWWW...',
      '..WCCCCCCCCCCW..',
      '..WCddddddddCW..',
      '..WCdAAddAAdCW..',
      '..WCdAAddAAdCW..',
      '..WCddddddddCW..',
      '...DDDDDDDDDD...',
      '..DDBBBBBBBBDD..',
      '..DDRRRYYRRRDD..',
      '..DDBBBBBBBBDD..',
      '....DDD..DDD....',
      '....DDD..DDD....',
      '...YYYY..YYYY...',
      '...OOOO..OOOO...',
    ],
    run: [
      '........AA......',
      '........DD......',
      '....WWWWWWWWWW..',
      '...WCCCCCCCCCCW.',
      '...WCddddddddCW.',
      '...WCdAAddAAdCW.',
      '...WCdAAddAAdCW.',
      '...WCddddddddCW.',
      '....DDDDDDDDDD..',
      '..DDBBBBBBBBDD..',
      '..DDRRRYYRRRDD..',
      '...DDDD...DDD...',
      '..YYYY.....YYYY.',
      '.OO.........OO..',
      '................',
      '................',
    ],
    jump: [
      '.......AA.......',
      '.......DD.......',
      '...WWWWWWWWWW...',
      '..WCCCCCCCCCCW..',
      '..WCddddddddCW..',
      '..WCdAAddAAdCW..',
      '..WCddddddddCW..',
      '..DDBBBBBBBBDD..',
      '.DD.DRRYYRRD.DD.',
      '....BBBBBBBB....',
      '....DDD..DDD....',
      '...YYYY..YYYY...',
      '...OOOO..OOOO...',
      '....YY....YY....',
      '................',
      '................',
    ],
    attack: [
      '.......AA.......',
      '.......DD.......',
      '...WWWWWWWWWW...',
      '..WCCCCCCCCCCW..',
      '..WCddddddddCW..',
      '..WCdAAddAAdCW..',
      '..WCddddddddCW..',
      '...DDDDDDDD..AA.',
      '..DDBBBBBBBBAAWA',
      '..DDRRRYYRRR.AA.',
      '...DBBBBBBBB....',
      '....DDD..DDD....',
      '...YYYY..YYYY...',
      '...OOOO..OOOO...',
      '................',
      '................',
    ],
  },
  lotus: {
    idle: [
      '.....pppppp.....',
      '....pppppppp....',
      '..MMYYYYYYYY....',
      '.MMMppSSSSpp....',
      '..MMpSKSSKSp....',
      '....ppSSSSpp....',
      '....pMMMMMMp....',
      '...ppppMMpppp...',
      '..SSppYMMYppSS..',
      '..SSpppMMpppSS..',
      '....pppppppp....',
      '....ppp..ppp....',
      '....ppp..ppp....',
      '...YYYY..YYYY...',
      '...pppp..pppp...',
      '................',
    ],
    run: [
      '......pppppp....',
      '.....pppppppp...',
      'MMMMMYYYYYYYY...',
      '.MMM.ppSSSSpp...',
      '..M..pSKSSKSp...',
      '.....ppSSSSpp...',
      '.....pMMMMMMp...',
      '...pppppMMppSS..',
      '...pp.pYMMYp....',
      '.....ppppppp....',
      '...pppp...ppp...',
      '..YYYY.....YYYY.',
      '..ppp.......ppp.',
      '................',
      '................',
      '................',
    ],
    jump: [
      '.....pppppp.....',
      '....pppppppp.SS.',
      '.MMMYYYYYYYY.SS.',
      'MMM.ppSSSSpppp..',
      '....pSKSSKSpp...',
      '....pMMMMMMpp...',
      '...SSppYMMYp....',
      '....ppppppppYY..',
      '...pppp..ppppp..',
      '..YYYY..........',
      '..ppp...........',
      '................',
      '................',
      '................',
      '................',
      '................',
    ],
    attack: [
      '.....pppppp.....',
      '....pppppppp....',
      'MMMMYYYYYYYY....',
      '.MMMppSSSSpp....',
      '....pSKSSKSp....',
      '....pMMMMMMp.MY.',
      '...pppYMMYppMYLM',
      '...ppppMMppp.MY.',
      '....pppppppp....',
      '....ppp..ppp....',
      '...YYYY..YYYY...',
      '...pppp..pppp...',
      '................',
      '................',
      '................',
      '................',
    ],
  },
  scholar: {
    idle: [
      '.....HHHHHH.....',
      '....HHHHHHHH....',
      '...HHSSSSSSHH...',
      '...HHSKSSKSHH...',
      '...HHSSSSSSHH...',
      '.....SSSSSS.....',
      '...RRWWWWWW.....',
      '..RRRWWWWWWW....',
      '..RRRWWRRWWW....',
      '..RRSSWWWWSS....',
      '....SSBBBBSS....',
      '.....BBBBBB.....',
      '.....BB..BB.....',
      '.....SS..SS.....',
      '....YYY..YYY....',
      '...YYYY..YYYY...',
    ],
    run: [
      '......HHHHHH....',
      '.....HHHHHHHH...',
      '....HHSSSSSSHH..',
      '....HHSKSSKSHH..',
      '....HHSSSSSSHH..',
      '......SSSSSS....',
      '..RRR.WWWWWW....',
      '..RRRRWWRRWWSS..',
      '..RRR.WWWWWW....',
      '.....BBBBBBB....',
      '....BBB...BBB...',
      '...SS......SS...',
      '..YYYY....YYYY..',
      '................',
      '................',
      '................',
    ],
    jump: [
      '.....HHHHHH.....',
      '....HHHHHHHH.SS.',
      '...HHSSSSSSHHSS.',
      '...HHSKSSKSHHW..',
      '...HHSSSSSSHWW..',
      '..RRRWWWWWWWW...',
      '..RRRRWWRRWW....',
      '..RRR.WWWWWW....',
      '.....BBBBBBSS...',
      '....BBB..BYYYY..',
      '...SS...........',
      '..YYYY..........',
      '................',
      '................',
      '................',
      '................',
    ],
    attack: [
      '.....HHHHHH.....',
      '....HHHHHHHH....',
      '...HHSSSSSSHH...',
      '...HHSKSSKSHH...',
      '...HHSSSSSSHH...',
      '..RRRWWWWWW..LY.',
      '..RRRRWWRRWWLYAL',
      '..RRRWWWWWW..LY.',
      '.....BBBBBB.....',
      '....BBB..BBB....',
      '....SS....SS....',
      '...YYYY..YYYY...',
      '................',
      '................',
      '................',
      '................',
    ],
  },
};

// Original Enemies, Chests, Projectiles, Coins & 32x32 Ancient Naga Dragon Boss
const COMMON_MATRICES: Record<Exclude<CommonSpriteName, 'cambodia_flag'>, readonly string[]> = {
  // 8 Light (1-word) Enemies
  shadow_wisp: [
    '......pppp......',
    '....ppPPPPpp....',
    '...pPPPPPPPPp...',
    '..pPPPPPpPPPPp..',
    '..pPPWWPPWWPPp..',
    '..pPPWKPPWKPPp..',
    '..pPPPPPPPPPPp..',
    '..pPPPRRRRPPPp..',
    '...pPPPPPPPPp...',
    '...pPppPPppPp...',
    '..pPp..pp..pPp..',
    '..pp........pp..',
    '................',
    '................',
    '................',
    '................',
  ],
  river_frog: [
    '....GG....GG....',
    '...GWWG..GWWG...',
    '...GWKG..GWKG...',
    '..GGGGGGGGGGGG..',
    '.GGGGGGGGGGGGGG.',
    '.GGGggggggggGGG.',
    '.GGgLLLLLLLLgGG.',
    '..GGLLLLLLLLGG..',
    '..gGGGGGGGGGGg..',
    '...gGGLLLLGGg...',
    '..gGG......GGg..',
    '.GGG........GGG.',
    '................',
    '................',
    '................',
    '................',
  ],
  straw_imp: [
    '......YYYY......',
    '....YYYYYYYY....',
    '...yYYYYYYYYy...',
    '..NNNNNNNNNNNN..',
    '....NSSSSSSN....',
    '....NSKSSKSN....',
    '....NSKKKKSN....',
    '....nNNNNNNn....',
    '..YYnRRRRRRnYY..',
    '..YY.RRRRRR.YY..',
    '.....NNNNNN.....',
    '....NNN..NNN....',
    '...yyy....yyy...',
    '................',
    '................',
    '................',
  ],
  vine_slime: [
    '......GGGG......',
    '....gGGGGGGg....',
    '...GGLGGGGGGG...',
    '..GGLLGGGGGGGG..',
    '..GGGGGGGGGGGG..',
    '.GGGGWWGGWWGGGG.',
    '.GGGGWKGGWKGGGG.',
    '.GGGGGGGGGGGGGG.',
    '.GggggGGGGggggG.',
    '.gGGgYYYYYYgGGg.',
    '..gGGGGGGGGGGg..',
    '...gggggggggg...',
    '................',
    '................',
    '................',
    '................',
  ],
  spark_jelly: [
    '.....AAAAAA.....',
    '...AAQQQQQQAA...',
    '..AQQWWWWWWQQA..',
    '..AQWAAAAAAWQA..',
    '..AQQWKAAKWQQA..',
    '..AQQAAAAAAQQA..',
    '..AAQQQQQQQQAA..',
    '...A..A..A..A...',
    '..A..A..A..A..A.',
    '...A..A..A..A...',
    '..L..A..L..A..L.',
    '................',
    '................',
    '................',
    '................',
    '................',
  ],
  salt_sprite: [
    '.......WW.......',
    '......WCCW......',
    '.....WCCCCW.....',
    '....WCCWWCCW....',
    '...WCCWWWWCCW...',
    '..WCCWKCCKWCCW..',
    '..WCCCCCCCCCCW..',
    '...WCCAAAACCW...',
    '....WCCCCCCW....',
    '.....WCCCCW.....',
    '....CC....CC....',
    '...CC......CC...',
    '................',
    '................',
    '................',
    '................',
  ],
  glitch_drone: [
    '.......MM.......',
    '......MMMM......',
    '..ddddDDDDdddd..',
    '.dDDDDDDDDDDDDd.',
    '.dDDAAdDDdAADDd.',
    '.dDDAAdDDdAADDd.',
    '.dDDDDMMMMDDDDd.',
    '..ddddDDDDdddd..',
    '....AA....AA....',
    '...AA......AA...',
    '....M......M....',
    '................',
    '................',
    '................',
    '................',
    '................',
  ],
  magma_slime: [
    '......OOOO......',
    '....OOYYYYOO....',
    '...OOYLLLLYYO...',
    '..OOOOYYYYOOOO..',
    '..OORROOOORROO..',
    '.OOORWKOOOWKROO.',
    '.OOORROOOORROOO.',
    '.ORRRRRRRRRRRRO.',
    '.rRRRRYYYYRRRRr.',
    '..rRRRRRRRRRRr..',
    '...rrrrrrrrrr...',
    '................',
    '................',
    '................',
    '................',
    '................',
  ],
  // 3 Heavy (2-word) Armored Guardians
  stone_scarab: [
    '.....YY..YY.....',
    '....yYYYYYYy....',
    '...DDYYYYYYDD...',
    '..DDDDDDDDDDDD..',
    '.DDdYYYYYYYYdDD.',
    '.DDdYKKYYKKYdDD.',
    '.DDdYYYYYYYYdDD.',
    '.DDDDdYYYYdDDDD.',
    '..DDDDDDDDDDDD..',
    '..dDDdYYYYdDDd..',
    '..KK..KKKK..KK..',
    '.KK...KKKK...KK.',
    '................',
    '................',
    '................',
    '................',
  ],
  mecha_beetle: [
    '....AA....AA....',
    '...dAAddddAAd...',
    '..dDDDDDDDDDDd..',
    '.dDDMMDDDDMMDDd.',
    '.dDDAAdDDdAADDd.',
    '.dDDDDDDDDDDDDd.',
    '.dDDMMMMMMMMDDd.',
    '..dDDDDDDDDDDd..',
    '..dDDdAAAAdDDd..',
    '..dd..dddd..dd..',
    '.AA...AAAA...AA.',
    '................',
    '................',
    '................',
    '................',
    '................',
  ],
  lava_sentinel: [
    '..YY........YY..',
    '..YYY......YYY..',
    '...ddYYYYYYdd...',
    '..dddddddddddd..',
    '.dddOYYYYYYOddd.',
    '.dddOYKddKYOddd.',
    '.dddOYYYYYYOddd.',
    '.ddddRRRRRRdddd.',
    '..dddRYYYYRddd..',
    '..dddRRRRRRddd..',
    '..ddd..dd..ddd..',
    '.OOO...OO...OOO.',
    '................',
    '................',
    '................',
    '................',
  ],
  // 4 Original Bonus Relic Chests + Empty
  gold_relic: [
    '..yyyyyyyyyyyy..',
    '.yYYYYYYYYYYYYy.',
    '.yYLLYYYYYYLLYy.',
    '.yYyyyyyyyyyyYy.',
    '.yYyyYYYYYYyyYy.',
    '.yYyyYAAAAYyyYy.',
    '.yYyyYAWWAYyyYy.',
    '.yYyyYAAAAYyyYy.',
    '.yYyyYYYYYYyyYy.',
    '.yYyyyyyyyyyyYy.',
    '.yYLLYYYYYYLLYy.',
    '.yYYYYYYYYYYYYy.',
    '..yyyyyyyyyyyy..',
    '....yy....yy....',
    '................',
    '................',
  ],
  lantern_box: [
    '......YYYY......',
    '.....yYYYYy.....',
    '...rrRRRRRRrr...',
    '..rRRYYYYYYRRr..',
    '..rRRYLLLLYRRr..',
    '..rRRYLWWLYRRr..',
    '..rRRYLWWLYRRr..',
    '..rRRYLLLLYRRr..',
    '..rRRYYYYYYRRr..',
    '...rrRRRRRRrr...',
    '.....yYYYYy.....',
    '......YYYY......',
    '.......YY.......',
    '.......RR.......',
    '.......YY.......',
    '................',
  ],
  holo_cube: [
    '..AAAAAAAAAAAA..',
    '.AddddddddddddA.',
    '.AdAAddddddAAdA.',
    '.AdAdMMMMMMdAdA.',
    '.AdAdMddddMdAdA.',
    '.AdAdMdWWdMdAdA.',
    '.AdAdMdWWdMdAdA.',
    '.AdAdMddddMdAdA.',
    '.AdAdMMMMMMdAdA.',
    '.AdAAddddddAAdA.',
    '.AddddddddddddA.',
    '..AAAAAAAAAAAA..',
    '................',
    '................',
    '................',
    '................',
  ],
  ember_core: [
    '..dddddddddddd..',
    '.dDDrrrrrrrrDDd.',
    '.dDrOOOOOOOOrDd.',
    '.dDrOYYYYYYOrDd.',
    '.dDrOYLLLLYOrDd.',
    '.dDrOYLWWLYOrDd.',
    '.dDrOYLWWLYOrDd.',
    '.dDrOYLLLLYOrDd.',
    '.dDrOYYYYYYOrDd.',
    '.dDrOOOOOOOOrDd.',
    '.dDDrrrrrrrrDDd.',
    '..dddddddddddd..',
    '................',
    '................',
    '................',
    '................',
  ],
  chest_empty: [
    '..dddddddddddd..',
    '.dDDDDDDDDDDDDd.',
    '.dDddddddddddDd.',
    '.dDdDDDDDDDDdDd.',
    '.dDdDddddddDdDd.',
    '.dDdDdDDDDdDdDd.',
    '.dDdDdDDDDdDdDd.',
    '.dDdDddddddDdDd.',
    '.dDdDDDDDDDDdDd.',
    '.dDddddddddddDd.',
    '.dDDDDDDDDDDDDd.',
    '..dddddddddddd..',
    '................',
    '................',
    '................',
    '................',
  ],
  // Spinning Gold Coins
  coin_1: [
    '.....yyyyyy.....',
    '...yyYYYYYYyy...',
    '..yYYLLLLLLYYy..',
    '..yYLyyYYyyLYy..',
    '.yYYLyYYYYyLYYy.',
    '.yYYLyYLLYyLYYy.',
    '.yYYLyYLLYyLYYy.',
    '.yYYLyYLLYyLYYy.',
    '.yYYLyYLLYyLYYy.',
    '.yYYLyYYYYyLYYy.',
    '..yYLyyYYyyLYy..',
    '..yYYYYYYYYYYy..',
    '...yyYYYYYYyy...',
    '.....yyyyyy.....',
    '................',
    '................',
  ],
  coin_2: [
    '......yyyy......',
    '.....yYYYYy.....',
    '....yYLLYYYy....',
    '....yYLyYYYy....',
    '...yYYLyYYYYy...',
    '...yYYLyLYYYy...',
    '...yYYLyLYYYy...',
    '...yYYLyLYYYy...',
    '...yYYLyLYYYy...',
    '...yYYLyYYYYy...',
    '....yYLyYYYy....',
    '....yYYYYYYy....',
    '.....yYYYYy.....',
    '......yyyy......',
    '................',
    '................',
  ],
  coin_3: [
    '.......yy.......',
    '......yYYy......',
    '......yLYy......',
    '......yLYy......',
    '......yLYy......',
    '......yLYy......',
    '......yLYy......',
    '......yLYy......',
    '......yLYy......',
    '......yLYy......',
    '......yLYy......',
    '......yYYy......',
    '......yYYy......',
    '.......yy.......',
    '................',
    '................',
  ],
  coin_4: [
    '......yyyy......',
    '.....yYYYYy.....',
    '....yYYLLYYy....',
    '....yYYyYLYy....',
    '...yYYYYyLYYy...',
    '...yYYYLyLYYy...',
    '...yYYYLyLYYy...',
    '...yYYYLyLYYy...',
    '...yYYYLyLYYy...',
    '...yYYYYyLYYy...',
    '....yYYyYLYy....',
    '....yYYYYYYy....',
    '.....yYYYYy.....',
    '......yyyy......',
    '................',
    '................',
  ],
  star_16: [
    '.......YY.......',
    '.......YY.......',
    '......YLLY......',
    '......YWWY......',
    '.YYYYYYWWYYYYYY.',
    '..YYYYWWWWYYYY..',
    '...YYWWWWWWYY...',
    '....YYWWWWYY....',
    '....YYWWWWYY....',
    '...YYWWYYWWYY...',
    '..YYWWY..YWWYY..',
    '..YYY......YYY..',
    '.YY..........YY.',
    '................',
    '................',
    '................',
  ],
  fireball_p1: [
    '......OOOO......',
    '....OOYYYYOO....',
    '...OOYLLLLYYO...',
    '..OOYLLWWLLYYO..',
    '..OYLLWWWWLLYO..',
    '..OYLWWWWWWLYO..',
    '..OYLWWWWWWLYO..',
    '..OYLLWWWWLLYO..',
    '..OOYLLWWLLYYO..',
    '...OOYLLLLYYO...',
    '....OOYYYYOO....',
    '......OOOO......',
    '................',
    '................',
    '................',
    '................',
  ],
  fireball_p2: [
    '.....AAOOAA.....',
    '...AAOOYYOOAA...',
    '..AAOYLLLLYOAA..',
    '..AOYLLWWLLYOA..',
    '.AAYLWWWWWWLYAA.',
    '.AAYLWWWWWWLYAA.',
    '..AOYLLWWLLYOA..',
    '..AAOYLLLLYOAA..',
    '...AAOOYYOOAA...',
    '.....AAOOAA.....',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
  ],
  fireball_b1: [
    '......RRRR......',
    '....RROOOORR....',
    '...ROOYYYYOOR...',
    '..ROOYLLLLYOOR..',
    '..ROYLLWWLLYOR..',
    '..ROYLWWWWLYOR..',
    '..ROYLWWWWLYOR..',
    '..ROYLLWWLLYOR..',
    '..ROOYLLLLYOOR..',
    '...ROOYYYYOOR...',
    '....RROOOORR....',
    '......RRRR......',
    '................',
    '................',
    '................',
    '................',
  ],
  fireball_b2: [
    '.....PPRRPP.....',
    '...PPRROORRPP...',
    '..PPROYYYYORPP..',
    '..PROYLLLLYORP..',
    '.PPROYLWWLYORPP.',
    '.PPROYLWWLYORPP.',
    '..PROYLLLLYORP..',
    '..PPROYYYYORPP..',
    '...PPRROORRPP...',
    '.....PPRRPP.....',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
  ],
  // Original 32x32 Ancient Obsidian Naga Guardian Boss (Zero Bowser!)
  boss_idle1: [
    '............YYYY..YYYY..........',
    '...........YLLYY..YYLLY.........',
    '..........YYddddYYddddYY........',
    '........YYddddddddddddddYY......',
    '.......YdddRRRRRRRRRRRRdddY.....',
    '......YddRRddddddddddddRRddY....',
    '.....YddRddYYYYddddYYYYddRddY...',
    '.....YddRddYKKYddddYKKYddRddY...',
    '....YdddRddYYYYddddYYYYddRdddY..',
    '....YdddRRdddddddddddddRRRdddY..',
    '....YddddRRRRRYYYYYYRRRRRddddY..',
    '.....YdddRWWWWWYYYYWWWWWddddY...',
    '.....YYddddRRRRRRRRRRRRddddYY...',
    '......YYddddddddddddddddddYY....',
    '.....YYYYddRRRRRRRRRRRRddYYYY...',
    '....YLLYYddRYYYYYYYYYYRddYYLLY..',
    '...YddYYYddRYLLLLLLLLYRddYYYddY.',
    '..YddddYYddRYLLLLLLLLYRddYYddddY',
    '..YdddRYYddRYYYYYYYYYYRddYYRdddY',
    '...YddRYYddRRRRRRRRRRRRddYYRddY.',
    '....YYRYYddddddddddddddddYYRYY..',
    '.....YYYYdddRRYYYYYYRRdddYYYY...',
    '......YYYdddRYYYYYYYYRdddYYY....',
    '.......YYddddRRRRRRRRddddYY.....',
    '.......YddddddYYYYYYddddddY.....',
    '......YdddddddYYYYYYdddddddY....',
    '.....Yddddddd..dddd..dddddddY...',
    '.....Ydddddd...dddd...ddddddY...',
    '....OOYYYYYY..........YYYYYYOO..',
    '...OOOYYYYOO..........OOYYYYOOO.',
    '................................',
    '................................',
  ],
  boss_idle2: [
    '................................',
    '............YYYY..YYYY..........',
    '...........YLLYY..YYLLY.........',
    '..........YYddddYYddddYY........',
    '........YYddddddddddddddYY......',
    '.......YdddRRRRRRRRRRRRdddY.....',
    '......YddRRddddddddddddRRddY....',
    '.....YddRddYYYYddddYYYYddRddY...',
    '.....YddRddYKKYddddYKKYddRddY...',
    '....YdddRddYYYYddddYYYYddRdddY..',
    '....YdddRRdddddddddddddRRRdddY..',
    '....YddddRRRRRYYYYYYRRRRRddddY..',
    '.....YdddRWWWWWYYYYWWWWWddddY...',
    '.....YYddddRRRRRRRRRRRRddddYY...',
    '......YYddddddddddddddddddYY....',
    '.....YYYYddRRRRRRRRRRRRddYYYY...',
    '....YLLYYddRYYYYYYYYYYRddYYLLY..',
    '...YddYYYddRYLLLLLLLLYRddYYYddY.',
    '..YddddYYddRYLLLLLLLLYRddYYddddY',
    '..YdddRYYddRYYYYYYYYYYRddYYRdddY',
    '...YddRYYddRRRRRRRRRRRRddYYRddY.',
    '....YYRYYddddddddddddddddYYRYY..',
    '.....YYYYdddRRYYYYYYRRdddYYYY...',
    '......YYYdddRYYYYYYYYRdddYYY....',
    '.......YYddddRRRRRRRRddddYY.....',
    '.......YddddddYYYYYYddddddY.....',
    '......YdddddddYYYYYYdddddddY....',
    '.....Yddddddd..dddd..dddddddY...',
    '....OOYYYYYY...dddd...YYYYYYOO..',
    '...OOOYYYYOO..........OOYYYYOOO.',
    '................................',
    '................................',
  ],
  boss_roar: [
    '...........YYYY....YYYY.........',
    '..........YLLYY....YYLLY........',
    '.........YYddddYYYYddddYY.......',
    '.......YYddddddddddddddddYY.....',
    '......YdddRRRRRRRRRRRRRRdddY....',
    '.....YddRRddddddddddddddRRddY...',
    '....YddRddOOOOddddddOOOOddRddY..',
    '....YddRddOWWOddddddOWWOddRddY..',
    '...YdddRddOOOOddddddOOOOddRdddY.',
    '...YdddRRddddddddddddddddRRdddY.',
    '...YddddRRRRROOOOOOOORRRRRddddY.',
    '....YdddRWWWWYYYYYYYYWWWWddddY..',
    '....YdddRWWOOLLLLLLLLOOOWddddY..',
    '....YdddRWWOOLLWWWWLLOOOWddddY..',
    '....YdddRWWWWYYYYYYYYWWWWddddY..',
    '.....YYddRRRRROOOOOORRRRRddYY...',
    '....YYYYddRRRRRRRRRRRRRRddYYYY..',
    '...YLLYYddRYYYYYYYYYYYYRddYYLLY.',
    '..YddYYYddRYLLLLLLLLLLYRddYYYddY',
    '..YdddYYddRYYYYYYYYYYYYRddYYdddY',
    '...YddYYddRRRRRRRRRRRRRRddYYddY.',
    '....YYYYddddddddddddddddddYYYY..',
    '.....YYYdddRRRYYYYYYRRRdddYYY...',
    '......YYddddRRRRRRRRRRddddYY....',
    '......YddddddYYYYYYYYddddddY....',
    '.....Yddddddd..dddd..dddddddY...',
    '.....Ydddddd...dddd...ddddddY...',
    '....OOYYYYYY..........YYYYYYOO..',
    '...OOOYYYYOO..........OOYYYYOOO.',
    '................................',
    '................................',
    '................................',
  ],
  boss_hurt: [
    '............WWWW..WWWW..........',
    '...........WLLWW..WWLLW.........',
    '..........WWrrrrWWrrrrWW........',
    '........WWrrrrrrrrrrrrrrWW......',
    '.......WrrrWWWWWWWWWWWWrrrW.....',
    '......WrrWWrrrrrrrrrrrrWWrrW....',
    '.....WrrWrrWWWWrrrrWWWWrrWrrW...',
    '.....WrrWrrWKKWrrrrWKKWrrWrrW...',
    '....WrrrWrrWWWWrrrrWWWWrrWrrrW..',
    '....WrrrWWrrrrrrrrrrrrrWWWrrrW..',
    '....WrrrrWWWWWYYYYYYWWWWWrrrrW..',
    '.....WrrrWWWWWWYYYYWWWWWWrrrrW..',
    '.....WWrrrrWWWWWWWWWWWWrrrrWW...',
    '......WWrrrrrrrrrrrrrrrrrrWW....',
    '.....WWWWrrWWWWWWWWWWWWrrWWWW...',
    '....WLLWWrrWYYYYYYYYYYWrrWWLLW..',
    '...WrrWWWrrWYLLLLLLLLYWrrWWWrrW.',
    '..WrrrrWWrrWYLLLLLLLLYWrrWWrrrrW',
    '..WrrrWWWrrWYYYYYYYYYYWrrWWWrrrW',
    '...WrrWWWrrWWWWWWWWWWWWrrWWWrrW.',
    '....WWWWWrrrrrrrrrrrrrrrrWWWWW..',
    '.....WWWWrrrWWYYYYYYWWrrrWWWW...',
    '......WWWrrrWYYYYYYYYWrrrWWW....',
    '.......WWrrrrWWWWWWWWrrrrWW.....',
    '.......WrrrrrrYYYYYYrrrrrrW.....',
    '......WrrrrrrrYYYYYYrrrrrrrW....',
    '.....Wrrrrrrr..rrrr..rrrrrrrW...',
    '.....Wrrrrrr...rrrr...rrrrrrW...',
    '....OOYYYYYY..........YYYYYYOO..',
    '...OOOYYYYOO..........OOYYYYOOO.',
    '................................',
    '................................',
  ],
};

function countContentBottomRow(rows: readonly string[]): number {
  for (let r = rows.length - 1; r >= 0; r--) {
    for (let c = 0; c < rows[r].length; c++) {
      if (rows[r][c] !== '.') return r + 1;
    }
  }
  return rows.length;
}

function buildMatrixCanvas(
  rows: readonly string[],
  palette: Record<string, string | null>,
  label: string
): HTMLCanvasElement {
  const h = rows.length;
  const w = rows[0]?.length ?? 0;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  for (let y = 0; y < h; y++) {
    const row = rows[y];
    if (row.length !== w) {
      throw new Error(`Sprite "${label}" row ${y} length=${row.length}, expected ${w}`);
    }
    for (let x = 0; x < w; x++) {
      const col = palette[row[x]];
      if (col === undefined) {
        throw new Error(`Sprite "${label}" unknown palette key '${row[x]}' at (${x},${y})`);
      }
      if (col) {
        ctx.fillStyle = col;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }
  return canvas;
}

function drawPixelCloud(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  s: number,
  color = '#ffffff',
  shade = '#dbeafe'
): void {
  ctx.fillStyle = shade;
  ctx.fillRect(Math.round(x), Math.round(y + 8 * s), 32 * s, 6 * s);
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x + 4 * s), Math.round(y + 2 * s), 24 * s, 10 * s);
  ctx.fillRect(Math.round(x + 8 * s), Math.round(y - 3 * s), 14 * s, 8 * s);
  ctx.fillRect(Math.round(x), Math.round(y + 5 * s), 32 * s, 6 * s);
}

function drawSugarPalm(
  ctx: CanvasRenderingContext2D,
  x: number,
  groundY: number,
  h: number,
  trunkCol = '#5c3a21',
  leafCol = '#15803d',
  leafHi = '#22c55e'
): void {
  for (let i = 0; i < h; i += 6) {
    const curve = Math.round(Math.sin((i / h) * 1.4) * 5);
    ctx.fillStyle = trunkCol;
    ctx.fillRect(Math.round(x + curve), Math.round(groundY - i - 6), 8, 6);
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.fillRect(Math.round(x + curve + 5), Math.round(groundY - i - 6), 3, 6);
  }
  const topX = Math.round(x + Math.sin(1.4) * 5 + 4);
  const topY = Math.round(groundY - h);
  const fronds: readonly [number, number, number, number][] = [
    [-26, -6, 26, 6],
    [0, -6, 26, 6],
    [-22, -16, 22, 6],
    [2, -16, 22, 6],
    [-16, -24, 16, 6],
    [2, -24, 16, 6],
    [-8, -28, 16, 6],
  ];
  for (const [dx, dy, w, fh] of fronds) {
    ctx.fillStyle = leafCol;
    ctx.fillRect(topX + dx, topY + dy, w, fh);
    ctx.fillStyle = leafHi;
    ctx.fillRect(topX + dx + 2, topY + dy, w - 4, 2);
  }
}

export class SpriteRenderer {
  private readonly heroCache = new Map<string, HTMLCanvasElement>();
  private readonly heroBottomRow = new Map<string, number>();
  private readonly spriteCache = new Map<CommonSpriteName, HTMLCanvasElement>();
  private readonly spriteBottomRow = new Map<CommonSpriteName, number>();

  // High-performance offscreen caches for static Playground backdrops & ground strips
  private readonly backdropCache = new Map<string, HTMLCanvasElement>();
  private readonly groundStripCache = new Map<string, HTMLCanvasElement>();
  private readonly maxBackdropEntries = 14;

  constructor() {
    this.buildAllSpriteCaches();
  }

  private buildAllSpriteCaches(): void {
    // 1. All 8 Hero Skins x 4 Poses
    for (const skinId of HERO_SKIN_ORDER) {
      const poses = HERO_MATRICES[skinId];
      for (const pose of ['idle', 'run', 'jump', 'attack'] as const) {
        const key = `${skinId}_${pose}`;
        const rows = poses[pose];
        this.heroCache.set(key, buildMatrixCanvas(rows, PAL, key));
        this.heroBottomRow.set(key, countContentBottomRow(rows));
      }
    }

    // 2. All Common Sprites (Enemies, Chests, Coins, Projectiles, Boss)
    for (const [name, rows] of Object.entries(COMMON_MATRICES) as [
      Exclude<CommonSpriteName, 'cambodia_flag'>,
      readonly string[],
    ][]) {
      this.spriteCache.set(name, buildMatrixCanvas(rows, PAL, name));
      this.spriteBottomRow.set(name, countContentBottomRow(rows));
    }

    // 3. 36x24 Pixel-Art Cambodia Flag
    this.spriteCache.set(
      'cambodia_flag',
      buildMatrixCanvas(CAMBODIA_FLAG_PIXELS, CAMBODIA_FLAG_PALETTE, 'cambodia_flag')
    );
    this.spriteBottomRow.set('cambodia_flag', 24);
  }

  public getHeroBottomRow(skinId: HeroSkinId, pose: HeroPose): number {
    return this.heroBottomRow.get(`${skinId}_${pose}`) ?? 15;
  }

  public getSpriteBottomRow(name: CommonSpriteName): number {
    return this.spriteBottomRow.get(name) ?? 14;
  }

  public drawHeroSkin(
    ctx: CanvasRenderingContext2D,
    skinId: HeroSkinId,
    pose: HeroPose,
    x: number,
    y: number,
    scale: number,
    options?: { flipX?: boolean; hurtFlash?: boolean; victoryBounce?: number }
  ): void {
    const img = this.heroCache.get(`${skinId}_${pose}`);
    if (!img) return;
    const w = Math.round(img.width * scale);
    const h = Math.round(img.height * scale);
    const dx = Math.round(x);
    const dy = Math.round(y + (options?.victoryBounce ?? 0));

    ctx.save();
    ctx.imageSmoothingEnabled = false;
    if (options?.flipX) {
      ctx.translate(dx + w, dy);
      ctx.scale(-1, 1);
      ctx.drawImage(img, 0, 0, w, h);
    } else {
      ctx.drawImage(img, dx, dy, w, h);
    }
    if (options?.hurtFlash) {
      ctx.globalCompositeOperation = 'source-atop';
      ctx.fillStyle = 'rgba(255, 70, 90, 0.45)';
      ctx.fillRect(dx, dy, w, h);
    }
    ctx.restore();
  }

  /** Renders a crisp hero skin preview directly onto a tiny UI canvas or Data URL (for Shop & Certificate). */
  public getHeroSkinDataUrl(skinId: HeroSkinId, pose: HeroPose = 'idle', scale = 5): string {
    const img = this.heroCache.get(`${skinId}_${pose}`);
    if (!img) return '';
    const c = document.createElement('canvas');
    c.width = img.width * scale;
    c.height = img.height * scale;
    const ctx = c.getContext('2d');
    if (ctx) {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(img, 0, 0, c.width, c.height);
    }
    return c.toDataURL('image/png');
  }

  public drawSprite(
    ctx: CanvasRenderingContext2D,
    name: CommonSpriteName,
    x: number,
    y: number,
    scale: number,
    flipX = false,
    squishY = 1
  ): void {
    const img = this.spriteCache.get(name);
    if (!img) return;
    const w = Math.round(img.width * scale);
    const h = Math.round(img.height * scale * squishY);
    const dx = Math.round(x);
    const dy = Math.round(y + img.height * scale * (1 - squishY));

    ctx.save();
    ctx.imageSmoothingEnabled = false;
    if (flipX) {
      ctx.translate(dx + w, dy);
      ctx.scale(-1, 1);
      ctx.drawImage(img, 0, 0, w, h);
    } else {
      ctx.drawImage(img, dx, dy, w, h);
    }
    ctx.restore();
  }

  public drawCambodiaFlag(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    pixelScale: number
  ): void {
    this.drawSprite(ctx, 'cambodia_flag', x, y, pixelScale);
  }

  /** Draws one of our 10 completely original Hurdle Gates (zero Mario pipes!). */
  public drawHurdleGate(
    ctx: CanvasRenderingContext2D,
    type: GateThemeId,
    x: number,
    groundY: number,
    width = 58,
    height = 84
  ): void {
    const gx = Math.round(x);
    const top = Math.round(groundY - height);
    const w = Math.round(width);
    const h = Math.round(height);

    ctx.save();
    if (type === 'naga_pillar') {
      ctx.fillStyle = '#78350f';
      ctx.fillRect(gx + 5, top + 12, w - 10, h - 12);
      ctx.fillStyle = '#b45309';
      ctx.fillRect(gx + 9, top + 12, w - 22, h - 12);
      ctx.fillStyle = '#fbd000';
      ctx.fillRect(gx, top + 4, w, 12);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(gx + 8, top - 6, w - 16, 10);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(gx + 15, top + 30, w - 30, 18);
      ctx.fillStyle = '#fbd000';
      ctx.fillRect(gx + 19, top + 34, w - 38, 10);
    } else if (type === 'bamboo_arch') {
      ctx.fillStyle = '#15803d';
      ctx.fillRect(gx + 6, top, 12, h);
      ctx.fillRect(gx + w - 18, top, 12, h);
      ctx.fillStyle = '#4ade80';
      ctx.fillRect(gx + 8, top, 4, h);
      ctx.fillRect(gx + w - 16, top, 4, h);
      ctx.fillStyle = '#991b1b';
      ctx.fillRect(gx - 4, top + 4, w + 8, 13);
      ctx.fillStyle = '#fbd000';
      ctx.fillRect(gx + w / 2 - 9, top + 20, 18, 20);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(gx + w / 2 - 6, top + 23, 12, 14);
    } else if (type === 'wood_hurdle') {
      ctx.fillStyle = '#78350f';
      ctx.fillRect(gx + 6, top + 14, 10, h - 14);
      ctx.fillRect(gx + w - 16, top + 14, 10, h - 14);
      ctx.fillStyle = '#d97706';
      ctx.fillRect(gx - 2, top + 16, w + 4, 13);
      ctx.fillRect(gx - 2, top + 42, w + 4, 13);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(gx, top + 18, w, 4);
      ctx.fillStyle = '#22c55e';
      ctx.fillRect(gx + 4, top + 6, 16, 10);
      ctx.fillRect(gx + w - 22, top + 8, 16, 8);
    } else if (type === 'root_gate') {
      ctx.fillStyle = '#475569';
      ctx.fillRect(gx + 4, top + 6, w - 8, h - 6);
      ctx.fillStyle = '#64748b';
      ctx.fillRect(gx, top, w, 14);
      ctx.fillStyle = '#78350f';
      ctx.fillRect(gx + 2, top + 12, 11, h - 12);
      ctx.fillRect(gx + 13, top + 28, w - 26, 9);
      ctx.fillRect(gx + w - 15, top + 36, 13, h - 36);
      ctx.fillStyle = '#22c55e';
      ctx.fillRect(gx + 6, top - 4, 22, 8);
      ctx.fillRect(gx + w - 24, top + 18, 18, 8);
    } else if (type === 'tiki_post') {
      ctx.fillStyle = '#7c2d12';
      ctx.fillRect(gx + 6, top, w - 12, h);
      ctx.fillStyle = '#c2410c';
      ctx.fillRect(gx + 10, top + 4, w - 24, h - 4);
      ctx.fillStyle = '#22d3ee';
      ctx.fillRect(gx + 14, top + 18, 9, 9);
      ctx.fillRect(gx + w - 23, top + 18, 9, 9);
      ctx.fillStyle = '#fbd000';
      ctx.fillRect(gx + 12, top + 40, w - 24, 8);
      ctx.fillStyle = '#06b6d4';
      ctx.fillRect(gx + 4, top + 58, w - 8, 6);
    } else if (type === 'salt_post') {
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(gx + w / 2 - 10, top + 16, 20, h - 16);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(gx + w / 2 - 6, top + 16, 8, h - 16);
      ctx.fillStyle = '#fb7185';
      ctx.fillRect(gx + 4, top + 14, w - 8, 8);
      ctx.fillRect(gx + w / 2 - 4, top - 8, 8, 52);
      ctx.fillStyle = '#fbd000';
      ctx.fillRect(gx + w / 2 - 6, top + 12, 12, 12);
    } else if (type === 'laser_gate') {
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(gx + 4, top + h - 18, w - 8, 18);
      ctx.fillRect(gx + 4, top, w - 8, 14);
      ctx.fillStyle = '#ec4899';
      ctx.fillRect(gx + 13, top + 14, 8, h - 32);
      ctx.fillRect(gx + w - 21, top + 14, 8, h - 32);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(gx + w / 2 - 4, top + 14, 8, h - 32);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(gx + w / 2 - 1, top + 14, 2, h - 32);
    } else if (type === 'river_gate') {
      ctx.fillStyle = '#334155';
      ctx.fillRect(gx + 4, top + 8, w - 8, h - 8);
      ctx.fillStyle = '#0ea5e9';
      ctx.fillRect(gx + 16, top + 16, w - 32, h - 16);
      ctx.fillStyle = '#bae6fd';
      ctx.fillRect(gx + w / 2 - 3, top + 16, 6, h - 16);
      ctx.fillStyle = '#10b981';
      ctx.fillRect(gx, top, w, 12);
    } else if (type === 'cloud_pillar') {
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(gx + 8, top + 12, w - 16, h - 12);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(gx + 12, top + 12, 10, h - 12);
      ctx.fillStyle = '#fbd000';
      ctx.fillRect(gx + 2, top + 4, w - 4, 12);
      ctx.fillRect(gx + 4, top + h - 12, w - 8, 12);
      ctx.fillStyle = '#a855f7';
      ctx.fillRect(gx + w / 2 - 8, top + 32, 16, 16);
    } else {
      // flame_gate
      ctx.fillStyle = '#1c1917';
      ctx.fillRect(gx + 4, top + 8, w - 8, h - 8);
      ctx.fillStyle = '#44403c';
      ctx.fillRect(gx, top, w, 12);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(gx + 14, top + 16, w - 28, h - 22);
      ctx.fillStyle = '#fb923c';
      ctx.fillRect(gx + 18, top + 20, w - 36, h - 28);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(gx + w / 2 - 4, top + 28, 8, h - 38);
    }
    ctx.restore();
  }

  /**
   * High-performance cached Playground Background renderer!
   * Static sky + landmarks are cached once per (playgroundId, width, groundY) onto an offscreen canvas;
   * per-frame cost is 1 backdrop blit + lightweight animated sparkles + cached ground tile scroll.
   */
  public drawPlaygroundBackground(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    scrollX: number,
    playgroundId: PlaygroundId,
    timeSec: number,
    groundY: number
  ): void {
    const w = Math.max(320, Math.round(width));
    const h = Math.max(200, Math.round(height));
    const gy = Math.max(120, Math.round(groundY));

    // 1. Blit pre-rendered static sky & landmarks (single GPU-accelerated drawImage!)
    const backdrop = this.getOrCreateBackdropCanvas(playgroundId, w, gy);
    ctx.drawImage(backdrop, 0, 0);

    // 2. Lightweight animated midground / atmospheric accents
    this.drawPlaygroundDynamicAccents(ctx, playgroundId, w, gy, scrollX, timeSec);

    // 3. Cached seamless Ground Tile Strip scrolled smoothly
    const gh = Math.max(32, h - gy);
    const strip = this.getOrCreateGroundStrip(playgroundId, gh);
    const tileW = strip.width;
    const offset = ((scrollX % tileW) + tileW) % tileW;
    for (let x = -offset; x < w; x += tileW) {
      ctx.drawImage(strip, Math.round(x), gy);
    }
  }

  /** Renders a clean miniature thumbnail for the Shop / Playground Selector. */
  public renderPlaygroundThumbnail(
    ctx: CanvasRenderingContext2D,
    playgroundId: PlaygroundId,
    w: number,
    h: number
  ): void {
    ctx.imageSmoothingEnabled = false;
    const gy = Math.round(h * 0.78);
    const backdrop = this.getOrCreateBackdropCanvas(playgroundId, w, gy);
    ctx.drawImage(backdrop, 0, 0);
    const strip = this.getOrCreateGroundStrip(playgroundId, h - gy);
    for (let x = 0; x < w; x += strip.width) {
      ctx.drawImage(strip, x, gy);
    }
  }

  private getOrCreateBackdropCanvas(
    key: PlaygroundId,
    W: number,
    groundY: number
  ): HTMLCanvasElement {
    const cacheKey = `${key}_${W}_${groundY}`;
    const existing = this.backdropCache.get(cacheKey);
    if (existing) return existing;

    if (this.backdropCache.size >= this.maxBackdropEntries) {
      const oldestKey = this.backdropCache.keys().next().value;
      if (oldestKey) this.backdropCache.delete(oldestKey);
    }

    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = groundY;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.imageSmoothingEnabled = false;
      this.paintStaticBackdrop(ctx, key, W, groundY);
    }
    this.backdropCache.set(cacheKey, canvas);
    return canvas;
  }

  private getOrCreateGroundStrip(key: PlaygroundId, gh: number): HTMLCanvasElement {
    const clampedH = Math.max(64, Math.ceil(gh / 16) * 16);
    const cacheKey = `${key}_${clampedH}`;
    const existing = this.groundStripCache.get(cacheKey);
    if (existing) return existing;

    const tile = 32;
    const stripW = tile * 4;
    const canvas = document.createElement('canvas');
    canvas.width = stripW;
    canvas.height = clampedH;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.imageSmoothingEnabled = false;
      for (let x = 0; x < stripW; x += tile) {
        if (key === 'angkor_sunrise') {
          ctx.fillStyle = '#b45309';
          ctx.fillRect(x, 0, tile, 10);
          ctx.fillStyle = '#fbd000';
          ctx.fillRect(x + 2, 2, tile - 4, 4);
          ctx.fillStyle = '#78350f';
          ctx.fillRect(x, 10, tile, clampedH - 10);
          ctx.fillStyle = '#92400e';
          ctx.fillRect(x + 2, 14, tile - 4, 24);
          ctx.fillStyle = '#451a03';
          ctx.fillRect(x, 40, tile, 4);
          ctx.fillStyle = '#92400e';
          ctx.fillRect(x + 10, 46, tile - 12, 24);
        } else if (key === 'mekong_dusk') {
          ctx.fillStyle = '#9f1239';
          ctx.fillRect(x, 0, tile, 8);
          ctx.fillStyle = '#fbd000';
          ctx.fillRect(x + 4, 2, 12, 4);
          ctx.fillStyle = '#3b1d2e';
          ctx.fillRect(x, 8, tile, clampedH - 8);
          ctx.fillStyle = '#582942';
          ctx.fillRect(x + 2, 14, tile - 4, 18);
          ctx.fillStyle = '#25101c';
          ctx.fillRect(x, 34, tile, 4);
          ctx.fillStyle = '#4c2238';
          ctx.fillRect(x + 6, 42, tile - 8, 22);
        } else if (key === 'rice_terraces') {
          ctx.fillStyle = '#22c55e';
          ctx.fillRect(x, 0, tile, 12);
          ctx.fillStyle = '#86efac';
          ctx.fillRect(x + 4, 2, 14, 4);
          ctx.fillStyle = '#854d0e';
          ctx.fillRect(x, 12, tile, clampedH - 12);
          ctx.fillStyle = '#a16207';
          ctx.fillRect(x + 4, 18, 22, 14);
          ctx.fillStyle = '#713f12';
          ctx.fillRect(x + 12, 38, 16, 18);
        } else if (key === 'ta_prohm') {
          ctx.fillStyle = '#15803d';
          ctx.fillRect(x, 0, tile, 10);
          ctx.fillStyle = '#4ade80';
          ctx.fillRect(x + 2, 2, 10, 4);
          ctx.fillStyle = '#334155';
          ctx.fillRect(x, 10, tile, clampedH - 10);
          ctx.fillStyle = '#475569';
          ctx.fillRect(x + 2, 14, tile - 4, 24);
          ctx.fillStyle = '#166534';
          ctx.fillRect(x + 18, 10, 6, 18);
        } else if (key === 'koh_rong') {
          ctx.fillStyle = '#fde68a';
          ctx.fillRect(x, 0, tile, 14);
          ctx.fillStyle = '#22d3ee';
          ctx.fillRect(x + 6, 2, 10, 4);
          ctx.fillStyle = '#d97706';
          ctx.fillRect(x, 14, tile, clampedH - 14);
          ctx.fillStyle = '#b45309';
          ctx.fillRect(x + 4, 22, 20, 12);
          ctx.fillStyle = '#06b6d4';
          ctx.fillRect(x + 2, 46, tile - 4, 4);
        } else if (key === 'kampot_salt') {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(x, 0, tile, 12);
          ctx.fillStyle = '#fbcfe8';
          ctx.fillRect(x + 4, 4, 16, 4);
          ctx.fillStyle = '#94a3b8';
          ctx.fillRect(x, 12, tile, clampedH - 12);
          ctx.fillStyle = '#cbd5e1';
          ctx.fillRect(x + 2, 16, tile - 4, 20);
          ctx.fillStyle = '#e2e8f0';
          ctx.fillRect(x + 8, 42, 18, 18);
        } else if (key === 'cyber_pp') {
          ctx.fillStyle = '#38bdf8';
          ctx.fillRect(x, 0, tile, 6);
          ctx.fillStyle = '#0f172a';
          ctx.fillRect(x, 6, tile, clampedH - 6);
          ctx.fillStyle = '#1e293b';
          ctx.fillRect(x + 2, 10, tile - 4, clampedH - 14);
          ctx.fillStyle = '#ec4899';
          ctx.fillRect(x + 4, 24, tile - 8, 4);
          ctx.fillStyle = '#38bdf8';
          ctx.fillRect(x + 14, 6, 4, clampedH - 6);
        } else if (key === 'kulen_falls') {
          ctx.fillStyle = '#38bdf8';
          ctx.fillRect(x, 0, tile, 8);
          ctx.fillStyle = '#bae6fd';
          ctx.fillRect(x + 4, 2, 14, 3);
          ctx.fillStyle = '#1e293b';
          ctx.fillRect(x, 8, tile, clampedH - 8);
          ctx.fillStyle = '#334155';
          ctx.fillRect(x + 2, 14, tile - 4, 22);
          ctx.fillStyle = '#10b981';
          ctx.fillRect(x + 20, 8, 8, 10);
        } else if (key === 'celestial_naga') {
          ctx.fillStyle = '#fbd000';
          ctx.fillRect(x, 0, tile, 10);
          ctx.fillStyle = '#fef08a';
          ctx.fillRect(x + 4, 2, tile - 8, 4);
          ctx.fillStyle = '#e2e8f0';
          ctx.fillRect(x, 10, tile, clampedH - 10);
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(x + 2, 14, tile - 4, 20);
          ctx.fillStyle = '#a855f7';
          ctx.fillRect(x + 10, 40, 12, 12);
        } else {
          // volcano_citadel
          ctx.fillStyle = '#ef4444';
          ctx.fillRect(x, 0, tile, 6);
          ctx.fillStyle = '#fbd000';
          ctx.fillRect(x + 8, 1, 10, 3);
          ctx.fillStyle = '#1c1917';
          ctx.fillRect(x, 6, tile, clampedH - 6);
          ctx.fillStyle = '#292524';
          ctx.fillRect(x + 2, 12, tile - 4, 24);
          ctx.fillStyle = '#f97316';
          ctx.fillRect(x + 14, 38, 6, 18);
        }
      }
    }
    this.groundStripCache.set(cacheKey, canvas);
    return canvas;
  }

  private paintStaticBackdrop(
    ctx: CanvasRenderingContext2D,
    key: PlaygroundId,
    W: number,
    groundY: number
  ): void {
    const s = Math.min(1, groundY / 344);
    const sky = ctx.createLinearGradient(0, 0, 0, groundY);
    const cx = Math.round(W * 0.5);

    if (key === 'angkor_sunrise') {
      sky.addColorStop(0, '#1e1b4b');
      sky.addColorStop(0.45, '#b45309');
      sky.addColorStop(0.82, '#f59e0b');
      sky.addColorStop(1, '#fde68a');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, groundY);

      const sunR = Math.round(48 * s);
      const sunY = Math.round(groundY - 196 * s);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(cx - sunR, sunY - sunR, sunR * 2, sunR * 2);
      ctx.fillStyle = '#ffffff';
      const innerR = Math.round(30 * s);
      ctx.fillRect(cx - innerR, sunY - innerR, innerR * 2, innerR * 2);

      // 5-Tower Angkor Wat Silhouette
      const ay = Math.round(groundY - 44 * s);
      const templeW = Math.round(480 * s);
      const ax = cx - Math.round(templeW / 2);
      ctx.fillStyle = '#3b1708';
      ctx.fillRect(ax, ay - Math.round(36 * s), templeW, Math.round(36 * s));
      const towers: readonly [number, number][] = [
        [38, 68],
        [130, 92],
        [220, 134],
        [310, 92],
        [402, 68],
      ];
      for (const [tx, th] of towers) {
        const x = ax + Math.round(tx * s);
        const h = Math.round(th * s);
        const w = Math.max(8, Math.round(44 * s));
        ctx.fillRect(x, ay - h, w, h);
        ctx.fillRect(x + Math.round(6 * s), ay - h - Math.round(16 * s), Math.max(6, Math.round(32 * s)), Math.round(16 * s));
        ctx.fillRect(x + Math.round(12 * s), ay - h - Math.round(30 * s), Math.max(4, Math.round(20 * s)), Math.round(14 * s));
        ctx.fillRect(x + Math.round(18 * s), ay - h - Math.round(42 * s), Math.max(2, Math.round(8 * s)), Math.round(12 * s));
      }

      // Lotus Reflection Pond
      const pondH = Math.round(44 * s);
      ctx.fillStyle = '#0c4a6e';
      ctx.fillRect(0, groundY - pondH, W, pondH);
      ctx.fillStyle = 'rgba(251, 208, 0, 0.25)';
      ctx.fillRect(cx - Math.round(100 * s), groundY - Math.round(36 * s), Math.round(200 * s), Math.round(28 * s));
      drawSugarPalm(ctx, Math.round(W * 0.08), groundY, Math.round(170 * s), '#3b1708', '#14532d', '#166534');
      drawSugarPalm(ctx, Math.round(W * 0.89), groundY, Math.round(185 * s), '#3b1708', '#14532d', '#166534');
    } else if (key === 'mekong_dusk') {
      sky.addColorStop(0, '#1e1038');
      sky.addColorStop(0.5, '#6b21a8');
      sky.addColorStop(0.85, '#db2777');
      sky.addColorStop(1, '#fb923c');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, groundY);

      ctx.fillStyle = '#fef08a';
      ctx.fillRect(Math.round(W * 0.8), Math.round(34 * s), Math.round(40 * s), Math.round(40 * s));
      for (let i = 0; i < 24; i++) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect((i * 59) % W, Math.round(14 * s + ((i * 29) % Math.max(30, Math.round(110 * s)))), 3, 3);
      }

      // Royal Palace spires silhouette
      const px = Math.round(W * 0.16);
      ctx.fillStyle = '#240b36';
      ctx.fillRect(px, groundY - Math.round(92 * s), Math.round(360 * s), Math.round(44 * s));
      for (const offset of [60, 175, 290]) {
        const sx = px + Math.round(offset * s);
        ctx.fillRect(sx - Math.round(18 * s), groundY - Math.round(122 * s), Math.round(36 * s), Math.round(32 * s));
        ctx.fillRect(sx - Math.round(8 * s), groundY - Math.round(152 * s), Math.round(16 * s), Math.round(30 * s));
        ctx.fillRect(sx - Math.round(3 * s), groundY - Math.round(174 * s), Math.max(3, Math.round(6 * s)), Math.round(22 * s));
        ctx.fillStyle = '#fbd000';
        ctx.fillRect(sx - 2, groundY - Math.round(180 * s), 4, Math.round(10 * s));
        ctx.fillStyle = '#240b36';
      }

      // Mekong River strip
      ctx.fillStyle = '#1e1b4b';
      ctx.fillRect(0, groundY - Math.round(48 * s), W, Math.round(48 * s));

      // Hanging festival lantern wire
      const wireY = Math.round(48 * s);
      ctx.fillStyle = '#fbd000';
      ctx.fillRect(0, wireY, W, 3);
      for (let lx = 50; lx < W; lx += Math.max(70, Math.round(112 * s))) {
        ctx.fillStyle = '#e00025';
        ctx.fillRect(lx, wireY + 3, Math.round(20 * s), Math.round(26 * s));
        ctx.fillStyle = '#fbd000';
        ctx.fillRect(lx + Math.round(4 * s), wireY + 3, Math.round(12 * s), 4);
        ctx.fillRect(lx + Math.round(4 * s), wireY + Math.round(25 * s), Math.round(12 * s), 4);
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(lx + Math.round(6 * s), wireY + Math.round(9 * s), Math.round(8 * s), Math.round(11 * s));
      }
    } else if (key === 'rice_terraces') {
      sky.addColorStop(0, '#0284c7');
      sky.addColorStop(0.65, '#38bdf8');
      sky.addColorStop(1, '#bae6fd');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, groundY);

      ctx.fillStyle = '#0d9488';
      for (let i = 0; i < W; i += 16) {
        const mh = Math.round((74 + Math.sin(i * 0.008) * 32 + Math.cos(i * 0.015) * 16) * s);
        ctx.fillRect(i, groundY - mh - Math.round(40 * s), 16, mh + Math.round(40 * s));
      }
      const terraces = [
        { y: groundY - Math.round(82 * s), col: '#15803d', hi: '#4ade80' },
        { y: groundY - Math.round(54 * s), col: '#16a34a', hi: '#86efac' },
        { y: groundY - Math.round(28 * s), col: '#22c55e', hi: '#bbf7d0' },
      ];
      for (const st of terraces) {
        ctx.fillStyle = st.col;
        ctx.fillRect(0, st.y, W, groundY - st.y);
        ctx.fillStyle = st.hi;
        ctx.fillRect(0, st.y, W, Math.max(3, Math.round(6 * s)));
      }
      // Traditional stilt house silhouette
      const hx = Math.round(W * 0.56);
      ctx.fillStyle = '#78350f';
      ctx.fillRect(hx + Math.round(10 * s), groundY - Math.round(96 * s), Math.round(12 * s), Math.round(48 * s));
      ctx.fillRect(hx + Math.round(90 * s), groundY - Math.round(96 * s), Math.round(12 * s), Math.round(48 * s));
      ctx.fillStyle = '#92400e';
      ctx.fillRect(hx, groundY - Math.round(128 * s), Math.round(112 * s), Math.round(36 * s));
      ctx.fillStyle = '#b45309';
      ctx.fillRect(hx - Math.round(12 * s), groundY - Math.round(148 * s), Math.round(136 * s), Math.round(22 * s));
      ctx.fillRect(hx + Math.round(8 * s), groundY - Math.round(164 * s), Math.round(96 * s), Math.round(16 * s));

      drawSugarPalm(ctx, Math.round(W * 0.11), groundY, Math.round(176 * s));
      drawSugarPalm(ctx, Math.round(W * 0.28), groundY, Math.round(148 * s));
      drawSugarPalm(ctx, Math.round(W * 0.87), groundY, Math.round(186 * s));
    } else if (key === 'ta_prohm') {
      sky.addColorStop(0, '#022c22');
      sky.addColorStop(0.6, '#064e3b');
      sky.addColorStop(1, '#065f46');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, groundY);

      ctx.fillStyle = 'rgba(254, 240, 138, 0.12)';
      for (const frac of [0.18, 0.45, 0.76]) {
        const bx = Math.round(W * frac);
        ctx.beginPath();
        ctx.moveTo(bx, 0);
        ctx.lineTo(bx + Math.round(70 * s), 0);
        ctx.lineTo(bx - Math.round(60 * s), groundY);
        ctx.lineTo(bx - Math.round(130 * s), groundY);
        ctx.fill();
      }

      const rx = Math.round(W * 0.24);
      ctx.fillStyle = '#334155';
      ctx.fillRect(rx, groundY - Math.round(180 * s), Math.round(260 * s), Math.round(180 * s));
      ctx.fillStyle = '#064e3b';
      ctx.fillRect(rx + Math.round(70 * s), groundY - Math.round(110 * s), Math.round(120 * s), Math.round(110 * s));
      ctx.fillStyle = '#475569';
      ctx.fillRect(rx - Math.round(20 * s), groundY - Math.round(196 * s), Math.round(300 * s), Math.round(20 * s));

      ctx.fillStyle = '#78350f';
      ctx.fillRect(rx + Math.round(50 * s), 0, Math.round(26 * s), groundY - Math.round(90 * s));
      ctx.fillRect(rx + Math.round(30 * s), groundY - Math.round(140 * s), Math.round(22 * s), Math.round(140 * s));
      ctx.fillRect(rx + Math.round(180 * s), groundY - Math.round(190 * s), Math.round(28 * s), Math.round(190 * s));

      ctx.fillStyle = '#15803d';
      ctx.fillRect(0, 0, W, Math.round(34 * s));
      for (let jx = 0; jx < W; jx += Math.max(36, Math.round(64 * s))) {
        ctx.fillStyle = '#166534';
        ctx.fillRect(jx, Math.round(20 * s), Math.round(52 * s), Math.round((24 + (jx % 3) * 10) * s));
        ctx.fillStyle = '#22c55e';
        ctx.fillRect(jx + 6, Math.round(14 * s), Math.round(34 * s), Math.round(12 * s));
      }
    } else if (key === 'koh_rong') {
      sky.addColorStop(0, '#020617');
      sky.addColorStop(0.55, '#0f172a');
      sky.addColorStop(1, '#164e63');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, groundY);

      const moon = ['...YYYY.', '..YYYY..', '.YYYY...', '.YYY....', '.YYY....', '.YYYY...', '..YYYY..', '...YYYY.'];
      const ms = Math.max(3, Math.round(6 * s));
      const mx = Math.round(W * 0.78);
      const my = Math.round(34 * s);
      ctx.fillStyle = '#fef9c3';
      for (let mr = 0; mr < moon.length; mr++) {
        for (let mc = 0; mc < moon[mr].length; mc++) {
          if (moon[mr][mc] === 'Y') ctx.fillRect(mx + mc * ms, my + mr * ms, ms, ms);
        }
      }
      for (let i = 0; i < 42; i++) {
        ctx.fillStyle = i % 3 === 0 ? '#38bdf8' : '#ffffff';
        ctx.fillRect((i * 73) % W, Math.round(14 * s + ((i * 37) % Math.max(40, Math.round(140 * s)))), 3, 3);
      }

      ctx.fillStyle = '#083344';
      ctx.fillRect(0, groundY - Math.round(80 * s), W, Math.round(80 * s));
      drawSugarPalm(ctx, Math.round(W * 0.08), groundY, Math.round(170 * s), '#451a03', '#0f766e', '#14b8a6');
      drawSugarPalm(ctx, Math.round(W * 0.89), groundY, Math.round(156 * s), '#451a03', '#0f766e', '#14b8a6');
    } else if (key === 'kampot_salt') {
      sky.addColorStop(0, '#4c1d95');
      sky.addColorStop(0.45, '#db2777');
      sky.addColorStop(0.8, '#fda4af');
      sky.addColorStop(1, '#fef3c7');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, groundY);

      const sunRows = [
        [16, 56],
        [8, 72],
        [0, 88],
        [0, 88],
        [0, 88],
        [8, 72],
        [16, 56],
      ];
      sunRows.forEach(([sx, sw], idx) => {
        ctx.fillStyle = '#fffbeb';
        ctx.fillRect(cx - Math.round(44 * s) + Math.round(sx * s), Math.round((68 + idx * 12) * s), Math.round(sw * s), Math.round(12 * s));
      });

      ctx.fillStyle = '#9d174d';
      for (let i = 0; i < W; i += 20) {
        const mh = Math.round((68 + Math.sin(i * 0.007) * 34) * s);
        ctx.fillRect(i, groundY - mh - Math.round(46 * s), 20, mh + Math.round(46 * s));
      }
      ctx.fillStyle = '#fbcfe8';
      ctx.fillRect(0, groundY - Math.round(44 * s), W, Math.round(44 * s));
      ctx.fillStyle = '#fdf2f8';
      ctx.fillRect(0, groundY - Math.round(24 * s), W, Math.round(10 * s));

      // White Kampot Salt Pyramids
      for (const [frac, pw, ph] of [
        [0.18, 118, 62],
        [0.41, 144, 78],
        [0.86, 108, 56],
      ]) {
        const px = Math.round(W * frac);
        const w = Math.round(pw * s);
        const h = Math.round(ph * s);
        for (let row = 0; row < h; row += 5) {
          const shrink = Math.floor((row / h) * (w / 2));
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(px + shrink, groundY - Math.round(10 * s) - row, w - shrink * 2, 5);
          ctx.fillStyle = '#e2e8f0';
          ctx.fillRect(px + Math.round(w / 2), groundY - Math.round(10 * s) - row, Math.round(w / 2) - shrink, 5);
        }
      }
    } else if (key === 'cyber_pp') {
      sky.addColorStop(0, '#090418');
      sky.addColorStop(0.6, '#1e1044');
      sky.addColorStop(1, '#4c1d95');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, groundY);

      const rSun = Math.round(60 * s);
      const sunY = Math.round(98 * s);
      for (let sy = -rSun; sy <= rSun; sy += Math.max(4, Math.round(7 * s))) {
        if (sy > 8 && Math.abs(sy) % 14 < 6) continue;
        const halfW = Math.floor(Math.sqrt(Math.max(0, rSun * rSun - sy * sy)) / 6) * 6;
        if (halfW <= 0) continue;
        ctx.fillStyle = sy < -10 ? '#fbd000' : sy < 20 ? '#fb923c' : '#ec4899';
        ctx.fillRect(cx - halfW, sunY + sy, halfW * 2, Math.max(3, Math.round(5 * s)));
      }

      // Futuristic Skyline
      const bldgs: readonly [number, number, number][] = [
        [0.04, 140, 68],
        [0.11, 190, 58],
        [0.18, 120, 76],
        [0.72, 180, 64],
        [0.79, 210, 72],
        [0.87, 150, 86],
      ];
      for (const [frac, bh, bw] of bldgs) {
        const bx = Math.round(W * frac);
        const h = Math.round(bh * s);
        const w = Math.round(bw * s);
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(bx, groundY - h, w, h);
        ctx.fillStyle = '#38bdf8';
        for (let wy = groundY - h + 10; wy < groundY - 22; wy += Math.max(10, Math.round(16 * s))) {
          ctx.fillRect(bx + 8, wy, Math.max(6, w - 16), 3);
        }
      }

      // Neon Independence Monument (វិមានឯករាជ្យ)
      const ix = cx - Math.round(60 * s);
      ctx.fillStyle = '#1e1b4b';
      ctx.fillRect(ix + Math.round(6 * s), groundY - Math.round(30 * s), Math.round(108 * s), Math.round(30 * s));
      ctx.fillRect(ix + Math.round(18 * s), groundY - Math.round(92 * s), Math.round(84 * s), Math.round(62 * s));
      ctx.fillRect(ix + Math.round(10 * s), groundY - Math.round(108 * s), Math.round(100 * s), Math.round(16 * s));
      ctx.fillRect(ix + Math.round(20 * s), groundY - Math.round(128 * s), Math.round(80 * s), Math.round(20 * s));
      ctx.fillRect(ix + Math.round(30 * s), groundY - Math.round(148 * s), Math.round(60 * s), Math.round(20 * s));
      ctx.fillRect(ix + Math.round(42 * s), groundY - Math.round(168 * s), Math.round(36 * s), Math.round(20 * s));
      ctx.fillRect(ix + Math.round(54 * s), groundY - Math.round(186 * s), Math.round(12 * s), Math.round(18 * s));
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(ix + Math.round(10 * s), groundY - Math.round(108 * s), Math.round(100 * s), 3);
      ctx.fillRect(ix + Math.round(20 * s), groundY - Math.round(128 * s), Math.round(80 * s), 3);
      ctx.fillStyle = '#ec4899';
      ctx.fillRect(ix + Math.round(30 * s), groundY - Math.round(148 * s), Math.round(60 * s), 3);
      ctx.fillRect(ix + Math.round(42 * s), groundY - Math.round(168 * s), Math.round(36 * s), 3);
      ctx.fillStyle = '#fbd000';
      ctx.fillRect(ix + Math.round(54 * s), groundY - Math.round(190 * s), Math.round(12 * s), 5);
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2;
      ctx.strokeRect(ix + Math.round(18 * s), groundY - Math.round(92 * s), Math.round(84 * s), Math.round(62 * s));

      ctx.fillStyle = '#ec4899';
      ctx.fillRect(0, groundY - Math.round(38 * s), W, 3);
    } else if (key === 'kulen_falls') {
      sky.addColorStop(0, '#0369a1');
      sky.addColorStop(0.6, '#38bdf8');
      sky.addColorStop(1, '#e0f2fe');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, groundY);

      const cliffH = Math.round(188 * s);
      ctx.fillStyle = '#334155';
      ctx.fillRect(0, groundY - cliffH, W, cliffH);
      for (let jx = 0; jx < W; jx += Math.max(32, Math.round(48 * s))) {
        const jh = Math.round((20 + ((jx / 48) % 3) * 10) * s);
        ctx.fillStyle = '#15803d';
        ctx.fillRect(jx, groundY - cliffH - jh + 6, Math.round(52 * s), jh);
        ctx.fillStyle = '#22c55e';
        ctx.fillRect(jx + 4, groundY - cliffH - jh, Math.round(38 * s), Math.round(10 * s));
      }

      for (const [frac, ww] of [
        [0.16, 90],
        [0.44, 140],
        [0.77, 80],
      ]) {
        const wx = Math.round(W * frac);
        const w = Math.round(ww * s);
        ctx.fillStyle = '#0ea5e9';
        ctx.fillRect(wx, groundY - cliffH, w, cliffH);
        ctx.fillStyle = '#7dd3fc';
        ctx.fillRect(wx + Math.round(12 * s), groundY - cliffH, Math.max(8, w - Math.round(24 * s)), cliffH);
        ctx.fillStyle = 'rgba(255,255,255,0.72)';
        ctx.fillRect(wx - Math.round(18 * s), groundY - Math.round(22 * s), w + Math.round(36 * s), Math.round(22 * s));
      }

      // Curved stepped pixel rainbow arch
      const rCols = ['#ef4444', '#f59e0b', '#22c55e', '#38bdf8', '#a855f7'];
      const rRad = Math.round(190 * s);
      for (let ax = -rRad; ax <= rRad; ax += Math.max(6, Math.round(10 * s))) {
        const archY = Math.round(Math.sqrt(Math.max(0, rRad * rRad - ax * ax)) * 0.48);
        rCols.forEach((c, idx) => {
          ctx.fillStyle = c;
          ctx.fillRect(cx + ax, groundY - Math.round(124 * s) - archY + idx * Math.max(3, Math.round(5 * s)), Math.max(6, Math.round(10 * s)), Math.max(3, Math.round(5 * s)));
        });
      }
    } else if (key === 'celestial_naga') {
      sky.addColorStop(0, '#1e1b4b');
      sky.addColorStop(0.5, '#5b21b6');
      sky.addColorStop(0.85, '#c084fc');
      sky.addColorStop(1, '#fef08a');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, groundY);

      for (const [frac, iy, iw] of [
        [0.12, 146, 152],
        [0.45, 108, 184],
        [0.77, 150, 144],
      ]) {
        const ix = Math.round(W * frac);
        const y = Math.round(iy * s);
        const w = Math.round(iw * s);
        ctx.fillStyle = '#64748b';
        ctx.fillRect(ix + Math.round(16 * s), y + Math.round(16 * s), w - Math.round(32 * s), Math.round(22 * s));
        ctx.fillRect(ix + Math.round(36 * s), y + Math.round(38 * s), w - Math.round(72 * s), Math.round(12 * s));
        ctx.fillStyle = '#10b981';
        ctx.fillRect(ix, y, w, Math.round(16 * s));
        ctx.fillStyle = '#b45309';
        ctx.fillRect(ix + Math.round(26 * s), y - Math.round(32 * s), w - Math.round(52 * s), Math.round(32 * s));
        ctx.fillStyle = '#fbd000';
        ctx.fillRect(ix + Math.round(18 * s), y - Math.round(42 * s), w - Math.round(36 * s), Math.round(10 * s));
        ctx.fillRect(ix + Math.round(34 * s), y - Math.round(54 * s), w - Math.round(68 * s), Math.round(12 * s));
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(ix + Math.round(w / 2 - 10 * s), y - Math.round(68 * s), Math.round(20 * s), Math.round(14 * s));
        ctx.fillRect(ix + Math.round(w / 2 - 3 * s), y - Math.round(80 * s), Math.max(4, Math.round(6 * s)), Math.round(12 * s));
      }
      for (let clx = -30; clx < W; clx += Math.max(70, Math.round(120 * s))) {
        drawPixelCloud(ctx, clx, groundY - Math.round(44 * s) + ((clx / 120) % 2) * 8, Math.max(2, Math.round(4 * s)), '#ffffff', '#e9d5ff');
      }
    } else {
      // volcano_citadel
      sky.addColorStop(0, '#1a0505');
      sky.addColorStop(0.5, '#7f1d1d');
      sky.addColorStop(0.85, '#c2410c');
      sky.addColorStop(1, '#f97316');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, groundY);

      ctx.fillStyle = '#450a0a';
      for (const [frac, vw, vh] of [
        [0.18, 250, 190],
        [0.55, 280, 210],
      ]) {
        const vx = Math.round(W * frac);
        const w = Math.round(vw * s);
        const h = Math.round(vh * s);
        for (let r = 0; r < h; r += 7) {
          const shrink = Math.floor((r / h) * (w / 2.4));
          ctx.fillRect(vx + shrink, groundY - r, w - shrink * 2, 7);
        }
      }
      ctx.fillStyle = '#1c1917';
      for (const [frac, tw, th] of [
        [0.09, 108, 160],
        [0.41, 168, 196],
        [0.78, 118, 150],
      ]) {
        const tx = Math.round(W * frac);
        const w = Math.round(tw * s);
        const h = Math.round(th * s);
        ctx.fillRect(tx, groundY - h, w, h);
        for (let bx = tx; bx < tx + w; bx += Math.max(12, Math.round(22 * s))) {
          ctx.fillRect(bx, groundY - h - Math.round(13 * s), Math.max(7, Math.round(13 * s)), Math.round(13 * s));
        }
      }
      for (const frac of [0.27, 0.66]) {
        const lx = Math.round(W * frac);
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(lx, groundY - Math.round(136 * s), Math.round(42 * s), Math.round(136 * s));
        ctx.fillStyle = '#fbd000';
        ctx.fillRect(lx + Math.round(11 * s), groundY - Math.round(136 * s), Math.round(20 * s), Math.round(136 * s));
      }
      for (const [fx, fy] of [
        [0.12, 180],
        [0.44, 150],
        [0.5, 150],
        [0.82, 190],
      ]) {
        const wx = Math.round(W * fx);
        const wy = Math.round(groundY - (344 - fy) * s);
        ctx.fillStyle = '#f97316';
        ctx.fillRect(wx, wy, Math.round(22 * s), Math.round(32 * s));
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(wx + Math.round(5 * s), wy + Math.round(7 * s), Math.round(12 * s), Math.round(18 * s));
      }
    }
  }

  private drawPlaygroundDynamicAccents(
    ctx: CanvasRenderingContext2D,
    key: PlaygroundId,
    W: number,
    groundY: number,
    scrollX: number,
    timeSec: number
  ): void {
    if (key === 'angkor_sunrise') {
      // Shimmering golden pond ripples
      ctx.fillStyle = 'rgba(254, 240, 138, 0.52)';
      for (let i = 0; i < 10; i++) {
        const rx = Math.round(W * 0.25 + ((i * 68 + Math.sin(timeSec * 2.2 + i) * 18) % (W * 0.5)));
        const ry = groundY - 8 - ((i * 7) % 28);
        ctx.fillRect(rx, ry, 18 + (i % 3) * 8, 2);
      }
    } else if (key === 'mekong_dusk') {
      const off = ((scrollX * 0.2) % 64 + 64) % 64;
      for (let rx = -off; rx < W; rx += 64) {
        ctx.fillStyle = '#f59e0b';
        ctx.fillRect(Math.round(rx), groundY - 34 + (Math.floor(timeSec * 2 + rx) % 2) * 4, 24, 3);
        ctx.fillStyle = '#f472b6';
        ctx.fillRect(Math.round(rx + 28), groundY - 18, 16, 3);
      }
    } else if (key === 'rice_terraces' || key === 'kulen_falls') {
      const span = 420;
      const off = ((scrollX * 0.12 + timeSec * 12) % span + span) % span;
      for (let x = -span; x < W + span; x += span) {
        drawPixelCloud(ctx, x - off, 36, 3);
      }
      if (key === 'kulen_falls') {
        // Animated waterfall foam ticks
        const fallShift = Math.floor((timeSec * 90) % 26);
        ctx.fillStyle = '#ffffff';
        for (const frac of [0.17, 0.46, 0.78]) {
          const wx = Math.round(W * frac);
          for (let sy = groundY - 170 + fallShift; sy < groundY - 14; sy += 26) {
            ctx.fillRect(wx + 8, sy, 12, 10);
          }
        }
      }
    } else if (key === 'koh_rong') {
      // Glowing cyan surf waves + floating fireflies
      const off = ((scrollX * 0.35 + timeSec * 20) % 52 + 52) % 52;
      ctx.fillStyle = '#06b6d4';
      for (let wx = -off; wx < W; wx += 52) {
        ctx.fillRect(Math.round(wx), groundY - 56, 30, 5);
        ctx.fillStyle = '#67e8f9';
        ctx.fillRect(Math.round(wx + 12), groundY - 28, 24, 4);
        ctx.fillStyle = '#06b6d4';
      }
      ctx.fillStyle = '#67e8f9';
      for (let i = 0; i < 6; i++) {
        const fx = Math.round(((i * 190 + timeSec * 22) % W));
        const fy = Math.round(groundY - 130 + Math.sin(timeSec * 3 + i) * 24);
        ctx.fillRect(fx, fy, 5, 5);
      }
    } else if (key === 'cyber_pp') {
      // Scrolling neon grid verticals
      const off = ((scrollX * 0.6) % 64 + 64) % 64;
      ctx.fillStyle = 'rgba(56, 189, 248, 0.25)';
      for (let gx = -off; gx < W; gx += 64) {
        ctx.fillRect(Math.round(gx), groundY - 38, 2, 38);
      }
    } else if (key === 'volcano_citadel') {
      // Rising lava embers
      for (let i = 0; i < 14; i++) {
        const ex = Math.round(((i * 97 + Math.sin(timeSec * 2 + i) * 22) % W + W) % W);
        const ey = Math.round(groundY - ((timeSec * 45 + i * 37) % Math.max(80, groundY - 20)));
        ctx.fillStyle = i % 2 === 0 ? '#fbd000' : '#fb923c';
        ctx.fillRect(ex, ey, 4, 4);
      }
    }
  }
}
