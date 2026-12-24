import { CategoryId, WorldId } from '../types/madar';
import {
  ANIMAL_SOUND_SPECS,
  getCategorySoundProfile,
  getColorDotFreq,
  getDrawTickFreq,
  getMatchPairChord,
  getPlanetSoundSpec,
  getStageNoteFreq,
  getTraceMilestoneNotes,
} from './soundProfiles';

let audioCtx: AudioContext | null = null;
let lastDrawTickAt = 0;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return null;
    try {
      audioCtx = new AudioContextClass();
    } catch {
      return null;
    }
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  ctx: AudioContext,
  opts: {
    wave: OscillatorType;
    startHz: number;
    endHz?: number;
    delaySec?: number;
    durationSec: number;
    gain: number;
    lowpassHz?: number;
  }
): void {
  const start = ctx.currentTime + (opts.delaySec ?? 0);
  const end = start + opts.durationSec;
  const osc = ctx.createOscillator();
  const gainNode = ctx.createGain();
  osc.type = opts.wave;
  osc.frequency.setValueAtTime(Math.max(40, opts.startHz), start);
  if (opts.endHz !== undefined && opts.endHz !== opts.startHz) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, opts.endHz), end);
  }

  // Soft attack + smooth exponential fade to prevent harsh speaker clicks
  gainNode.gain.setValueAtTime(0.0001, start);
  gainNode.gain.linearRampToValueAtTime(opts.gain, start + Math.min(0.012, opts.durationSec * 0.25));
  gainNode.gain.exponentialRampToValueAtTime(0.0001, end);

  let filter: BiquadFilterNode | null = null;
  if (opts.lowpassHz) {
    filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(opts.lowpassHz, start);
    osc.connect(filter);
    filter.connect(gainNode);
  } else {
    osc.connect(gainNode);
  }
  gainNode.connect(ctx.destination);
  osc.onended = () => {
    osc.disconnect();
    filter?.disconnect();
    gainNode.disconnect();
  };
  osc.start(start);
  osc.stop(end + 0.02);
}

/** Gentle UI navigation tap */
export function playTap(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getCtx();
  if (!ctx) return;
  playTone(ctx, {
    wave: 'sine',
    startHz: 520,
    endHz: 760,
    durationSec: 0.07,
    gain: 0.075,
  });
}

/** Cheerful confirmation ping played when unmuting sound */
export function playSoundOn(): void {
  const ctx = getCtx();
  if (!ctx) return;
  playTone(ctx, { wave: 'sine', startHz: 523.25, durationSec: 0.1, gain: 0.08 });
  playTone(ctx, { wave: 'triangle', startHz: 783.99, delaySec: 0.07, durationSec: 0.16, gain: 0.075 });
}

/** Rich cosmic sweep + signature planet arpeggio when entering Knowledge Planet or Fun Planet */
export function playWorldEnter(world: WorldId, enabled: boolean): void {
  if (!enabled) return;
  const ctx = getCtx();
  if (!ctx) return;
  const spec = getPlanetSoundSpec(world);
  playTone(ctx, {
    wave: 'sine',
    startHz: spec.startHz,
    endHz: spec.endHz,
    durationSec: 0.22,
    gain: spec.gain,
  });
  spec.arpeggioNotes.forEach((freq, idx) => {
    playTone(ctx, {
      wave: spec.wave,
      startHz: freq,
      delaySec: 0.09 + idx * 0.06,
      durationSec: 0.22,
      gain: spec.gain * 0.85,
    });
  });
  playTone(ctx, {
    wave: 'sine',
    startHz: spec.chimeHz * 1.5,
    delaySec: 0.28,
    durationSec: 0.28,
    gain: 0.04,
  });
}

/** Soft descending return-to-orbit cue when stepping back from a planet hub */
export function playWorldExit(world: WorldId, enabled: boolean): void {
  if (!enabled) return;
  const ctx = getCtx();
  if (!ctx) return;
  const spec = getPlanetSoundSpec(world);
  spec.exitNotes.forEach((freq, idx) => {
    playTone(ctx, {
      wave: 'sine',
      startHz: freq,
      delaySec: idx * 0.045,
      durationSec: 0.12,
      gain: spec.gain * 0.65,
    });
  });
}

/** Category-themed chime when opening a category or activity card */
export function playCategorySelect(category: CategoryId, enabled: boolean): void {
  if (!enabled) return;
  const ctx = getCtx();
  if (!ctx) return;
  const profile = getCategorySoundProfile(category);
  const lowpassHz = profile.wave === 'square' ? 1800 : undefined;
  profile.tapNotes.forEach((freq, i) => {
    playTone(ctx, {
      wave: profile.wave,
      startHz: freq,
      delaySec: i * 0.055,
      durationSec: 0.14,
      gain: profile.noteGain * 0.85,
      lowpassHz,
    });
  });
}

/** Energetic launch chime when jumping into a Daily Mission directly from Rewards */
export function playMissionLaunch(category: CategoryId, enabled: boolean): void {
  if (!enabled) return;
  const ctx = getCtx();
  if (!ctx) return;
  const profile = getCategorySoundProfile(category);
  const lowpassHz = profile.wave === 'square' ? 1900 : undefined;
  profile.tapNotes.forEach((freq, i) => {
    playTone(ctx, {
      wave: profile.wave,
      startHz: freq,
      delaySec: i * 0.05,
      durationSec: 0.14,
      gain: profile.noteGain * 0.9,
      lowpassHz,
    });
  });
  playTone(ctx, {
    wave: 'sine',
    startHz: profile.successNotes[profile.successNotes.length - 1],
    delaySec: 0.12,
    durationSec: 0.22,
    gain: 0.06,
  });
}

/** Playful ascending pentatonic pluck when picking a stage node */
export function playStageSelect(stageIndex: number, category: CategoryId, enabled: boolean): void {
  if (!enabled) return;
  const ctx = getCtx();
  if (!ctx) return;
  const profile = getCategorySoundProfile(category);
  const freq = getStageNoteFreq(stageIndex);
  playTone(ctx, {
    wave: profile.wave,
    startHz: freq,
    endHz: freq * 1.03,
    durationSec: 0.13,
    gain: profile.noteGain * 0.9,
    lowpassHz: profile.wave === 'square' ? 1600 : undefined,
  });
}

/** Gentle ink-brush touch cue when starting a tracing stroke */
export function playTraceStart(category: CategoryId, enabled: boolean): void {
  if (!enabled) return;
  const ctx = getCtx();
  if (!ctx) return;
  const profile = getCategorySoundProfile(category);
  playTone(ctx, {
    wave: 'sine',
    startHz: profile.drawBaseFreq * 0.95,
    endHz: profile.drawBaseFreq * 1.15,
    durationSec: 0.055,
    gain: 0.04,
  });
}

/** Soft, throttled shimmer that lifts in pitch as tracing approaches 80% */
export function playTraceStroke(category: CategoryId, enabled: boolean, coverageRatio: number): void {
  if (!enabled) return;
  const now = performance.now();
  if (now - lastDrawTickAt < 115) return;
  lastDrawTickAt = now;
  const ctx = getCtx();
  if (!ctx) return;
  const freq = getDrawTickFreq(category, coverageRatio);
  playTone(ctx, {
    wave: 'sine',
    startHz: freq,
    endHz: freq * 1.08,
    durationSec: 0.045,
    gain: 0.028,
  });
}

/** Bright encouraging triad chime played once when tracing crosses the 80% pass threshold */
export function playTraceThresholdReady(category: CategoryId, enabled: boolean): void {
  if (!enabled) return;
  const ctx = getCtx();
  if (!ctx) return;
  const notes = getTraceMilestoneNotes(category);
  notes.forEach((freq, idx) => {
    playTone(ctx, {
      wave: 'triangle',
      startHz: freq,
      delaySec: idx * 0.048,
      durationSec: 0.16,
      gain: 0.065,
    });
  });
}

/** Musical xylophone note when switching tracing ink colors */
export function playColorDot(colorIndex: number, enabled: boolean): void {
  if (!enabled) return;
  const ctx = getCtx();
  if (!ctx) return;
  const freq = getColorDotFreq(colorIndex);
  playTone(ctx, {
    wave: 'triangle',
    startHz: freq,
    durationSec: 0.12,
    gain: 0.075,
  });
}

/** Soft brush erase swoosh */
export function playClearCanvas(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getCtx();
  if (!ctx) return;
  playTone(ctx, {
    wave: 'sine',
    startHz: 480,
    endHz: 210,
    durationSec: 0.14,
    gain: 0.06,
  });
}

/** Tile click sound for word building or memory cards */
export function playCardFlip(category: CategoryId, enabled: boolean): void {
  if (!enabled) return;
  const ctx = getCtx();
  if (!ctx) return;
  const profile = getCategorySoundProfile(category);
  playTone(ctx, {
    wave: profile.accentWave,
    startHz: category === 'animals' ? 460 : 580,
    endHz: category === 'animals' ? 680 : 820,
    durationSec: 0.08,
    gain: 0.07,
  });
}

/** Gentle starry cue when Memory Match flashes cards open for preview */
export function playMemoryPreviewReveal(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getCtx();
  if (!ctx) return;
  [587.33, 880.0, 1174.66].forEach((freq, idx) => {
    playTone(ctx, {
      wave: 'sine',
      startHz: freq,
      delaySec: idx * 0.05,
      durationSec: 0.16,
      gain: 0.05,
    });
  });
}

/** Soft flip-down swoosh when Memory Match hides the preview cards */
export function playMemoryPreviewHide(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getCtx();
  if (!ctx) return;
  playTone(ctx, {
    wave: 'triangle',
    startHz: 740,
    endHz: 420,
    durationSec: 0.12,
    gain: 0.06,
  });
}

/** Cute playful synth cue for animals in Animals Planet & Memory Match */
export function playAnimalCue(subject: string, enabled: boolean): void {
  if (!enabled) return;
  const spec = ANIMAL_SOUND_SPECS[subject];
  if (!spec) {
    playTap(enabled);
    return;
  }
  const ctx = getCtx();
  if (!ctx) return;
  spec.segments.forEach((seg) => {
    playTone(ctx, {
      wave: spec.wave,
      startHz: seg.startHz,
      endHz: seg.endHz,
      delaySec: seg.delayMs / 1000,
      durationSec: seg.durationMs / 1000,
      gain: seg.gain,
      lowpassHz: spec.wave === 'sawtooth' ? 900 : spec.wave === 'triangle' ? 2200 : undefined,
    });
  });
}

/** Escalating rewarding pair-match cue: plays subject voice + ascending musical harmony chord */
export function playMatchPairSuccess(
  subject: string,
  pairIndex: number,
  totalPairs: number,
  category: CategoryId,
  enabled: boolean
): void {
  if (!enabled) return;
  playAnimalCue(subject, enabled);
  const ctx = getCtx();
  if (!ctx) return;
  const chord = getMatchPairChord(pairIndex, totalPairs);
  const profile = getCategorySoundProfile(category);
  chord.forEach((freq, idx) => {
    playTone(ctx, {
      wave: profile.accentWave,
      startHz: freq,
      delaySec: 0.11 + idx * 0.055,
      durationSec: 0.2,
      gain: 0.07,
    });
  });
}

/** Sparkling star-coin cascade timed with reward stars appearing */
export function playStarReward(starsCount: number, enabled: boolean, baseDelaySec = 0.24): void {
  if (!enabled) return;
  const ctx = getCtx();
  if (!ctx) return;
  const sparkles = [1046.5, 1318.51, 1567.98, 2093.0];
  const count = Math.min(sparkles.length, Math.max(2, Math.round(starsCount / 3)));
  for (let i = 0; i < count; i++) {
    playTone(ctx, {
      wave: 'sine',
      startHz: sparkles[i],
      delaySec: baseDelaySec + i * 0.065,
      durationSec: 0.24,
      gain: 0.045,
    });
  }
}

/** Rewarding fanfare tailored for completing a tracing challenge (Letters or Numbers) */
export function playTracingComplete(
  category: CategoryId,
  starsCount: number,
  enabled: boolean
): void {
  if (!enabled) return;
  const ctx = getCtx();
  if (!ctx) return;
  const profile = getCategorySoundProfile(category);
  // Warm brush-glide lead-in into the category's marimba/celesta fanfare
  playTone(ctx, {
    wave: 'sine',
    startHz: profile.drawBaseFreq,
    endHz: profile.successNotes[0],
    durationSec: 0.12,
    gain: 0.055,
  });
  profile.successNotes.forEach((freq, i) => {
    playTone(ctx, {
      wave: profile.wave,
      startHz: freq,
      delaySec: 0.06 + (i * profile.successStepMs) / 1000,
      durationSec: 0.3,
      gain: profile.noteGain,
    });
  });
  const endOffset = 0.06 + (profile.successNotes.length * profile.successStepMs) / 1000;
  playStarReward(starsCount, enabled, endOffset);
}

/** Rewarding victory fanfare tailored for completing matching games (Memory, Shadow, Color) */
export function playMatchingComplete(
  category: CategoryId,
  starsCount: number,
  enabled: boolean
): void {
  if (!enabled) return;
  const ctx = getCtx();
  if (!ctx) return;
  const profile = getCategorySoundProfile(category);
  const lowpassHz = profile.wave === 'square' ? 2200 : undefined;
  profile.successNotes.forEach((freq, i) => {
    playTone(ctx, {
      wave: profile.wave,
      startHz: freq,
      delaySec: (i * profile.successStepMs) / 1000,
      durationSec: 0.28,
      gain: profile.noteGain,
      lowpassHz,
    });
    // Layer gentle harmonic octave over final 2 notes for a lush matching payoff
    if (i >= profile.successNotes.length - 2) {
      playTone(ctx, {
        wave: 'sine',
        startHz: freq * 1.5,
        delaySec: (i * profile.successStepMs) / 1000 + 0.02,
        durationSec: 0.32,
        gain: 0.04,
      });
    }
  });
  const endOffset = (profile.successNotes.length * profile.successStepMs) / 1000;
  playStarReward(starsCount, enabled, endOffset);
}

/** Category-specific victory fanfare */
export function playSuccess(
  enabled: boolean,
  category: CategoryId = 'letters',
  starsCount = 6
): void {
  if (!enabled) return;
  const ctx = getCtx();
  if (!ctx) return;
  const profile = getCategorySoundProfile(category);
  const lowpassHz = profile.wave === 'square' ? 2200 : undefined;
  profile.successNotes.forEach((freq, i) => {
    playTone(ctx, {
      wave: profile.wave,
      startHz: freq,
      delaySec: (i * profile.successStepMs) / 1000,
      durationSec: 0.28,
      gain: profile.noteGain,
      lowpassHz,
    });
  });
  const lastIdx = profile.successNotes.length - 1;
  playTone(ctx, {
    wave: 'sine',
    startHz: profile.successNotes[lastIdx] * 1.5,
    delaySec: (lastIdx * profile.successStepMs) / 1000 + 0.04,
    durationSec: 0.32,
    gain: 0.045,
  });
  playStarReward(starsCount, enabled, ((lastIdx + 1) * profile.successStepMs) / 1000);
}

/** Celebratory royal chime when unlocking a new trophy */
export function playTrophyFanfare(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getCtx();
  if (!ctx) return;
  const chord = [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98];
  chord.forEach((freq, i) => {
    playTone(ctx, {
      wave: i >= 3 ? 'sine' : 'triangle',
      startHz: freq,
      delaySec: 0.22 + i * 0.065,
      durationSec: 0.42,
      gain: 0.08,
    });
  });
}

/** Gentle category-matched wrong nudge */
export function playWrong(enabled: boolean, category: CategoryId = 'letters'): void {
  if (!enabled) return;
  const ctx = getCtx();
  if (!ctx) return;
  const profile = getCategorySoundProfile(category);
  playTone(ctx, {
    wave: 'sine',
    startHz: profile.wrongNotes[0],
    endHz: profile.wrongNotes[1],
    durationSec: 0.19,
    gain: 0.095,
  });
}

/** Gentle cosmic twinkle played when entering Majarra from the Galaxy splash */
export function playGalaxyChime(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getCtx();
  if (!ctx) return;
  const notes = [523.25, 783.99, 1046.5, 1318.51];
  notes.forEach((freq, i) => {
    playTone(ctx, {
      wave: 'sine',
      startHz: freq,
      delaySec: i * 0.09,
      durationSec: 0.36,
      gain: 0.055,
    });
  });
}
