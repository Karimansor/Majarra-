import { CHALLENGES } from '../data/madarData';
import { CategoryId, ChildAvatar, MadarProgress } from '../types/madar';

export interface CloudUserProgressDoc {
  ownerId: string;
  childName: string;
  childAge: number;
  childAvatar: ChildAvatar;
  totalStars: number;
  streakDays: number;
  completedGameIds: string[];
  categoryCompleted: Record<CategoryId, number>;
  soundEnabled: boolean;
  language: 'ar' | 'en';
}

const VALID_STAGE_CATEGORY = new Map<string, CategoryId>(
  CHALLENGES.map((c) => [c.id, c.category])
);

export function sanitizeChildName(raw: string | undefined | null, fallback = 'صديق مجرة'): string {
  const trimmed = (raw ?? '').trim().slice(0, 24);
  return trimmed.length > 0 ? trimmed : fallback;
}

export function sanitizeCompletedGameIds(ids: unknown): string[] {
  if (!Array.isArray(ids)) return [];
  const seen = new Set<string>();
  for (const item of ids) {
    if (typeof item !== 'string') continue;
    const trimmed = item.trim();
    if (trimmed.length >= 1 && trimmed.length <= 64 && !seen.has(trimmed)) {
      seen.add(trimmed);
      if (seen.size >= 400) break;
    }
  }
  return Array.from(seen);
}

export function computeCategoryCounts(completedGameIds: string[]): Record<CategoryId, number> {
  const counts: Record<CategoryId, number> = {
    letters: 0,
    numbers: 0,
    addition: 0,
    animals: 0,
    memory: 0,
    colors: 0,
  };
  for (const id of completedGameIds) {
    const cat = VALID_STAGE_CATEGORY.get(id);
    if (cat) {
      counts[cat] = Math.min(200, counts[cat] + 1);
    }
  }
  return counts;
}

export function buildBlueprintPayload(
  uid: string,
  progress: MadarProgress
): CloudUserProgressDoc {
  const childName = sanitizeChildName(
    progress.profile?.name,
    progress.language === 'en' ? 'Majarra Kid' : 'صديق مجرة'
  );
  const rawAge = progress.profile?.age ?? 5;
  const childAge = Math.min(10, Math.max(3, Math.round(Number.isFinite(rawAge) ? rawAge : 5)));
  const childAvatar: ChildAvatar = progress.profile?.avatar === 'girl' ? 'girl' : 'boy';
  const totalStars = Math.min(100000, Math.max(0, Math.round(progress.totalStars || 0)));
  const streakDays = Math.min(36500, Math.max(1, Math.round(progress.streakDays || 1)));
  const completedGameIds = sanitizeCompletedGameIds(progress.completedGameIds);
  const computedCounts = computeCategoryCounts(completedGameIds);
  const categoryCompleted: Record<CategoryId, number> = {
    letters: Math.min(200, Math.max(computedCounts.letters, Math.round(progress.categoryCompleted.letters || 0))),
    numbers: Math.min(200, Math.max(computedCounts.numbers, Math.round(progress.categoryCompleted.numbers || 0))),
    addition: Math.min(200, Math.max(computedCounts.addition, Math.round(progress.categoryCompleted.addition || 0))),
    animals: Math.min(200, Math.max(computedCounts.animals, Math.round(progress.categoryCompleted.animals || 0))),
    memory: Math.min(200, Math.max(computedCounts.memory, Math.round(progress.categoryCompleted.memory || 0))),
    colors: Math.min(200, Math.max(computedCounts.colors, Math.round(progress.categoryCompleted.colors || 0))),
  };

  return {
    ownerId: uid,
    childName,
    childAge,
    childAvatar,
    totalStars,
    streakDays,
    completedGameIds,
    categoryCompleted,
    soundEnabled: Boolean(progress.soundEnabled),
    language: progress.language === 'en' ? 'en' : 'ar',
  };
}

export function mergeLocalAndCloudProgress(
  local: MadarProgress,
  cloud: Partial<CloudUserProgressDoc> | null,
  parentEmail?: string | null,
  googleDisplayName?: string | null
): MadarProgress {
  if (!cloud) {
    const fallbackName = sanitizeChildName(
      local.profile?.name ?? googleDisplayName,
      local.language === 'en' ? 'Majarra Kid' : 'صديق مجرة'
    );
    return {
      ...local,
      profile: {
        name: local.profile?.name ?? fallbackName,
        age: local.profile?.age ?? 5,
        avatar: local.profile?.avatar ?? 'boy',
        parentEmail: parentEmail ?? local.profile?.parentEmail,
      },
    };
  }

  const mergedCompleted = sanitizeCompletedGameIds([
    ...local.completedGameIds,
    ...(Array.isArray(cloud.completedGameIds) ? cloud.completedGameIds : []),
  ]);
  const computedCounts = computeCategoryCounts(mergedCompleted);

  const cloudAge = typeof cloud.childAge === 'number' ? cloud.childAge : 5;
  const localProfile = local.profile;
  const mergedName = sanitizeChildName(
    localProfile?.name ?? cloud.childName ?? googleDisplayName,
    local.language === 'en' ? 'Majarra Kid' : 'صديق مجرة'
  );

  return {
    profile: {
      name: mergedName,
      age: localProfile?.age ?? Math.min(10, Math.max(3, Math.round(cloudAge))),
      avatar: localProfile?.avatar ?? (cloud.childAvatar === 'girl' ? 'girl' : 'boy'),
      parentEmail: parentEmail ?? localProfile?.parentEmail,
    },
    totalStars: Math.max(
      local.totalStars || 0,
      typeof cloud.totalStars === 'number' ? cloud.totalStars : 0
    ),
    streakDays: Math.max(
      local.streakDays || 1,
      typeof cloud.streakDays === 'number' ? cloud.streakDays : 1
    ),
    completedGameIds: mergedCompleted,
    categoryCompleted: {
      letters: Math.max(computedCounts.letters, local.categoryCompleted.letters || 0, cloud.categoryCompleted?.letters ?? 0),
      numbers: Math.max(computedCounts.numbers, local.categoryCompleted.numbers || 0, cloud.categoryCompleted?.numbers ?? 0),
      addition: Math.max(computedCounts.addition, local.categoryCompleted.addition || 0, cloud.categoryCompleted?.addition ?? 0),
      animals: Math.max(computedCounts.animals, local.categoryCompleted.animals || 0, cloud.categoryCompleted?.animals ?? 0),
      memory: Math.max(computedCounts.memory, local.categoryCompleted.memory || 0, cloud.categoryCompleted?.memory ?? 0),
      colors: Math.max(computedCounts.colors, local.categoryCompleted.colors || 0, cloud.categoryCompleted?.colors ?? 0),
    },
    soundEnabled: typeof cloud.soundEnabled === 'boolean' && local.completedGameIds.length === 0
      ? cloud.soundEnabled
      : local.soundEnabled,
    language: local.language,
  };
}
