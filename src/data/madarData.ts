import {
  ArtworkSubject,
  CategoryMeta,
  GameChallenge,
  TrophyDefinition,
  WorldActivityItem,
} from '../types/madar';

export const MADAR_PALETTE = [
  { name: 'Space Navy', hex: '#0D0A6E', role: 'Canvas & Headers' },
  { name: 'Majarra Pink', hex: '#EE56CB', role: 'Planet & Primary CTA' },
  { name: 'Star Cyan', hex: '#28ACE4', role: 'Letters & Sign-In CTA' },
  { name: 'Star Green', hex: '#13BF5B', role: 'Play World & Animals' },
  { name: 'Star Yellow', hex: '#FACC13', role: 'Stars & Trophies' },
  { name: 'Star Orange', hex: '#F46C0D', role: 'Numbers & Age Active' },
];

export const TRACE_COLORS = [
  '#13BF5B',
  '#28ACE4',
  '#EE56CB',
  '#FACC13',
  '#F46C0D',
];

export const CATEGORIES: CategoryMeta[] = [
  {
    id: 'letters',
    titleAr: 'تتبّع الحروف الهجائية',
    titleEn: 'Trace Arabic Letters',
    subtitleAr: '28 حرفاً عربياً بالترتيب (أ – ي)',
    subtitleEn: 'All 28 Arabic letters (أ – ي)',
    color: '#28ACE4',
    darkColor: '#1587BC',
    totalLevels: 28,
    world: 'games',
  },
  {
    id: 'numbers',
    titleAr: 'تتبّع الأرقام',
    titleEn: 'Trace Numbers',
    subtitleAr: '100 رقم من 1 إلى 100',
    subtitleEn: '100 numbers from 1 to 100',
    color: '#F46C0D',
    darkColor: '#C95200',
    totalLevels: 100,
    world: 'games',
  },
  {
    id: 'addition',
    titleAr: 'تحدي الجمع',
    titleEn: 'Addition Challenge',
    subtitleAr: '50 مسألة جمع ممتعة بالنجوم',
    subtitleEn: '50 fun addition problems',
    color: '#FACC13',
    darkColor: '#C99B00',
    totalLevels: 50,
    world: 'games',
  },
  {
    id: 'animals',
    titleAr: 'ألغاز الظل',
    titleEn: 'Shadow Puzzles',
    subtitleAr: '50 لغزاً: اعرف الشيء من ظله',
    subtitleEn: '50 silhouette guessing puzzles',
    color: '#13BF5B',
    darkColor: '#0C9445',
    totalLevels: 50,
    world: 'stories',
  },
  {
    id: 'memory',
    titleAr: 'لعبة الذاكرة',
    titleEn: 'Memory Match',
    subtitleAr: '50 مرحلة: طابق البطاقات المتشابهة',
    subtitleEn: '50 progressive memory decks',
    color: '#28ACE4',
    darkColor: '#1587BC',
    totalLevels: 50,
    world: 'stories',
  },
  {
    id: 'colors',
    titleAr: 'تحدي الألوان',
    titleEn: 'Color Challenge',
    subtitleAr: '50 مرحلة: اختر اللون الصحيح',
    subtitleEn: '50 color matching stages',
    color: '#EE56CB',
    darkColor: '#C235A2',
    totalLevels: 50,
    world: 'stories',
  },
];

export const WORLD_ACTIVITIES: WorldActivityItem[] = [
  // KNOWLEDGE PLANET — Education (كوكب المعرفة)
  {
    id: 'gw-letters',
    world: 'games',
    titleAr: 'تتبّع الحروف الهجائية',
    titleEn: 'Trace Arabic Letters',
    subtitleAr: '28 حرفاً من أ إلى ي',
    subtitleEn: '28 letters (أ – ي)',
    category: 'letters',
    gameId: 'letter-alif-trace',
    targetView: 'stages',
    accentColor: '#28ACE4',
    icon: 'letters',
  },
  {
    id: 'gw-numbers',
    world: 'games',
    titleAr: 'تتبّع الأرقام',
    titleEn: 'Trace Numbers',
    subtitleAr: 'من 1 إلى 100',
    subtitleEn: 'From 1 to 100',
    category: 'numbers',
    gameId: 'number-one-trace',
    targetView: 'stages',
    accentColor: '#F46C0D',
    icon: 'numbers',
  },
  {
    id: 'gw-addition',
    world: 'games',
    titleAr: 'تحدي الجمع',
    titleEn: 'Addition Challenge',
    subtitleAr: '50 مسألة جمع ممتعة',
    subtitleEn: '50 addition examples',
    category: 'addition',
    gameId: 'number-add-1-2',
    targetView: 'stages',
    accentColor: '#13BF5B',
    icon: 'stars',
  },

  // FUN PLANET — Games & Play (كوكب التسلية)
  {
    id: 'bw-animals',
    world: 'stories',
    titleAr: 'ألغاز الظل',
    titleEn: 'Shadow Puzzles',
    subtitleAr: '50 لغزاً من الظل',
    subtitleEn: '50 shadow puzzles',
    category: 'animals',
    gameId: 'animal-lion-shadow',
    targetView: 'stages',
    accentColor: '#13BF5B',
    icon: 'shadow',
  },
  {
    id: 'bw-memory',
    world: 'stories',
    titleAr: 'لعبة الذاكرة',
    titleEn: 'Memory Match',
    subtitleAr: '50 مرحلة ذاكرة',
    subtitleEn: '50 memory stages',
    category: 'memory',
    gameId: 'memory-stage-1',
    targetView: 'stages',
    accentColor: '#28ACE4',
    icon: 'memory',
  },
  {
    id: 'bw-colors',
    world: 'stories',
    titleAr: 'تحدي الألوان',
    titleEn: 'Color Challenge',
    subtitleAr: '50 مرحلة ألوان ممتعة',
    subtitleEn: '50 color stages',
    category: 'colors',
    gameId: 'color-stage-1',
    targetView: 'stages',
    accentColor: '#EE56CB',
    icon: 'color',
  },
];

const NUMBER_WORDS_AR_1_19 = [
  '', 'واحد', 'اثنان', 'ثلاثة', 'أربعة', 'خمسة', 'ستة', 'سبعة', 'ثمانية', 'تسعة', 'عشرة',
  'أحد عشر', 'اثنا عشر', 'ثلاثة عشر', 'أربعة عشر', 'خمسة عشر', 'ستة عشر', 'سبعة عشر', 'ثمانية عشر', 'تسعة عشر',
];
const NUMBER_TENS_AR = ['', '', 'عشرون', 'ثلاثون', 'أربعون', 'خمسون', 'ستون', 'سبعون', 'ثمانون', 'تسعون'];

function getArabicNumberWord(n: number): string {
  if (n === 100) return 'مئة';
  if (n < 20) return NUMBER_WORDS_AR_1_19[n];
  const ones = n % 10;
  const tens = Math.floor(n / 10);
  if (ones === 0) return NUMBER_TENS_AR[tens];
  return `${NUMBER_WORDS_AR_1_19[ones]} و${NUMBER_TENS_AR[tens]}`;
}

const NUMBER_WORDS_EN_1_19 = [
  '', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten',
  'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen',
];
const NUMBER_TENS_EN = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

function getEnglishNumberWord(n: number): string {
  if (n === 100) return 'One Hundred';
  if (n < 20) return NUMBER_WORDS_EN_1_19[n];
  const ones = n % 10;
  const tens = Math.floor(n / 10);
  return ones === 0 ? NUMBER_TENS_EN[tens] : `${NUMBER_TENS_EN[tens]}-${NUMBER_WORDS_EN_1_19[ones]}`;
}

const LEGACY_NUMBER_IDS: Record<number, string> = {
  1: 'number-one-trace',
  2: 'number-two-trace',
  3: 'number-three-trace',
  4: 'number-four-trace',
  5: 'number-five-trace',
};

const NUMBER_TRACE_CHALLENGES: GameChallenge[] = Array.from({ length: 100 }, (_, idx) => {
  const n = idx + 1;
  return {
    id: LEGACY_NUMBER_IDS[n] ?? `number-${n}-trace`,
    category: 'numbers',
    type: 'trace-number',
    promptAr: `المرحلة ${n}: تتبّع الرقم ${n}`,
    promptEn: `Stage ${n}: Trace number ${n}`,
    traceChar: String(n),
    traceWordAr: getArabicNumberWord(n),
    traceWordEn: getEnglishNumberWord(n),
    starsReward: n === 100 ? 10 : n > 60 ? 7 : n > 20 ? 6 : 5,
  };
});

// 50 unique, progressive addition pairs (zero duplicates)
const ADDITION_PAIRS: Array<[number, number]> = [
  [1, 2], [2, 3], [1, 1], [2, 1], [2, 2], [1, 3], [3, 1], [1, 4], [4, 1], [3, 2],
  [2, 4], [3, 3], [1, 5], [5, 1], [4, 2], [3, 4], [4, 3], [2, 5], [5, 2], [1, 6],
  [4, 4], [3, 5], [5, 3], [6, 2], [2, 6], [1, 7], [4, 5], [5, 4], [6, 3], [3, 6],
  [5, 5], [7, 2], [6, 4], [4, 6], [3, 7], [8, 2], [5, 6], [6, 5], [7, 4], [4, 7],
  [6, 6], [8, 4], [7, 5], [9, 3], [5, 8], [7, 7], [8, 6], [9, 5], [10, 6], [10, 10],
];

function buildMathChoices(answer: number, seedIdx: number): number[] {
  const candidates = new Set<number>([answer]);
  const offsets = seedIdx % 3 === 0 ? [-2, -1, 1, 2] : seedIdx % 3 === 1 ? [-1, 1, 2, 3] : [-2, 1, 2, 4];
  for (const off of offsets) {
    const val = answer + off;
    if (val > 0 && candidates.size < 4) {
      candidates.add(val);
    }
  }
  let bump = 1;
  while (candidates.size < 4) {
    candidates.add(answer + bump);
    bump++;
  }
  return Array.from(candidates).sort((a, b) => a - b);
}

const ADDITION_CHALLENGES: GameChallenge[] = ADDITION_PAIRS.map(([left, right], idx) => {
  const stage = idx + 1;
  const answer = left + right;
  const id =
    left === 1 && right === 2
      ? 'number-add-1-2'
      : left === 2 && right === 3
      ? 'number-add-2-3'
      : `add-${left}-${right}`;
  return {
    id,
    category: 'addition',
    type: 'math-quiz',
    promptAr: `المرحلة ${stage}: اجمع ${left} + ${right}`,
    promptEn: `Stage ${stage}: Add ${left} + ${right}`,
    mathLeft: left,
    mathRight: right,
    mathAnswer: answer,
    mathChoices: buildMathChoices(answer, idx),
    starsReward: answer >= 15 ? 9 : answer >= 10 ? 8 : 6,
  };
});

// =========================================================
// 50 UNIQUE SHADOW PUZZLES (ألغاز الظل — اعرف الشيء من ظله)
// =========================================================
const SHADOW_CATALOG: Array<{ subject: ArtworkSubject; ar: string; en: string }> = [
  { subject: 'lion', ar: 'أسد', en: 'Lion' },
  { subject: 'giraffe', ar: 'زرافة', en: 'Giraffe' },
  { subject: 'frog', ar: 'ضفدع', en: 'Frog' },
  { subject: 'fish', ar: 'سمكة', en: 'Fish' },
  { subject: 'cat', ar: 'قطة', en: 'Cat' },
  { subject: 'bird', ar: 'طائر', en: 'Bird' },
  { subject: 'rabbit', ar: 'أرنب', en: 'Rabbit' },
  { subject: 'butterfly', ar: 'فراشة', en: 'Butterfly' },
  { subject: 'turtle', ar: 'سلحفاة', en: 'Turtle' },
  { subject: 'rocket', ar: 'صاروخ', en: 'Rocket' },
  { subject: 'apple', ar: 'تفاحة', en: 'Apple' },
  { subject: 'car', ar: 'سيارة', en: 'Car' },
  { subject: 'tree', ar: 'شجرة', en: 'Tree' },
  { subject: 'moon', ar: 'قمر', en: 'Moon' },
  { subject: 'heart', ar: 'قلب', en: 'Heart' },
  { subject: 'star', ar: 'نجمة', en: 'Star' },
  { subject: 'sun', ar: 'شمس', en: 'Sun' },
  { subject: 'crown', ar: 'تاج', en: 'Crown' },
];

const OPTION_BG_COLORS = ['#28ACE4', '#13BF5B', '#EE56CB', '#F46C0D'];

function rotateOrder<T>(items: T[], shift: number): T[] {
  const n = items.length;
  const k = ((shift % n) + n) % n;
  return [...items.slice(k), ...items.slice(0, k)];
}

const SHADOW_PUZZLE_CHALLENGES: GameChallenge[] = (() => {
  const out: GameChallenge[] = [];
  const usedSignatures = new Set<string>();
  const n = SHADOW_CATALOG.length;

  for (let i = 0; i < 50; i++) {
    const targetIdx = i % n;
    const round = Math.floor(i / n);
    let d1 = (targetIdx + 1 + round * 3) % n;
    let d2 = (targetIdx + 5 + round * 4) % n;
    let d3 = (targetIdx + 9 + round * 5) % n;

    // Ensure 4 distinct items and globally unique (target + sorted distractors) signature
    const pickUnique = (): [number, number, number] => {
      for (let attempt = 0; attempt < 200; attempt++) {
        const c1 = (d1 + attempt) % n;
        const c2 = (d2 + attempt * 2) % n;
        const c3 = (d3 + attempt * 3 + Math.floor(attempt / 5)) % n;
        const set = new Set([targetIdx, c1, c2, c3]);
        if (set.size !== 4) continue;
        const sig = `${SHADOW_CATALOG[targetIdx].subject}|${[c1, c2, c3]
          .map((x) => SHADOW_CATALOG[x].subject)
          .sort()
          .join(',')}`;
        if (!usedSignatures.has(sig)) {
          usedSignatures.add(sig);
          return [c1, c2, c3];
        }
      }
      return [d1, d2, d3];
    };

    [d1, d2, d3] = pickUnique();
    const target = SHADOW_CATALOG[targetIdx];
    const rawOptions = [targetIdx, d1, d2, d3].map((catIdx, optIdx) => ({
      id: SHADOW_CATALOG[catIdx].subject,
      subject: SHADOW_CATALOG[catIdx].subject,
      labelAr: SHADOW_CATALOG[catIdx].ar,
      labelEn: SHADOW_CATALOG[catIdx].en,
      bgColor: OPTION_BG_COLORS[(optIdx + i) % OPTION_BG_COLORS.length],
    }));

    out.push({
      id: i === 0 ? 'animal-lion-shadow' : `shadow-stage-${i + 1}-${target.subject}`,
      category: 'animals',
      type: 'shadow-match',
      promptAr: `المرحلة ${i + 1}: اعرف الشيء من ظله`,
      promptEn: `Stage ${i + 1}: Guess from its shadow`,
      shadowSubject: target.subject,
      shadowOptions: rotateOrder(rawOptions, i),
      correctOptionId: target.subject,
      starsReward: i >= 35 ? 9 : i >= 15 ? 7 : 6,
    });
  }
  return out;
})();

// =========================================================
// 50 UNIQUE MEMORY MATCH STAGES (لعبة الذاكرة)
// =========================================================
const MEMORY_CHALLENGES: GameChallenge[] = (() => {
  const subjects = SHADOW_CATALOG.map((c) => c.subject);
  const n = subjects.length;
  const used = new Set<string>();
  const out: GameChallenge[] = [];

  const pushUniqueDeck = (
    size: number,
    seed: number,
    previewMs: number,
    mismatchDelayMs: number
  ) => {
    for (let step = 0; step < 5000; step++) {
      const idxSet = new Set<number>();
      let cursor = (seed * 7 + step * 3) % n;
      let hop = 1 + ((seed + step) % 5);
      while (idxSet.size < size) {
        idxSet.add(cursor);
        cursor = (cursor + hop) % n;
        hop = (hop % 7) + 1;
      }
      const list = Array.from(idxSet).map((idx) => subjects[idx]);
      const sig = [...list].sort().join(',');
      if (!used.has(sig)) {
        used.add(sig);
        const stageNum = out.length + 1;
        out.push({
          id: `memory-stage-${stageNum}`,
          category: 'memory',
          type: 'memory-match',
          promptAr:
            size === 2
              ? `المرحلة ${stageNum}: طابق زوجَين (4 مربعات)`
              : size === 3
              ? `المرحلة ${stageNum}: طابق 3 أزواج (6 مربعات)`
              : `المرحلة ${stageNum}: طابق 4 أزواج (8 مربعات)`,
          promptEn: `Stage ${stageNum}: Match ${size} pairs (${size * 2} cards)`,
          memorySubjects: list,
          memoryPreviewMs: previewMs,
          memoryMismatchDelayMs: mismatchDelayMs,
          starsReward: size === 4 ? 10 : size === 3 ? 8 : 6,
        });
        return;
      }
    }
  };

  // Progressive: Stages 1-10 (4 cards), Stages 11-28 (6 cards + flash preview), Stages 29-50 (8 cards + flash preview)
  for (let i = 0; i < 10; i++) pushUniqueDeck(2, i + 1, 0, 650);
  for (let i = 0; i < 18; i++) pushUniqueDeck(3, i + 25, 1500, 540);
  for (let i = 0; i < 22; i++) pushUniqueDeck(4, i + 60, 2000, 450);
  return out;
})();

// =========================================================
// 50 UNIQUE COLOR CHALLENGE STAGES (تحدي الألوان)
// =========================================================
const COLOR_PALETTE_FULL = [
  { id: 'pink', hex: '#EE56CB', labelAr: 'وردي', labelEn: 'Pink' },
  { id: 'blue', hex: '#28ACE4', labelAr: 'أزرق', labelEn: 'Blue' },
  { id: 'green', hex: '#13BF5B', labelAr: 'أخضر', labelEn: 'Green' },
  { id: 'orange', hex: '#F46C0D', labelAr: 'برتقالي', labelEn: 'Orange' },
  { id: 'yellow', hex: '#FACC13', labelAr: 'أصفر', labelEn: 'Yellow' },
  { id: 'purple', hex: '#8B5CF6', labelAr: 'بنفسجي', labelEn: 'Purple' },
  { id: 'red', hex: '#EF4444', labelAr: 'أحمر', labelEn: 'Red' },
  { id: 'teal', hex: '#14B8A6', labelAr: 'فيروزي', labelEn: 'Teal' },
  { id: 'brown', hex: '#92400E', labelAr: 'بني', labelEn: 'Brown' },
  { id: 'indigo', hex: '#3730A3', labelAr: 'نيلي', labelEn: 'Indigo' },
  { id: 'lime', hex: '#84CC16', labelAr: 'ليموني', labelEn: 'Lime' },
  { id: 'slate', hex: '#64748B', labelAr: 'رمادي', labelEn: 'Gray' },
];

const COLOR_PROMPTS_AR = ['أين النجمة بلون', 'اختر النجمة باللون', 'التقط اللون'];

const COLOR_CHALLENGES: GameChallenge[] = (() => {
  const n = COLOR_PALETTE_FULL.length;
  const used = new Set<string>();
  const out: GameChallenge[] = [];

  for (let i = 0; i < 50; i++) {
    const targetIdx = i % n;
    let d1 = 0;
    let d2 = 1;
    let d3 = 2;

    for (let attempt = 0; attempt < 500; attempt++) {
      const c1 = (targetIdx + 1 + i + attempt) % n;
      const c2 = (targetIdx + 3 + i * 2 + attempt * 2) % n;
      const c3 = (targetIdx + 6 + attempt * 3 + Math.floor(i / 4)) % n;
      const set = new Set([targetIdx, c1, c2, c3]);
      if (set.size !== 4) continue;
      const sig = `${COLOR_PALETTE_FULL[targetIdx].id}|${[c1, c2, c3]
        .map((x) => COLOR_PALETTE_FULL[x].id)
        .sort()
        .join(',')}`;
      if (!used.has(sig)) {
        used.add(sig);
        d1 = c1;
        d2 = c2;
        d3 = c3;
        break;
      }
    }

    const target = COLOR_PALETTE_FULL[targetIdx];
    const options = rotateOrder(
      [COLOR_PALETTE_FULL[targetIdx], COLOR_PALETTE_FULL[d1], COLOR_PALETTE_FULL[d2], COLOR_PALETTE_FULL[d3]],
      i
    );
    const phraseAr = COLOR_PROMPTS_AR[i % COLOR_PROMPTS_AR.length];

    out.push({
      id: `color-stage-${i + 1}`,
      category: 'colors',
      type: 'color-match',
      promptAr: `المرحلة ${i + 1}: ${phraseAr} ${target.labelAr}`,
      promptEn: `Stage ${i + 1}: Pick the ${target.labelEn} star`,
      targetColorId: target.id,
      targetColorNameAr: target.labelAr,
      targetColorNameEn: target.labelEn,
      colorOptions: options,
      starsReward: i >= 30 ? 8 : 6,
    });
  }
  return out;
})();

export const CHALLENGES: GameChallenge[] = [
  // =========================================================
  // LETTERS (ALL 28 Arabic alphabet letters)
  // =========================================================
  {
    id: 'letter-alif-trace',
    category: 'letters',
    type: 'trace-letter',
    promptAr: 'المرحلة 1: تتبّع حرف الألف',
    promptEn: 'Stage 1: Trace letter Alif (أ)',
    traceChar: 'أ',
    traceWordAr: 'أرنب',
    traceWordEn: 'Rabbit',
    starsReward: 5,
  },
  {
    id: 'letter-ba-trace',
    category: 'letters',
    type: 'trace-letter',
    promptAr: 'المرحلة 2: تتبّع حرف الباء',
    promptEn: 'Stage 2: Trace letter Baa (ب)',
    traceChar: 'ب',
    traceWordAr: 'بَطّة',
    traceWordEn: 'Duck',
    starsReward: 5,
  },
  {
    id: 'letter-ta-trace',
    category: 'letters',
    type: 'trace-letter',
    promptAr: 'المرحلة 3: تتبّع حرف التاء',
    promptEn: 'Stage 3: Trace letter Taa (ت)',
    traceChar: 'ت',
    traceWordAr: 'تُفاحة',
    traceWordEn: 'Apple',
    starsReward: 5,
  },
  {
    id: 'letter-tha-trace',
    category: 'letters',
    type: 'trace-letter',
    promptAr: 'المرحلة 4: تتبّع حرف الثاء',
    promptEn: 'Stage 4: Trace letter Thaa (ث)',
    traceChar: 'ث',
    traceWordAr: 'ثَعلب',
    traceWordEn: 'Fox',
    starsReward: 5,
  },
  {
    id: 'letter-jeem-trace',
    category: 'letters',
    type: 'trace-letter',
    promptAr: 'المرحلة 5: تتبّع حرف الجيم',
    promptEn: 'Stage 5: Trace letter Jeem (ج)',
    traceChar: 'ج',
    traceWordAr: 'جَمل',
    traceWordEn: 'Camel',
    starsReward: 6,
  },
  {
    id: 'letter-haa-trace',
    category: 'letters',
    type: 'trace-letter',
    promptAr: 'المرحلة 6: تتبّع حرف الحاء',
    promptEn: 'Stage 6: Trace letter Haa (ح)',
    traceChar: 'ح',
    traceWordAr: 'حِصان',
    traceWordEn: 'Horse',
    starsReward: 5,
  },
  {
    id: 'letter-khaa-trace',
    category: 'letters',
    type: 'trace-letter',
    promptAr: 'المرحلة 7: تتبّع حرف الخاء',
    promptEn: 'Stage 7: Trace letter Khaa (خ)',
    traceChar: 'خ',
    traceWordAr: 'خَروف',
    traceWordEn: 'Sheep',
    starsReward: 5,
  },
  {
    id: 'letter-dal-trace',
    category: 'letters',
    type: 'trace-letter',
    promptAr: 'المرحلة 8: تتبّع حرف الدال',
    promptEn: 'Stage 8: Trace letter Dal (د)',
    traceChar: 'د',
    traceWordAr: 'دُب',
    traceWordEn: 'Bear',
    starsReward: 5,
  },
  {
    id: 'letter-thal-trace',
    category: 'letters',
    type: 'trace-letter',
    promptAr: 'المرحلة 9: تتبّع حرف الذال',
    promptEn: 'Stage 9: Trace letter Thal (ذ)',
    traceChar: 'ذ',
    traceWordAr: 'ذُرَة',
    traceWordEn: 'Corn',
    starsReward: 5,
  },
  {
    id: 'letter-ra-trace',
    category: 'letters',
    type: 'trace-letter',
    promptAr: 'المرحلة 10: تتبّع حرف الراء',
    promptEn: 'Stage 10: Trace letter Raa (ر)',
    traceChar: 'ر',
    traceWordAr: 'رُمان',
    traceWordEn: 'Pomegranate',
    starsReward: 5,
  },
  {
    id: 'letter-zay-trace',
    category: 'letters',
    type: 'trace-letter',
    promptAr: 'المرحلة 11: تتبّع حرف الزاي',
    promptEn: 'Stage 11: Trace letter Zay (ز)',
    traceChar: 'ز',
    traceWordAr: 'زَهرة',
    traceWordEn: 'Flower',
    starsReward: 5,
  },
  {
    id: 'letter-seen-trace',
    category: 'letters',
    type: 'trace-letter',
    promptAr: 'المرحلة 12: تتبّع حرف السين',
    promptEn: 'Stage 12: Trace letter Seen (س)',
    traceChar: 'س',
    traceWordAr: 'سَحابة',
    traceWordEn: 'Cloud',
    starsReward: 6,
  },
  {
    id: 'letter-sheen-trace',
    category: 'letters',
    type: 'trace-letter',
    promptAr: 'المرحلة 13: تتبّع حرف الشين',
    promptEn: 'Stage 13: Trace letter Sheen (ش)',
    traceChar: 'ش',
    traceWordAr: 'شَمس',
    traceWordEn: 'Sun',
    starsReward: 6,
  },
  {
    id: 'letter-sad-trace',
    category: 'letters',
    type: 'trace-letter',
    promptAr: 'المرحلة 14: تتبّع حرف الصاد',
    promptEn: 'Stage 14: Trace letter Sad (ص)',
    traceChar: 'ص',
    traceWordAr: 'صَقر',
    traceWordEn: 'Falcon',
    starsReward: 6,
  },
  {
    id: 'letter-dad-trace',
    category: 'letters',
    type: 'trace-letter',
    promptAr: 'المرحلة 15: تتبّع حرف الضاد',
    promptEn: 'Stage 15: Trace letter Dad (ض)',
    traceChar: 'ض',
    traceWordAr: 'ضِفدع',
    traceWordEn: 'Frog',
    starsReward: 6,
  },
  {
    id: 'letter-taa-heavy-trace',
    category: 'letters',
    type: 'trace-letter',
    promptAr: 'المرحلة 16: تتبّع حرف الطاء',
    promptEn: 'Stage 16: Trace letter Taa (ط)',
    traceChar: 'ط',
    traceWordAr: 'طَائرة',
    traceWordEn: 'Airplane',
    starsReward: 6,
  },
  {
    id: 'letter-zaa-heavy-trace',
    category: 'letters',
    type: 'trace-letter',
    promptAr: 'المرحلة 17: تتبّع حرف الظاء',
    promptEn: 'Stage 17: Trace letter Zaa (ظ)',
    traceChar: 'ظ',
    traceWordAr: 'ظَرف',
    traceWordEn: 'Envelope',
    starsReward: 6,
  },
  {
    id: 'letter-ain-trace',
    category: 'letters',
    type: 'trace-letter',
    promptAr: 'المرحلة 18: تتبّع حرف العين',
    promptEn: 'Stage 18: Trace letter Ain (ع)',
    traceChar: 'ع',
    traceWordAr: 'عَسل',
    traceWordEn: 'Honey',
    starsReward: 6,
  },
  {
    id: 'letter-ghain-trace',
    category: 'letters',
    type: 'trace-letter',
    promptAr: 'المرحلة 19: تتبّع حرف الغين',
    promptEn: 'Stage 19: Trace letter Ghain (غ)',
    traceChar: 'غ',
    traceWordAr: 'غَزال',
    traceWordEn: 'Gazelle',
    starsReward: 6,
  },
  {
    id: 'letter-fa-trace',
    category: 'letters',
    type: 'trace-letter',
    promptAr: 'المرحلة 20: تتبّع حرف الفاء',
    promptEn: 'Stage 20: Trace letter Faa (ف)',
    traceChar: 'ف',
    traceWordAr: 'فَراشة',
    traceWordEn: 'Butterfly',
    starsReward: 6,
  },
  {
    id: 'letter-qaf-trace',
    category: 'letters',
    type: 'trace-letter',
    promptAr: 'المرحلة 21: تتبّع حرف القاف',
    promptEn: 'Stage 21: Trace letter Qaf (ق)',
    traceChar: 'ق',
    traceWordAr: 'قَلم',
    traceWordEn: 'Pencil',
    starsReward: 6,
  },
  {
    id: 'letter-kaf-trace',
    category: 'letters',
    type: 'trace-letter',
    promptAr: 'المرحلة 22: تتبّع حرف الكاف',
    promptEn: 'Stage 22: Trace letter Kaf (ك)',
    traceChar: 'ك',
    traceWordAr: 'كِتاب',
    traceWordEn: 'Book',
    starsReward: 6,
  },
  {
    id: 'letter-lam-trace',
    category: 'letters',
    type: 'trace-letter',
    promptAr: 'المرحلة 23: تتبّع حرف اللام',
    promptEn: 'Stage 23: Trace letter Lam (ل)',
    traceChar: 'ل',
    traceWordAr: 'لَيمون',
    traceWordEn: 'Lemon',
    starsReward: 6,
  },
  {
    id: 'letter-meem-trace',
    category: 'letters',
    type: 'trace-letter',
    promptAr: 'المرحلة 24: تتبّع حرف الميم',
    promptEn: 'Stage 24: Trace letter Meem (م)',
    traceChar: 'م',
    traceWordAr: 'مَجرة',
    traceWordEn: 'Galaxy',
    starsReward: 6,
  },
  {
    id: 'letter-noon-trace',
    category: 'letters',
    type: 'trace-letter',
    promptAr: 'المرحلة 25: تتبّع حرف النون',
    promptEn: 'Stage 25: Trace letter Noon (ن)',
    traceChar: 'ن',
    traceWordAr: 'نَجمة',
    traceWordEn: 'Star',
    starsReward: 6,
  },
  {
    id: 'letter-ha-trace',
    category: 'letters',
    type: 'trace-letter',
    promptAr: 'المرحلة 26: تتبّع حرف الهاء',
    promptEn: 'Stage 26: Trace letter Ha (ه)',
    traceChar: 'ه',
    traceWordAr: 'هِلال',
    traceWordEn: 'Crescent',
    starsReward: 6,
  },
  {
    id: 'letter-waw-trace',
    category: 'letters',
    type: 'trace-letter',
    promptAr: 'المرحلة 27: تتبّع حرف الواو',
    promptEn: 'Stage 27: Trace letter Waw (و)',
    traceChar: 'و',
    traceWordAr: 'وَردة',
    traceWordEn: 'Rose',
    starsReward: 6,
  },
  {
    id: 'letter-ya-trace',
    category: 'letters',
    type: 'trace-letter',
    promptAr: 'المرحلة 28: تتبّع حرف الياء',
    promptEn: 'Stage 28: Trace letter Ya (ي)',
    traceChar: 'ي',
    traceWordAr: 'يَد',
    traceWordEn: 'Hand',
    starsReward: 6,
  },

  // =========================================================
  // NUMBERS (100 UNIQUE tracing stages: 1 -> 100)
  // =========================================================
  ...NUMBER_TRACE_CHALLENGES,

  // =========================================================
  // ADDITION CHALLENGE (50 UNIQUE addition examples)
  // =========================================================
  ...ADDITION_CHALLENGES,

  // =========================================================
  // SHADOW PUZZLES (50 UNIQUE silhouette puzzles — ألغاز الظل)
  // =========================================================
  ...SHADOW_PUZZLE_CHALLENGES,

  // =========================================================
  // MEMORY MATCH (50 UNIQUE progressive decks — لعبة الذاكرة)
  // =========================================================
  ...MEMORY_CHALLENGES,

  // =========================================================
  // COLOR CHALLENGE (50 UNIQUE stages — تحدي الألوان)
  // =========================================================
  ...COLOR_CHALLENGES,
];

export const TROPHIES: TrophyDefinition[] = [
  {
    id: 'first-star',
    titleAr: 'نجم البداية',
    titleEn: 'Starter Star',
    descriptionAr: 'أكمل أول مرحلة تعليمية في مجرة',
    descriptionEn: 'Finish your first stage in Majarra',
    requiredStars: 5,
    color: 'blue',
  },
  {
    id: 'explorer-gold',
    titleAr: 'مستكشف المجرة',
    titleEn: 'Galaxy Explorer',
    descriptionAr: 'اجمع 15 نجمة من الكواكب المختلفة',
    descriptionEn: 'Collect 15 stars across planets',
    requiredStars: 15,
    color: 'yellow',
  },
  {
    id: 'pink-genius',
    titleAr: 'عبقري مجرة',
    titleEn: 'Majarra Genius',
    descriptionAr: 'اجمع 40 نجمة متألقة',
    descriptionEn: 'Collect 40 shining stars',
    requiredStars: 40,
    color: 'pink',
  },
  {
    id: 'letter-hero',
    titleAr: 'بطل الحروف',
    titleEn: 'Letter Hero',
    descriptionAr: 'أكمل 3 مراحل في قسم الحروف',
    descriptionEn: 'Complete 3 stages in Arabic Letters',
    requiredStars: 15,
    color: 'green',
    category: 'letters',
    requiredCategoryCount: 3,
  },
  {
    id: 'animal-friend',
    titleAr: 'بطل ألغاز الظل',
    titleEn: 'Shadow Master',
    descriptionAr: 'أكمل 3 مراحل في ألغاز الظل',
    descriptionEn: 'Complete 3 stages in Shadow Puzzles',
    requiredStars: 18,
    color: 'orange',
    category: 'animals',
    requiredCategoryCount: 3,
  },
];

export const AGE_OPTIONS = [3, 4, 5, 6, 7, 8];
