import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialProgress } from './gameLogic';
import {
  buildBlueprintPayload,
  mergeLocalAndCloudProgress,
  sanitizeChildName,
  sanitizeCompletedGameIds,
} from './cloudSyncHelpers';

test('sanitizeChildName trims and enforces 1..24 char blueprint bounds', () => {
  assert.equal(sanitizeChildName('   '), 'صديق مجرة');
  assert.equal(sanitizeChildName('  ياسين  '), 'ياسين');
  assert.equal(sanitizeChildName('a'.repeat(40)).length, 24);
});

test('sanitizeCompletedGameIds deduplicates and caps at 400 elements', () => {
  const input = ['memory-stage-1', 'memory-stage-1', '', '  color-stage-1  '];
  assert.deepEqual(sanitizeCompletedGameIds(input), ['memory-stage-1', 'color-stage-1']);
  const many = Array.from({ length: 450 }, (_, i) => `stage-${i}`);
  assert.equal(sanitizeCompletedGameIds(many).length, 400);
});

test('buildBlueprintPayload strips PII and bounds all fields strictly to blueprint', () => {
  const state = createInitialProgress();
  state.profile = {
    name: '  عمر البطل الكبير جداً جداً  ',
    age: 99,
    avatar: 'boy',
    parentEmail: 'parent@example.com',
  };
  state.totalStars = -10;
  state.completedGameIds = ['letter-alif-trace', 'memory-stage-1'];

  const payload = buildBlueprintPayload('uid_123', state);
  assert.equal(payload.ownerId, 'uid_123');
  assert.equal('parentEmail' in payload, false);
  assert.equal(payload.childName.length <= 24, true);
  assert.equal(payload.childAge, 10);
  assert.equal(payload.totalStars, 0);
  assert.equal(payload.categoryCompleted.letters, 1);
  assert.equal(payload.categoryCompleted.memory, 1);
});

test('mergeLocalAndCloudProgress preserves union of stages and highest star count', () => {
  const local = createInitialProgress();
  local.profile = { name: 'سارة', age: 6, avatar: 'girl' };
  local.totalStars = 12;
  local.completedGameIds = ['letter-alif-trace', 'memory-stage-1'];

  const merged = mergeLocalAndCloudProgress(
    local,
    {
      ownerId: 'uid_abc',
      childName: 'سارة',
      childAge: 6,
      childAvatar: 'girl',
      totalStars: 25,
      streakDays: 4,
      completedGameIds: ['memory-stage-1', 'color-stage-1'],
    },
    'parent@example.com',
    'Parent Name'
  );

  assert.equal(merged.totalStars, 25);
  assert.equal(merged.streakDays, 4);
  assert.deepEqual(merged.completedGameIds, [
    'letter-alif-trace',
    'memory-stage-1',
    'color-stage-1',
  ]);
  assert.equal(merged.categoryCompleted.letters, 1);
  assert.equal(merged.categoryCompleted.memory, 1);
  assert.equal(merged.categoryCompleted.colors, 1);
  assert.equal(merged.profile?.parentEmail, 'parent@example.com');
});
