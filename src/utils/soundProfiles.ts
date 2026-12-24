import { CategoryId, WorldId } from '../types/madar';

export type SoundWave = OscillatorType;

export interface CategorySoundProfile {
  id: CategoryId;
  themeName: string;
  wave: SoundWave;
  accentWave: SoundWave;
  tapNotes: number[];
  successNotes: number[];
  wrongNotes: number[];
  drawBaseFreq: number;
  drawRangeHz: number;
  successStepMs: number;
  noteGain: number;
}

export interface PlanetSoundSpec {
  id: WorldId;
  themeName: string;
  startHz: number;
  endHz: number;
  chimeHz: number;
  arpeggioNotes: number[];
  exitNotes: number[];
  wave: SoundWave;
  gain: number;
}

export interface AnimalCueSpec {
  wave: SoundWave;
  segments: Array<{ startHz: number; endHz: number; durationMs: number; delayMs: number; gain: number }>;
}

// Gentle C-major pentatonic scale frequencies (C5..A6)
export const PENTATONIC_SCALE = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51];

// Distinct note for each of the 5 tracing palette dots
export const TRACE_COLOR_NOTES = [523.25, 587.33, 659.25, 783.99, 1046.5];

export const CATEGORY_SOUND_PROFILES: Record<CategoryId, CategorySoundProfile> = {
  letters: {
    id: 'letters',
    themeName: 'marimba-classroom',
    wave: 'triangle',
    accentWave: 'sine',
    tapNotes: [523.25, 659.25],
    successNotes: [523.25, 659.25, 783.99, 880.0, 1046.5],
    wrongNotes: [246.94, 196.0],
    drawBaseFreq: 420,
    drawRangeHz: 260,
    successStepMs: 82,
    noteGain: 0.1,
  },
  numbers: {
    id: 'numbers',
    themeName: 'celesta-bells',
    wave: 'sine',
    accentWave: 'triangle',
    tapNotes: [659.25, 880.0],
    successNotes: [587.33, 739.99, 880.0, 1174.66],
    wrongNotes: [261.63, 196.0],
    drawBaseFreq: 520,
    drawRangeHz: 320,
    successStepMs: 78,
    noteGain: 0.095,
  },
  addition: {
    id: 'addition',
    themeName: 'arcade-spark',
    wave: 'square',
    accentWave: 'triangle',
    tapNotes: [698.46, 1046.5],
    successNotes: [698.46, 880.0, 1046.5, 1396.91],
    wrongNotes: [233.08, 174.61],
    drawBaseFreq: 580,
    drawRangeHz: 300,
    successStepMs: 68,
    noteGain: 0.065,
  },
  animals: {
    id: 'animals',
    themeName: 'jungle-flute',
    wave: 'triangle',
    accentWave: 'sine',
    tapNotes: [392.0, 523.25, 659.25],
    successNotes: [392.0, 493.88, 587.33, 783.99, 987.77],
    wrongNotes: [220.0, 164.81],
    drawBaseFreq: 390,
    drawRangeHz: 240,
    successStepMs: 85,
    noteGain: 0.105,
  },
  memory: {
    id: 'memory',
    themeName: 'memory-chimes',
    wave: 'sine',
    accentWave: 'triangle',
    tapNotes: [587.33, 880.0],
    successNotes: [587.33, 739.99, 880.0, 1174.66, 1479.98],
    wrongNotes: [293.66, 220.0],
    drawBaseFreq: 560,
    drawRangeHz: 300,
    successStepMs: 76,
    noteGain: 0.09,
  },
  colors: {
    id: 'colors',
    themeName: 'cosmic-harp',
    wave: 'sine',
    accentWave: 'sine',
    tapNotes: [659.25, 987.77],
    successNotes: [659.25, 830.61, 987.77, 1318.51, 1661.22],
    wrongNotes: [329.63, 246.94],
    drawBaseFreq: 620,
    drawRangeHz: 340,
    successStepMs: 74,
    noteGain: 0.09,
  },
};

export const WORLD_WHOOSH_SPECS: Record<WorldId, PlanetSoundSpec> = {
  games: {
    id: 'games',
    themeName: 'knowledge-cosmos',
    startHz: 320,
    endHz: 720,
    chimeHz: 1046.5,
    arpeggioNotes: [523.25, 659.25, 783.99, 1046.5],
    exitNotes: [783.99, 659.25, 523.25],
    wave: 'sine',
    gain: 0.07,
  },
  stories: {
    id: 'stories',
    themeName: 'fun-playground',
    startHz: 260,
    endHz: 560,
    chimeHz: 783.99,
    arpeggioNotes: [440.0, 587.33, 783.99, 987.77],
    exitNotes: [659.25, 523.25, 392.0],
    wave: 'triangle',
    gain: 0.075,
  },
};

export const ANIMAL_SOUND_SPECS: Record<string, AnimalCueSpec> = {
  frog: {
    wave: 'triangle',
    segments: [
      { startHz: 190, endHz: 340, durationMs: 95, delayMs: 0, gain: 0.09 },
      { startHz: 210, endHz: 380, durationMs: 105, delayMs: 120, gain: 0.08 },
    ],
  },
  bird: {
    wave: 'sine',
    segments: [
      { startHz: 1200, endHz: 1780, durationMs: 80, delayMs: 0, gain: 0.075 },
      { startHz: 1400, endHz: 1960, durationMs: 90, delayMs: 95, gain: 0.07 },
    ],
  },
  cat: {
    wave: 'triangle',
    segments: [
      { startHz: 560, endHz: 760, durationMs: 110, delayMs: 0, gain: 0.075 },
      { startHz: 740, endHz: 490, durationMs: 150, delayMs: 95, gain: 0.06 },
    ],
  },
  lion: {
    wave: 'sawtooth',
    segments: [
      { startHz: 150, endHz: 115, durationMs: 180, delayMs: 0, gain: 0.05 },
      { startHz: 130, endHz: 95, durationMs: 170, delayMs: 120, gain: 0.045 },
    ],
  },
  fish: {
    wave: 'sine',
    segments: [
      { startHz: 340, endHz: 680, durationMs: 70, delayMs: 0, gain: 0.08 },
      { startHz: 420, endHz: 820, durationMs: 75, delayMs: 75, gain: 0.07 },
    ],
  },
  giraffe: {
    wave: 'sine',
    segments: [
      { startHz: 440, endHz: 660, durationMs: 110, delayMs: 0, gain: 0.075 },
      { startHz: 660, endHz: 880, durationMs: 120, delayMs: 100, gain: 0.07 },
    ],
  },
  moon: {
    wave: 'sine',
    segments: [
      { startHz: 784, endHz: 1175, durationMs: 160, delayMs: 0, gain: 0.07 },
    ],
  },
  rabbit: {
    wave: 'triangle',
    segments: [
      { startHz: 620, endHz: 920, durationMs: 75, delayMs: 0, gain: 0.075 },
      { startHz: 680, endHz: 980, durationMs: 80, delayMs: 85, gain: 0.07 },
    ],
  },
  butterfly: {
    wave: 'sine',
    segments: [
      { startHz: 880, endHz: 1175, durationMs: 85, delayMs: 0, gain: 0.065 },
      { startHz: 1046, endHz: 1397, durationMs: 95, delayMs: 80, gain: 0.06 },
    ],
  },
  turtle: {
    wave: 'sine',
    segments: [
      { startHz: 260, endHz: 320, durationMs: 130, delayMs: 0, gain: 0.075 },
    ],
  },
  rocket: {
    wave: 'triangle',
    segments: [
      { startHz: 220, endHz: 880, durationMs: 180, delayMs: 0, gain: 0.07 },
    ],
  },
  apple: {
    wave: 'triangle',
    segments: [
      { startHz: 523, endHz: 698, durationMs: 80, delayMs: 0, gain: 0.07 },
    ],
  },
  car: {
    wave: 'triangle',
    segments: [
      { startHz: 392, endHz: 392, durationMs: 75, delayMs: 0, gain: 0.065 },
      { startHz: 494, endHz: 494, durationMs: 95, delayMs: 95, gain: 0.065 },
    ],
  },
  tree: {
    wave: 'sine',
    segments: [
      { startHz: 392, endHz: 523, durationMs: 120, delayMs: 0, gain: 0.065 },
    ],
  },
  heart: {
    wave: 'sine',
    segments: [
      { startHz: 523, endHz: 659, durationMs: 90, delayMs: 0, gain: 0.07 },
      { startHz: 659, endHz: 784, durationMs: 110, delayMs: 85, gain: 0.07 },
    ],
  },
  star: {
    wave: 'sine',
    segments: [
      { startHz: 988, endHz: 1480, durationMs: 130, delayMs: 0, gain: 0.065 },
    ],
  },
  sun: {
    wave: 'sine',
    segments: [
      { startHz: 659, endHz: 988, durationMs: 140, delayMs: 0, gain: 0.07 },
    ],
  },
  crown: {
    wave: 'triangle',
    segments: [
      { startHz: 523, endHz: 659, durationMs: 85, delayMs: 0, gain: 0.075 },
      { startHz: 784, endHz: 1046, durationMs: 130, delayMs: 80, gain: 0.075 },
    ],
  },
};

export function getCategorySoundProfile(category: CategoryId): CategorySoundProfile {
  return CATEGORY_SOUND_PROFILES[category] ?? CATEGORY_SOUND_PROFILES.letters;
}

export function getPlanetSoundSpec(world: WorldId): PlanetSoundSpec {
  return WORLD_WHOOSH_SPECS[world] ?? WORLD_WHOOSH_SPECS.games;
}

export function getStageNoteFreq(stageIndex: number): number {
  const safe = Math.max(0, Math.floor(stageIndex));
  return PENTATONIC_SCALE[safe % PENTATONIC_SCALE.length];
}

export function getDrawTickFreq(category: CategoryId, coverageRatio: number): number {
  const profile = getCategorySoundProfile(category);
  const clamped = Math.max(0, Math.min(1, coverageRatio));
  return Math.round(profile.drawBaseFreq + profile.drawRangeHz * clamped);
}

export function getColorDotFreq(colorIndex: number): number {
  const safe = Math.max(0, Math.floor(colorIndex));
  return TRACE_COLOR_NOTES[safe % TRACE_COLOR_NOTES.length];
}

/** Ascending pair-match harmony chord notes as a child gets closer to clearing the board */
export function getMatchPairChord(pairIndex: number, totalPairs: number): number[] {
  const safeTotal = Math.max(1, Math.floor(totalPairs));
  const clampedIdx = Math.max(0, Math.min(safeTotal - 1, Math.floor(pairIndex)));
  const ratio = safeTotal === 1 ? 1 : clampedIdx / (safeTotal - 1);
  const rootIdx = Math.min(
    PENTATONIC_SCALE.length - 3,
    Math.round(ratio * (PENTATONIC_SCALE.length - 3))
  );
  return [PENTATONIC_SCALE[rootIdx], PENTATONIC_SCALE[rootIdx + 2]];
}

/** Bright sparkle notes played the moment tracing crosses the 80% pass threshold */
export function getTraceMilestoneNotes(category: CategoryId): number[] {
  const profile = getCategorySoundProfile(category);
  const base = profile.successNotes[0] ?? 523.25;
  return [base, Math.round(base * 1.25 * 100) / 100, Math.round(base * 1.5 * 100) / 100];
}
