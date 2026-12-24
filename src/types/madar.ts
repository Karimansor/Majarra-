export type AppLanguage = 'ar' | 'en';

export type ScreenId =
  | 'welcome'
  | 'setup'
  | 'home'
  | 'world'
  | 'categories'
  | 'stages'
  | 'game'
  | 'rewards'
  | 'profile';

export type CategoryId = 'letters' | 'numbers' | 'addition' | 'animals' | 'memory' | 'colors';

export type WorldId = 'games' | 'stories';

export type ArtworkSubject =
  | 'lion'
  | 'frog'
  | 'giraffe'
  | 'fish'
  | 'cat'
  | 'bird'
  | 'moon'
  | 'rabbit'
  | 'butterfly'
  | 'turtle'
  | 'rocket'
  | 'apple'
  | 'car'
  | 'tree'
  | 'heart'
  | 'star'
  | 'sun'
  | 'crown';

export type GameType =
  | 'trace-number'
  | 'trace-letter'
  | 'word-builder'
  | 'shadow-match'
  | 'count-shapes'
  | 'color-match'
  | 'memory-match'
  | 'math-quiz';

export type ChildAvatar = 'boy' | 'girl';

export interface WorldActivityItem {
  id: string;
  world: WorldId;
  titleAr: string;
  titleEn: string;
  subtitleAr: string;
  subtitleEn: string;
  category: CategoryId;
  gameId: string;
  targetView?: 'stages' | 'game';
  accentColor: string;
  icon: 'letters' | 'numbers' | 'animals' | 'word' | 'stars' | 'shadow' | 'memory' | 'color';
}

export interface ChildProfile {
  name: string;
  age: number;
  avatar: ChildAvatar;
  parentEmail?: string;
}

export interface TrophyDefinition {
  id: string;
  titleAr: string;
  titleEn: string;
  descriptionAr: string;
  descriptionEn: string;
  requiredStars: number;
  color: 'blue' | 'yellow' | 'pink' | 'green' | 'orange';
  category?: CategoryId;
  requiredCategoryCount?: number;
}

export interface GameChallenge {
  id: string;
  category: CategoryId;
  type: GameType;
  promptAr: string;
  promptEn: string;
  starsReward: number;
  // Tracing challenge
  traceChar?: string;
  traceWordAr?: string;
  traceWordEn?: string;
  // Word builder challenge
  illustration?: ArtworkSubject;
  targetWordAr?: string;
  targetWordEn?: string;
  wordLettersAr?: string[];
  distractorLettersAr?: string[];
  wordLettersEn?: string[];
  distractorLettersEn?: string[];
  // Shadow match challenge
  shadowSubject?: ArtworkSubject;
  shadowOptions?: Array<{
    id: string;
    subject: ArtworkSubject;
    labelAr: string;
    labelEn: string;
    bgColor: string;
  }>;
  correctOptionId?: string;
  // Count shapes challenge
  countTarget?: number;
  shapeColor?: string;
  countChoices?: number[];
  // Color match challenge
  targetColorId?: string;
  targetColorNameAr?: string;
  targetColorNameEn?: string;
  colorOptions?: Array<{
    id: string;
    hex: string;
    labelAr: string;
    labelEn: string;
  }>;
  // Memory match challenge
  memorySubjects?: ArtworkSubject[];
  memoryPreviewMs?: number;
  memoryMismatchDelayMs?: number;
  // Simple visual math addition challenge
  mathLeft?: number;
  mathRight?: number;
  mathAnswer?: number;
  mathChoices?: number[];
}

export interface CategoryMeta {
  id: CategoryId;
  titleAr: string;
  titleEn: string;
  subtitleAr: string;
  subtitleEn: string;
  color: string;
  darkColor: string;
  totalLevels: number;
  world: WorldId;
}

export interface MadarProgress {
  profile: ChildProfile | null;
  totalStars: number;
  streakDays: number;
  completedGameIds: string[];
  categoryCompleted: Record<CategoryId, number>;
  soundEnabled: boolean;
  language: AppLanguage;
}

export interface FlutterFileEntry {
  path: string;
  label: string;
  description: string;
  relatedScreen?: ScreenId;
  code: string;
}
