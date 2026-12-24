import test from 'node:test';
import assert from 'node:assert/strict';
import { CHALLENGES, TROPHIES, WORLD_ACTIVITIES } from '../data/madarData';
import {
  buildMemoryDeck,
  checkWordAnswer,
  createInitialProgress,
  deterministicShuffle,
  getChallengesByCategory,
  getCategoryProgressPercent,
  getNextDailyMissions,
  getOverallCompletionPercent,
  getUnlockedTrophies,
  isStageUnlocked,
  recordGameCompletion,
  validateChildProfile,
} from './gameLogic';

test('validateChildProfile rejects empty names and invalid ages', () => {
  const emptyName = validateChildProfile({ name: '   ', age: 5, avatar: 'boy' });
  assert.equal(emptyName.valid, false);
  assert.equal(emptyName.error, 'name_required');

  const badAge = validateChildProfile({ name: 'عمر', age: 15, avatar: 'boy' });
  assert.equal(badAge.valid, false);
  assert.equal(badAge.error, 'age_invalid');

  const ok = validateChildProfile({ name: '  سارة  ', age: 6, avatar: 'girl' });
  assert.equal(ok.valid, true);
  assert.equal(ok.profile?.name, 'سارة');
  assert.equal(ok.profile?.age, 6);
  assert.equal(ok.profile?.avatar, 'girl');
});

test('recordGameCompletion awards full stars once and unlocks starter trophy', () => {
  const initial = createInitialProgress();
  const traceJeem = CHALLENGES.find((c) => c.id === 'letter-jeem-trace')!;

  const firstRun = recordGameCompletion(initial, traceJeem);
  assert.equal(firstRun.isFirstTime, true);
  assert.equal(firstRun.starsAwarded, traceJeem.starsReward);
  assert.equal(firstRun.next.totalStars, traceJeem.starsReward);
  assert.equal(firstRun.next.categoryCompleted.letters, 1);
  assert.ok(firstRun.newlyUnlocked.some((t) => t.id === 'first-star'));

  const secondRun = recordGameCompletion(firstRun.next, traceJeem);
  assert.equal(secondRun.isFirstTime, false);
  assert.equal(secondRun.starsAwarded, 3);
  assert.equal(secondRun.next.totalStars, traceJeem.starsReward + 3);
  assert.equal(secondRun.next.categoryCompleted.letters, 1);
});

test('getUnlockedTrophies unlocks category-specific letter hero trophy', () => {
  let state = createInitialProgress();
  const letterGames = CHALLENGES.filter((c) => c.category === 'letters').slice(0, 3);
  for (const game of letterGames) {
    state = recordGameCompletion(state, game).next;
  }
  const unlocked = getUnlockedTrophies(state);
  assert.ok(unlocked.some((t) => t.id === 'letter-hero'));
  assert.equal(TROPHIES.length >= 5, true);
});

test('checkWordAnswer verifies exact Arabic letter sequence', () => {
  assert.equal(checkWordAnswer(['ض', 'ف', 'د', 'ع'], ['ض', 'ف', 'د', 'ع']), true);
  assert.equal(checkWordAnswer(['ض', 'د', 'ف', 'ع'], ['ض', 'ف', 'د', 'ع']), false);
  assert.equal(checkWordAnswer(['ض', 'ف'], ['ض', 'ف', 'د', 'ع']), false);
});

test('deterministicShuffle preserves items and is repeatable', () => {
  const letters = ['ض', 'ف', 'د', 'ع', 'ب', 'م'];
  const first = deterministicShuffle(letters, 'animal-frog-spell');
  const second = deterministicShuffle(letters, 'animal-frog-spell');
  assert.deepEqual(first, second);
  assert.deepEqual([...first].sort(), [...letters].sort());
});

test('progress percentages compute accurately within 0..100', () => {
  let state = createInitialProgress();
  assert.equal(getCategoryProgressPercent(state, 'letters'), 0);
  assert.equal(getOverallCompletionPercent(state), 0);

  const traceJeem = CHALLENGES.find((c) => c.id === 'letter-jeem-trace')!;
  const traceAlif = CHALLENGES.find((c) => c.id === 'letter-alif-trace')!;
  state = recordGameCompletion(state, traceJeem).next;
  assert.equal(getCategoryProgressPercent(state, 'letters'), 4);
  state = recordGameCompletion(state, traceAlif).next;
  assert.equal(getOverallCompletionPercent(state) > 0, true);
});

test('buildMemoryDeck creates matched pairs deterministically', () => {
  const deckA = buildMemoryDeck(['frog', 'giraffe', 'fish'], 'shapes-memory-animals');
  const deckB = buildMemoryDeck(['frog', 'giraffe', 'fish'], 'shapes-memory-animals');
  assert.equal(deckA.length, 6);
  assert.deepEqual(deckA, deckB);
  for (const subject of ['frog', 'giraffe', 'fish']) {
    assert.equal(deckA.filter((c) => c.subject === subject).length, 2);
  }
});

test('Knowledge Planet has 3 education sections and Fun Planet has 3 game sections (no Shapes Map)', () => {
  const knowledge = WORLD_ACTIVITIES.filter((a) => a.world === 'games');
  const fun = WORLD_ACTIVITIES.filter((a) => a.world === 'stories');
  assert.equal(knowledge.length, 3);
  assert.equal(fun.length, 3);
  assert.equal(knowledge.some((a) => a.id === 'gw-trace-jeem'), false);
  assert.equal(fun.some((a) => a.id === 'bw-stages'), false);
  assert.deepEqual(
    knowledge.map((a) => a.category),
    ['letters', 'numbers', 'addition']
  );
  assert.deepEqual(
    fun.map((a) => a.category),
    ['animals', 'memory', 'colors']
  );
  const funIds = fun.map((a) => a.gameId);
  for (const k of knowledge) {
    assert.equal(funIds.includes(k.gameId), false, `Expected ${k.gameId} to be unique to Knowledge Planet`);
  }
});

test('all 6 categories contain exact progressive stages (28, 100, 50, 50, 50, 50)', () => {
  const initial = createInitialProgress();
  const expectedCounts = {
    letters: 28,
    numbers: 100,
    addition: 50,
    animals: 50,
    memory: 50,
    colors: 50,
  } as const;

  for (const cat of ['letters', 'numbers', 'addition', 'animals', 'memory', 'colors'] as const) {
    const stages = getChallengesByCategory(cat);
    assert.equal(stages.length, expectedCounts[cat], `Expected ${expectedCounts[cat]} stages in ${cat}`);
    assert.equal(isStageUnlocked(initial, cat, 0), true);
    assert.equal(isStageUnlocked(initial, cat, 1), false);
    const afterStage1 = recordGameCompletion(initial, stages[0]).next;
    assert.equal(isStageUnlocked(afterStage1, cat, 1), true);
    assert.equal(isStageUnlocked(afterStage1, cat, 2), false);
  }

  const arabicAlphabet = [
    'أ', 'ب', 'ت', 'ث', 'ج', 'ح', 'خ', 'د', 'ذ', 'ر', 'ز', 'س', 'ش', 'ص',
    'ض', 'ط', 'ظ', 'ع', 'غ', 'ف', 'ق', 'ك', 'ل', 'م', 'ن', 'ه', 'و', 'ي',
  ];
  const tracedLetters = getChallengesByCategory('letters')
    .filter((c) => c.type === 'trace-letter')
    .map((c) => c.traceChar);
  assert.equal(tracedLetters.length, 28);
  assert.deepEqual(tracedLetters, arabicAlphabet);
  assert.equal(CHALLENGES.some((c) => c.id === 'letter-moon-word'), false);

  const tracedNumbers = getChallengesByCategory('numbers').map((c) => Number(c.traceChar));
  assert.deepEqual(tracedNumbers, Array.from({ length: 100 }, (_, i) => i + 1));

  const additions = getChallengesByCategory('addition');
  for (const a of additions) {
    assert.equal(a.type, 'math-quiz');
    assert.equal(a.mathAnswer, (a.mathLeft ?? 0) + (a.mathRight ?? 0));
    assert.equal(a.mathChoices?.length, 4);
    assert.equal(new Set(a.mathChoices).size, 4);
    assert.ok(a.mathChoices?.includes(a.mathAnswer!));
  }

  const shadows = getChallengesByCategory('animals');
  assert.equal(shadows.length, 50);
  for (const s of shadows) {
    assert.equal(s.type, 'shadow-match');
    assert.equal(s.shadowOptions?.length, 4);
    assert.equal(new Set(s.shadowOptions?.map((o) => o.subject)).size, 4);
    assert.ok(s.shadowOptions?.some((o) => o.id === s.correctOptionId));
  }

  const memories = getChallengesByCategory('memory');
  assert.equal(memories.length, 50);
  memories.forEach((m, idx) => {
    assert.equal(m.type, 'memory-match');
    assert.equal(new Set(m.memorySubjects).size, m.memorySubjects?.length);
    if (idx < 10) {
      assert.equal(m.memorySubjects?.length, 2, `Stage ${idx + 1} should have 4 cards (2 pairs)`);
      assert.equal(m.memoryPreviewMs, 0);
      assert.equal(m.memoryMismatchDelayMs, 650);
    } else if (idx < 28) {
      assert.equal(m.memorySubjects?.length, 3, `Stage ${idx + 1} should have 6 cards (3 pairs)`);
      assert.equal(m.memoryPreviewMs, 1500);
      assert.equal(m.memoryMismatchDelayMs, 540);
    } else {
      assert.equal(m.memorySubjects?.length, 4, `Stage ${idx + 1} should have 8 cards (4 pairs)`);
      assert.equal(m.memoryPreviewMs, 2000);
      assert.equal(m.memoryMismatchDelayMs, 450);
    }
  });

  const colors = getChallengesByCategory('colors');
  assert.equal(colors.length, 50);
  for (const c of colors) {
    assert.equal(c.type, 'color-match');
    assert.equal(c.colorOptions?.length, 4);
    assert.equal(new Set(c.colorOptions?.map((o) => o.id)).size, 4);
    assert.ok(c.colorOptions?.some((o) => o.id === c.targetColorId));
  }
});

test('ZERO duplicate games or content payloads exist across all 328 stages', () => {
  assert.equal(CHALLENGES.length, 328);
  const seenIds = new Set<string>();
  const seenFingerprints = new Set<string>();

  for (const c of CHALLENGES) {
    assert.equal(seenIds.has(c.id), false, `Duplicate challenge ID: ${c.id}`);
    seenIds.add(c.id);

    const fingerprint = (() => {
      switch (c.type) {
        case 'trace-letter':
        case 'trace-number':
          return `${c.type}:${c.traceChar}`;
        case 'word-builder':
          return `${c.type}:${c.targetWordAr}`;
        case 'shadow-match':
          return `${c.type}:${c.shadowSubject}|${(c.shadowOptions ?? []).map((o) => o.subject).sort().join(',')}`;
        case 'count-shapes':
          return `${c.type}:${c.countTarget}:${c.shapeColor}`;
        case 'color-match':
          return `${c.type}:${c.targetColorId}|${(c.colorOptions ?? []).map((o) => o.id).sort().join(',')}`;
        case 'memory-match':
          return `${c.type}:${(c.memorySubjects ?? []).slice().sort().join(',')}`;
        case 'math-quiz':
          return `${c.type}:${c.mathLeft}+${c.mathRight}`;
      }
    })();

    assert.equal(
      seenFingerprints.has(fingerprint),
      false,
      `Duplicate game content detected: ${fingerprint} (${c.id})`
    );
    seenFingerprints.add(fingerprint);
  }
});

test('getNextDailyMissions picks the exact next uncompleted stage in order for every category', () => {
  const initial = createInitialProgress();
  const initialMissions = getNextDailyMissions(initial);

  assert.deepEqual(
    initialMissions.map((m) => m.category),
    ['letters', 'numbers', 'addition', 'animals', 'memory', 'colors']
  );
  assert.deepEqual(
    initialMissions.map((m) => m.stageNumber),
    [1, 1, 1, 1, 1, 1]
  );
  assert.deepEqual(
    initialMissions.map((m) => m.gameId),
    [
      'letter-alif-trace',
      'number-one-trace',
      'number-add-1-2',
      'animal-lion-shadow',
      'memory-stage-1',
      'color-stage-1',
    ]
  );
  assert.equal(initialMissions.every((m) => !m.completed), true);

  // Advance letters (3 stages), addition (2 stages), and memory (10 stages -> stage 11!)
  let progressed = initial;
  for (const ch of [
    ...getChallengesByCategory('letters').slice(0, 3),
    ...getChallengesByCategory('addition').slice(0, 2),
    ...getChallengesByCategory('memory').slice(0, 10),
  ]) {
    progressed = recordGameCompletion(progressed, ch).next;
  }

  const nextMissions = getNextDailyMissions(progressed);
  const byCat = Object.fromEntries(nextMissions.map((m) => [m.category, m]));

  assert.equal(byCat.letters.stageNumber, 4);
  assert.equal(byCat.letters.gameId, 'letter-tha-trace');
  assert.equal(byCat.letters.completed, false);

  assert.equal(byCat.numbers.stageNumber, 1);
  assert.equal(byCat.numbers.gameId, 'number-one-trace');

  assert.equal(byCat.addition.stageNumber, 3);
  assert.equal(byCat.addition.gameId, 'add-1-1');

  assert.equal(byCat.animals.stageNumber, 1);
  assert.equal(byCat.animals.gameId, 'animal-lion-shadow');

  assert.equal(byCat.memory.stageNumber, 11);
  assert.equal(byCat.memory.gameId, 'memory-stage-11');
  assert.equal(byCat.memory.titleAr.includes('6 مربعات'), true);

  assert.equal(byCat.colors.stageNumber, 1);

  // Completing all 28 letters marks only letters mission as completed
  let allLetters = progressed;
  for (const ch of getChallengesByCategory('letters')) {
    allLetters = recordGameCompletion(allLetters, ch).next;
  }
  const completedLetterMission = getNextDailyMissions(allLetters).find((m) => m.category === 'letters')!;
  assert.equal(completedLetterMission.completed, true);
  assert.equal(completedLetterMission.stageNumber, 28);
});
