import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ANIMAL_SOUND_SPECS,
  CATEGORY_SOUND_PROFILES,
  getCategorySoundProfile,
  getColorDotFreq,
  getDrawTickFreq,
  getMatchPairChord,
  getPlanetSoundSpec,
  getStageNoteFreq,
  getTraceMilestoneNotes,
  PENTATONIC_SCALE,
  TRACE_COLOR_NOTES,
  WORLD_WHOOSH_SPECS,
} from './soundProfiles';
import { CategoryId } from '../types/madar';

const ALL_CATEGORIES: CategoryId[] = ['letters', 'numbers', 'addition', 'animals', 'memory', 'colors'];

test('every app category has a unique named sound theme with valid positive frequencies', () => {
  const seenThemes = new Set<string>();
  for (const cat of ALL_CATEGORIES) {
    const profile = getCategorySoundProfile(cat);
    assert.equal(profile.id, cat);
    assert.ok(profile.themeName.length > 0);
    assert.equal(seenThemes.has(profile.themeName), false, `Duplicate sound theme for ${cat}`);
    seenThemes.add(profile.themeName);
    assert.ok(profile.tapNotes.length >= 2);
    assert.ok(profile.successNotes.length >= 4);
    assert.ok(profile.wrongNotes.length >= 2);
    assert.ok(profile.noteGain > 0 && profile.noteGain <= 0.15, `Gain out of kid-safe range for ${cat}`);
    for (const f of [...profile.tapNotes, ...profile.successNotes, ...profile.wrongNotes]) {
      assert.ok(f >= 100 && f <= 2000, `Unexpected frequency ${f} in ${cat}`);
    }
  }
  assert.equal(Object.keys(CATEGORY_SOUND_PROFILES).length, 6);
});

test('both Knowledge and Fun planets have distinct themes, arpeggios, and exit motifs', () => {
  const games = getPlanetSoundSpec('games');
  const stories = getPlanetSoundSpec('stories');
  assert.notEqual(games.themeName, stories.themeName);
  assert.ok(WORLD_WHOOSH_SPECS.games.chimeHz !== WORLD_WHOOSH_SPECS.stories.chimeHz);
  assert.ok(WORLD_WHOOSH_SPECS.games.endHz > WORLD_WHOOSH_SPECS.games.startHz);
  assert.ok(WORLD_WHOOSH_SPECS.stories.endHz > WORLD_WHOOSH_SPECS.stories.startHz);
  assert.ok(games.arpeggioNotes.length >= 3 && stories.arpeggioNotes.length >= 3);
  assert.ok(games.exitNotes.length >= 3 && stories.exitNotes.length >= 3);
  assert.ok(games.gain > 0 && games.gain <= 0.12);
  assert.ok(stories.gain > 0 && stories.gain <= 0.12);
});

test('getMatchPairChord ascends smoothly as matched pairs progress', () => {
  const first = getMatchPairChord(0, 4);
  const middle = getMatchPairChord(2, 4);
  const last = getMatchPairChord(3, 4);
  assert.equal(first.length, 2);
  assert.ok(first[0] < first[1]);
  assert.ok(first[0] < middle[0] && middle[0] <= last[0]);
  assert.ok(last[1] >= middle[1]);
});

test('getTraceMilestoneNotes returns an ascending 3-note triad per category', () => {
  for (const cat of ALL_CATEGORIES) {
    const notes = getTraceMilestoneNotes(cat);
    assert.equal(notes.length, 3);
    assert.ok(notes[0] < notes[1] && notes[1] < notes[2]);
  }
});

test('getStageNoteFreq cycles cleanly across pentatonic notes for stages 1..100', () => {
  assert.equal(getStageNoteFreq(0), PENTATONIC_SCALE[0]);
  assert.equal(getStageNoteFreq(PENTATONIC_SCALE.length), PENTATONIC_SCALE[0]);
  assert.equal(getStageNoteFreq(-3), PENTATONIC_SCALE[0]);
  assert.ok(getStageNoteFreq(99) >= 500);
});

test('getDrawTickFreq rises monotonically as tracing coverage grows from 0 to 1', () => {
  for (const cat of ALL_CATEGORIES) {
    const start = getDrawTickFreq(cat, 0);
    const mid = getDrawTickFreq(cat, 0.5);
    const end = getDrawTickFreq(cat, 1);
    assert.ok(start < mid && mid < end);
    assert.equal(getDrawTickFreq(cat, -0.5), start);
    assert.equal(getDrawTickFreq(cat, 1.5), end);
  }
});

test('getColorDotFreq returns distinct pentatonic frequencies for the 5 palette dots', () => {
  const unique = new Set(TRACE_COLOR_NOTES.map((_, i) => getColorDotFreq(i)));
  assert.equal(unique.size, TRACE_COLOR_NOTES.length);
  assert.equal(getColorDotFreq(TRACE_COLOR_NOTES.length), TRACE_COLOR_NOTES[0]);
});

test('animal and object cues cover all 18 silhouettes with gentle kid-safe gain', () => {
  for (const subject of [
    'frog', 'bird', 'cat', 'lion', 'fish', 'giraffe', 'moon',
    'rabbit', 'butterfly', 'turtle', 'rocket', 'apple', 'car',
    'tree', 'heart', 'star', 'sun', 'crown',
  ]) {
    const spec = ANIMAL_SOUND_SPECS[subject];
    assert.ok(spec, `Missing sound spec for ${subject}`);
    assert.ok(spec.segments.length >= 1);
    for (const seg of spec.segments) {
      assert.ok(seg.startHz > 60 && seg.endHz > 60);
      assert.ok(seg.durationMs > 0 && seg.durationMs <= 300);
      assert.ok(seg.gain > 0 && seg.gain <= 0.12);
    }
  }
});
