import { CATEGORIES, CHALLENGES, TROPHIES } from '../data/madarData';
import {
  ArtworkSubject,
  CategoryId,
  ChildProfile,
  GameChallenge,
  MadarProgress,
  TrophyDefinition,
} from '../types/madar';

export const STORAGE_KEY = 'madar_kids_progress_v1';

const CHALLENGE_MAP = new Map<string, GameChallenge>(
  CHALLENGES.map((challenge) => [challenge.id, challenge])
);

const CATEGORY_META_MAP = new Map(CATEGORIES.map((cat) => [cat.id, cat]));

const CHALLENGES_BY_CATEGORY: Record<CategoryId, GameChallenge[]> = {
  letters: [],
  numbers: [],
  addition: [],
  animals: [],
  memory: [],
  colors: [],
};

for (const challenge of CHALLENGES) {
  CHALLENGES_BY_CATEGORY[challenge.category]?.push(challenge);
}

export function getChallengeById(id: string): GameChallenge | undefined {
  return CHALLENGE_MAP.get(id);
}

export function createInitialProgress(): MadarProgress {
  return {
    profile: null,
    totalStars: 0,
    streakDays: 1,
    completedGameIds: [],
    categoryCompleted: {
      letters: 0,
      numbers: 0,
      addition: 0,
      animals: 0,
      memory: 0,
      colors: 0,
    },
    soundEnabled: true,
    language: 'ar',
  };
}

export function validateChildProfile(input: {
  name: string;
  age: number;
  avatar: 'boy' | 'girl';
}): { valid: boolean; error?: 'name_required' | 'age_invalid'; profile?: ChildProfile } {
  const trimmed = input.name.trim();
  if (trimmed.length === 0) {
    return { valid: false, error: 'name_required' };
  }
  if (!Number.isInteger(input.age) || input.age < 3 || input.age > 10) {
    return { valid: false, error: 'age_invalid' };
  }
  return {
    valid: true,
    profile: {
      name: trimmed.slice(0, 24),
      age: input.age,
      avatar: input.avatar,
    },
  };
}

export function recordGameCompletion(
  current: MadarProgress,
  challenge: GameChallenge
): { next: MadarProgress; starsAwarded: number; isFirstTime: boolean; newlyUnlocked: TrophyDefinition[] } {
  const alreadyCompleted = current.completedGameIds.includes(challenge.id);
  const starsAwarded = alreadyCompleted ? Math.max(2, Math.floor(challenge.starsReward / 2)) : challenge.starsReward;

  const prevUnlockedIds = new Set(getUnlockedTrophies(current).map((t) => t.id));

  const nextCategoryCompleted: Record<CategoryId, number> = { ...current.categoryCompleted };
  if (!alreadyCompleted) {
    nextCategoryCompleted[challenge.category] = (nextCategoryCompleted[challenge.category] || 0) + 1;
  }

  const next: MadarProgress = {
    ...current,
    totalStars: current.totalStars + starsAwarded,
    completedGameIds: alreadyCompleted
      ? current.completedGameIds
      : [...current.completedGameIds, challenge.id],
    categoryCompleted: nextCategoryCompleted,
  };

  const newlyUnlocked = getUnlockedTrophies(next).filter((t) => !prevUnlockedIds.has(t.id));

  return {
    next,
    starsAwarded,
    isFirstTime: !alreadyCompleted,
    newlyUnlocked,
  };
}

export function getUnlockedTrophies(progress: MadarProgress): TrophyDefinition[] {
  return TROPHIES.filter((trophy) => {
    if (trophy.category && trophy.requiredCategoryCount) {
      return (progress.categoryCompleted[trophy.category] || 0) >= trophy.requiredCategoryCount;
    }
    return progress.totalStars >= trophy.requiredStars;
  });
}

export function isTrophyUnlocked(progress: MadarProgress, trophy: TrophyDefinition): boolean {
  if (trophy.category && trophy.requiredCategoryCount) {
    return (progress.categoryCompleted[trophy.category] || 0) >= trophy.requiredCategoryCount;
  }
  return progress.totalStars >= trophy.requiredStars;
}

export function getCategoryProgressPercent(progress: MadarProgress, categoryId: CategoryId): number {
  const meta = CATEGORY_META_MAP.get(categoryId);
  if (!meta || meta.totalLevels === 0) return 0;
  const done = Math.min(progress.categoryCompleted[categoryId] || 0, meta.totalLevels);
  return Math.round((done / meta.totalLevels) * 100);
}

export function checkWordAnswer(selectedLetters: string[], targetLetters: string[]): boolean {
  if (selectedLetters.length !== targetLetters.length) return false;
  return selectedLetters.every((letter, idx) => letter === targetLetters[idx]);
}

export function deterministicShuffle(items: string[], seed: string): string[] {
  const result = [...items];
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  for (let i = result.length - 1; i > 0; i--) {
    hash = (hash * 1664525 + 1013904223) >>> 0;
    const j = hash % (i + 1);
    const tmp = result[i];
    result[i] = result[j];
    result[j] = tmp;
  }
  return result;
}

export interface MemoryCard {
  id: string;
  subject: ArtworkSubject;
}

export function buildMemoryDeck(
  subjects: ArtworkSubject[],
  seed: string
): MemoryCard[] {
  const keys: string[] = [];
  subjects.forEach((subject) => {
    keys.push(`${subject}:a`, `${subject}:b`);
  });
  const shuffled = deterministicShuffle(keys, seed);
  return shuffled.map((key) => {
    const [subject, slot] = key.split(':') as [MemoryCard['subject'], string];
    return { id: `${subject}-${slot}`, subject };
  });
}

export function getChallengesByCategory(categoryId: CategoryId): GameChallenge[] {
  return CHALLENGES_BY_CATEGORY[categoryId] ?? [];
}

export interface DailyMissionItem {
  id: string;
  category: CategoryId;
  gameId: string;
  stageNumber: number;
  totalStages: number;
  titleAr: string;
  titleEn: string;
  subtitleAr: string;
  subtitleEn: string;
  reward: number;
  color: string;
  darkColor: string;
  completed: boolean;
}

export function getNextDailyMissions(progress: MadarProgress): DailyMissionItem[] {
  const completedSet = new Set(progress.completedGameIds);
  const stripStagePrefixAr = (text: string) => text.replace(/^المرحلة\s+\d+\s*:\s*/, '').trim();
  const stripStagePrefixEn = (text: string) => text.replace(/^Stage\s+\d+\s*:\s*/i, '').trim();

  return CATEGORIES.flatMap((cat) => {
    const stages = getChallengesByCategory(cat.id);
    if (stages.length === 0) return [];

    const nextIdx = stages.findIndex((stage) => !completedSet.has(stage.id));
    const allDone = nextIdx === -1;
    const targetIdx = allDone ? stages.length - 1 : nextIdx;
    const targetStage = stages[targetIdx];
    const stageNumber = targetIdx + 1;

    return [
      {
        id: `mission-${cat.id}-${targetStage.id}`,
        category: cat.id,
        gameId: targetStage.id,
        stageNumber,
        totalStages: stages.length,
        titleAr: stripStagePrefixAr(targetStage.promptAr),
        titleEn: stripStagePrefixEn(targetStage.promptEn),
        subtitleAr: `${cat.titleAr} · المرحلة ${stageNumber}`,
        subtitleEn: `${cat.titleEn} · Stage ${stageNumber}`,
        reward: targetStage.starsReward,
        color: cat.color,
        darkColor: cat.darkColor,
        completed: allDone,
      },
    ];
  });
}

export function isStageUnlocked(
  progress: MadarProgress,
  categoryId: CategoryId,
  stageIndex: number,
  completedSet?: ReadonlySet<string>
): boolean {
  if (stageIndex <= 0) return true;
  const stages = getChallengesByCategory(categoryId);
  const previous = stages[stageIndex - 1];
  if (!previous) return false;
  return completedSet
    ? completedSet.has(previous.id)
    : progress.completedGameIds.includes(previous.id);
}

export function getOverallCompletionPercent(progress: MadarProgress): number {
  if (CHALLENGES.length === 0) return 0;
  const count = Math.min(progress.completedGameIds.length, CHALLENGES.length);
  return Math.round((count / CHALLENGES.length) * 100);
}

export function loadProgressFromStorage(): MadarProgress {
  if (typeof window === 'undefined' || !window.localStorage) {
    return createInitialProgress();
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialProgress();
    const parsed = JSON.parse(raw) as Partial<MadarProgress>;
    return {
      profile: parsed.profile ?? null,
      totalStars: typeof parsed.totalStars === 'number' ? parsed.totalStars : 0,
      streakDays: typeof parsed.streakDays === 'number' ? parsed.streakDays : 1,
      completedGameIds: Array.isArray(parsed.completedGameIds) ? parsed.completedGameIds : [],
      categoryCompleted: {
        letters: parsed.categoryCompleted?.letters ?? 0,
        numbers: parsed.categoryCompleted?.numbers ?? 0,
        addition: parsed.categoryCompleted?.addition ?? 0,
        animals: parsed.categoryCompleted?.animals ?? 0,
        memory: parsed.categoryCompleted?.memory ?? 0,
        colors: parsed.categoryCompleted?.colors ?? 0,
      },
      soundEnabled: typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : true,
      language: parsed.language === 'en' ? 'en' : 'ar',
    };
  } catch {
    return createInitialProgress();
  }
}

let lastSavedProgressJson: string | null = null;

export function saveProgressToStorage(progress: MadarProgress): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    const serialized = JSON.stringify(progress);
    if (
      serialized === lastSavedProgressJson &&
      window.localStorage.getItem(STORAGE_KEY) === serialized
    ) {
      return;
    }
    window.localStorage.setItem(STORAGE_KEY, serialized);
    lastSavedProgressJson = serialized;
  } catch {
    // Ignore storage quota errors gracefully
  }
}
