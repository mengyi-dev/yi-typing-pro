// Exact Windows 10/11 Khmer (NiDA) keyboard layout verified directly against C:\Windows\System32\KBDKNI.DLL (KLID=00010453).
// Supports BOTH native OS Khmer NiDA input AND built-in Virtual NiDA mapping when OS keyboard remains on English QWERTY.

export interface KhmerKeyDef {
  code: string;     // Physical KeyboardEvent.code (e.g. 'KeyK', 'Semicolon')
  latin: string;    // Physical US QWERTY legend (lowercase)
  normal: string;   // Exact Unicode string emitted unshifted in KBDKNI.DLL
  shift: string;    // Exact Unicode string emitted with Shift in KBDKNI.DLL
  finger: 'LP' | 'LR' | 'LM' | 'LI' | 'RI' | 'RM' | 'RR' | 'RP' | 'TH';
}

export interface KhmerCluster {
  text: string;
  start: number; // UTF-16 code-unit start index in full word
  end: number;   // UTF-16 code-unit end index (exclusive)
}

export interface NextKeyHint {
  physicalLatin: string; // e.g. 'j', 'a', ' '
  needsShift: boolean;
  glyph: string;         // e.g. '្', 'ាំ', 'ក'
  displayLabel: string;  // Friendly display e.g. '្ (ជើង / COENG)' or 'ាំ'
  finger: KhmerKeyDef['finger'];
  isCompound: boolean;
}

// Verified directly from Windows KBDKNI.DLL via user32.dll ToUnicodeEx
export const KHMER_NIDA_KEYS: readonly KhmerKeyDef[] = [
  // Row 0 — Number row
  { code: 'Backquote', latin: '`', normal: '\u00AB', shift: '\u00BB', finger: 'LP' }, // « »
  { code: 'Digit1', latin: '1', normal: '\u17E1', shift: '!', finger: 'LP' },         // ១ !
  { code: 'Digit2', latin: '2', normal: '\u17E2', shift: '\u17D7', finger: 'LR' },    // ២ ៗ
  { code: 'Digit3', latin: '3', normal: '\u17E3', shift: '"', finger: 'LM' },         // ៣ "
  { code: 'Digit4', latin: '4', normal: '\u17E4', shift: '\u17DB', finger: 'LI' },    // ៤ ៛
  { code: 'Digit5', latin: '5', normal: '\u17E5', shift: '%', finger: 'LI' },         // ៥ %
  { code: 'Digit6', latin: '6', normal: '\u17E6', shift: '\u17CD', finger: 'RI' },    // ៦ ៍
  { code: 'Digit7', latin: '7', normal: '\u17E7', shift: '\u17D0', finger: 'RI' },    // ៧ ័
  { code: 'Digit8', latin: '8', normal: '\u17E8', shift: '\u17CF', finger: 'RM' },    // ៨ ៏
  { code: 'Digit9', latin: '9', normal: '\u17E9', shift: '(', finger: 'RR' },         // ៩ (
  { code: 'Digit0', latin: '0', normal: '\u17E0', shift: ')', finger: 'RP' },         // ០ )
  { code: 'Minus', latin: '-', normal: '\u17A5', shift: '\u17CC', finger: 'RP' },     // ឥ ៌
  { code: 'Equal', latin: '=', normal: '\u17B2', shift: '=', finger: 'RP' },          // ឲ =

  // Row 1 — Top letter row (Q..])
  { code: 'KeyQ', latin: 'q', normal: '\u1786', shift: '\u1788', finger: 'LP' },      // ឆ ឈ
  { code: 'KeyW', latin: 'w', normal: '\u17B9', shift: '\u17BA', finger: 'LR' },      // ឹ ឺ
  { code: 'KeyE', latin: 'e', normal: '\u17C1', shift: '\u17C2', finger: 'LM' },      // េ ែ
  { code: 'KeyR', latin: 'r', normal: '\u179A', shift: '\u17AC', finger: 'LI' },      // រ ឬ
  { code: 'KeyT', latin: 't', normal: '\u178F', shift: '\u1791', finger: 'LI' },      // ត ទ
  { code: 'KeyY', latin: 'y', normal: '\u1799', shift: '\u17BD', finger: 'RI' },      // យ ួ
  { code: 'KeyU', latin: 'u', normal: '\u17BB', shift: '\u17BC', finger: 'RI' },      // ុ ូ
  { code: 'KeyI', latin: 'i', normal: '\u17B7', shift: '\u17B8', finger: 'RM' },      // ិ ី
  { code: 'KeyO', latin: 'o', normal: '\u17C4', shift: '\u17C5', finger: 'RR' },      // ោ ៅ
  { code: 'KeyP', latin: 'p', normal: '\u1795', shift: '\u1797', finger: 'RP' },      // ផ ភ
  { code: 'BracketLeft', latin: '[', normal: '\u17C0', shift: '\u17BF', finger: 'RP' }, // ៀ ឿ
  { code: 'BracketRight', latin: ']', normal: '\u17AA', shift: '\u17A7', finger: 'RP' }, // ឪ ឧ
  { code: 'Backslash', latin: '\\', normal: '\u17AE', shift: '\u17AD', finger: 'RP' },   // ឮ ឭ

  // Row 2 — Home row (A..')
  { code: 'KeyA', latin: 'a', normal: '\u17B6', shift: '\u17B6\u17C6', finger: 'LP' },   // ា  ាំ
  { code: 'KeyS', latin: 's', normal: '\u179F', shift: '\u17C3', finger: 'LR' },         // ស  ៃ
  { code: 'KeyD', latin: 'd', normal: '\u178A', shift: '\u178C', finger: 'LM' },         // ដ  ឌ
  { code: 'KeyF', latin: 'f', normal: '\u1790', shift: '\u1792', finger: 'LI' },         // ថ  ធ
  { code: 'KeyG', latin: 'g', normal: '\u1784', shift: '\u17A2', finger: 'LI' },         // ង  អ
  { code: 'KeyH', latin: 'h', normal: '\u17A0', shift: '\u17C7', finger: 'RI' },         // ហ  ះ
  { code: 'KeyJ', latin: 'j', normal: '\u17D2', shift: '\u1789', finger: 'RI' },         // ្ (Coeng)  ញ
  { code: 'KeyK', latin: 'k', normal: '\u1780', shift: '\u1782', finger: 'RM' },         // ក  គ
  { code: 'KeyL', latin: 'l', normal: '\u179B', shift: '\u17A1', finger: 'RR' },         // ល  ឡ
  { code: 'Semicolon', latin: ';', normal: '\u17BE', shift: '\u17C4\u17C7', finger: 'RP' }, // ើ  ោះ
  { code: 'Quote', latin: "'", normal: '\u17CB', shift: '\u17C9', finger: 'RP' },        // ់  ៉

  // Row 3 — Bottom row (Z../)
  { code: 'KeyZ', latin: 'z', normal: '\u178B', shift: '\u178D', finger: 'LP' },         // ឋ  ឍ
  { code: 'KeyX', latin: 'x', normal: '\u1781', shift: '\u1783', finger: 'LR' },         // ខ  ឃ
  { code: 'KeyC', latin: 'c', normal: '\u1785', shift: '\u1787', finger: 'LM' },         // ច  ជ
  { code: 'KeyV', latin: 'v', normal: '\u179C', shift: '\u17C1\u17C7', finger: 'LI' },   // វ  េះ
  { code: 'KeyB', latin: 'b', normal: '\u1794', shift: '\u1796', finger: 'LI' },         // ប  ព
  { code: 'KeyN', latin: 'n', normal: '\u1793', shift: '\u178E', finger: 'RI' },         // ន  ណ
  { code: 'KeyM', latin: 'm', normal: '\u1798', shift: '\u17C6', finger: 'RI' },         // ម  ំ
  { code: 'Comma', latin: ',', normal: '\u17BB\u17C6', shift: '\u17BB\u17C7', finger: 'RM' }, // ុំ  ុះ
  { code: 'Period', latin: '.', normal: '\u17D4', shift: '\u17D5', finger: 'RR' },       // ។  ៕
  { code: 'Slash', latin: '/', normal: '\u17CA', shift: '?', finger: 'RP' },             // ៊  ?
  { code: 'Space', latin: ' ', normal: ' ', shift: ' ', finger: 'TH' },
];

const BY_CODE = new Map<string, KhmerKeyDef>();
const BY_LATIN = new Map<string, KhmerKeyDef>();
const COMPOUND_LOOKUP = new Map<string, { def: KhmerKeyDef; shift: boolean }>();
const SINGLE_LOOKUP = new Map<string, { def: KhmerKeyDef; shift: boolean }>();

for (const def of KHMER_NIDA_KEYS) {
  BY_CODE.set(def.code, def);
  BY_LATIN.set(def.latin, def);

  if (def.normal.length > 1) {
    COMPOUND_LOOKUP.set(def.normal, { def, shift: false });
  } else if (!SINGLE_LOOKUP.has(def.normal)) {
    SINGLE_LOOKUP.set(def.normal, { def, shift: false });
  }

  if (def.shift.length > 1) {
    COMPOUND_LOOKUP.set(def.shift, { def, shift: true });
  } else if (!SINGLE_LOOKUP.has(def.shift)) {
    SINGLE_LOOKUP.set(def.shift, { def, shift: true });
  }
}

// Khmer orthographic syllable cluster (Akshara) regex:
// Keeps base consonant + optional register shifter + zero or more (Coeng + Subscript) + dependent vowels/diacritics intact
// so HarfBuzz / DirectWrite OpenType shaping never breaks subscripts or split vowels!
const KHMER_AKSHARA_RE =
  /[\u1780-\u17B3](?:[\u17C9\u17CA]?\u17D2[\u1780-\u17A2])*[\u17B6-\u17D1\u17D3\u17DD]*|./gu;

const KHMER_CHAR_RE = /[\u1780-\u17FF]/;

export function containsKhmer(text: string): boolean {
  return KHMER_CHAR_RE.test(text);
}

export function segmentKhmerClusters(text: string): KhmerCluster[] {
  const clusters: KhmerCluster[] = [];
  let match: RegExpExecArray | null;
  KHMER_AKSHARA_RE.lastIndex = 0;
  while ((match = KHMER_AKSHARA_RE.exec(text)) !== null) {
    clusters.push({
      text: match[0],
      start: match.index,
      end: match.index + match[0].length,
    });
  }
  return clusters;
}

export function getKhmerKeyDefByLatin(latin: string): KhmerKeyDef | undefined {
  return BY_LATIN.get(latin.toLowerCase());
}

/**
 * Resolves a KeyboardEvent into the logical typed Unicode string for either English or Khmer NiDA mode.
 * - In English mode: returns printable single-character e.key.
 * - In Khmer mode:
 *   1. If the user's Windows OS keyboard is already set to Khmer (NiDA), e.key already carries Khmer Unicode
 *      (including 2-codepoint NiDA ligatures like "ាំ", "ុំ", "ោះ", "េះ", "ុះ") -> returned directly!
 *   2. If the user's OS keyboard is still English QWERTY, automatically translates (e.code, e.shiftKey)
 *      via the verified Windows KBDKNI.DLL table so Khmer typing works out-of-the-box with zero OS switching!
 */
export function resolveTypedInput(
  e: KeyboardEvent,
  typingLang: 'en' | 'km'
): string | null {
  if (e.ctrlKey || e.altKey || e.metaKey) return null;
  if (e.key === 'Dead' || e.key === 'Process' || e.key === 'Unidentified') return null;

  if (typingLang === 'en') {
    return e.key.length === 1 ? e.key : null;
  }

  // Khmer mode:
  // If OS keyboard already produced Khmer characters (single or 2-codepoint NiDA ligature)
  if (containsKhmer(e.key)) {
    return e.key.normalize('NFC');
  }

  // Space always emits space
  if (e.code === 'Space' || e.key === ' ') {
    return ' ';
  }

  // Translate physical US-QWERTY key via verified KBDKNI.DLL NiDA layout
  const def = BY_CODE.get(e.code);
  if (def) {
    return e.shiftKey ? def.shift : def.normal;
  }

  // Pass through any other printable 1-2 char symbols (e.g. '!', '?', '%', '(', ')')
  if (e.key.length === 1) {
    return e.key;
  }
  return null;
}

/**
 * Computes the exact physical key + Shift + finger hint for the next expected part of a Khmer target string.
 */
export function findKhmerNextKeyHint(remainingTarget: string): NextKeyHint | null {
  if (!remainingTarget) return null;

  // Prefer single-key NiDA 2-codepoint compounds (ាំ, ោះ, េះ, ុំ, ុះ) if the remaining target starts with one
  if (remainingTarget.length >= 2) {
    const pair = remainingTarget.slice(0, 2);
    const compound = COMPOUND_LOOKUP.get(pair);
    if (compound) {
      return {
        physicalLatin: compound.def.latin,
        needsShift: compound.shift,
        glyph: pair,
        displayLabel: pair,
        finger: compound.def.finger,
        isCompound: true,
      };
    }
  }

  const first = remainingTarget[0];
  if (first === ' ') {
    return {
      physicalLatin: ' ',
      needsShift: false,
      glyph: ' ',
      displayLabel: 'SPACE',
      finger: 'TH',
      isCompound: false,
    };
  }

  const single = SINGLE_LOOKUP.get(first);
  if (single) {
    const displayLabel = first === '\u17D2' ? '្ (ជើង)' : first;
    return {
      physicalLatin: single.def.latin,
      needsShift: single.shift,
      glyph: first,
      displayLabel,
      finger: single.def.finger,
      isCompound: false,
    };
  }

  return null;
}

/**
 * Checks whether every character in a Khmer string can be typed with the verified KBDKNI.DLL NiDA keyboard layout.
 */
export function verifyKhmerTypable(text: string): { ok: boolean; untypableChar?: string } {
  let i = 0;
  while (i < text.length) {
    if (i + 2 <= text.length && COMPOUND_LOOKUP.has(text.slice(i, i + 2))) {
      i += 2;
      continue;
    }
    const ch = text[i];
    if (ch === ' ' || ch === '-' || SINGLE_LOOKUP.has(ch)) {
      i += 1;
      continue;
    }
    return { ok: false, untypableChar: ch };
  }
  return { ok: true };
}
