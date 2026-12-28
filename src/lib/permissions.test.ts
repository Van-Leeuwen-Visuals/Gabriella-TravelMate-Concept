import test from 'node:test';
import assert from 'node:assert/strict';
import { SEED_MEMBERS } from '../data/seedData';
import { checkPermission, FREE_COLD_INTRO_LIMIT, getEffectiveTier } from './permissions';

const freeTraveler = SEED_MEMBERS.find((m) => m.id === 'user-sara')!;
const localHost = SEED_MEMBERS.find((m) => m.id === 'user-tiago')!;
const adminUser = SEED_MEMBERS.find((m) => m.id === 'user-maya')!;

test('free traveler enforces 3 cold intros and locks advanced filters', () => {
  assert.equal(checkPermission(freeTraveler, 'locals:advanced_filters', 0).allowed, false);
  assert.equal(checkPermission(freeTraveler, 'activities:full_access', 0).allowed, true);
  assert.equal(
    checkPermission(freeTraveler, 'messages:cold_intro', FREE_COLD_INTRO_LIMIT - 1).allowed,
    true,
  );
  const blocked = checkPermission(freeTraveler, 'messages:cold_intro', FREE_COLD_INTRO_LIMIT);
  assert.equal(blocked.allowed, false);
  assert.equal(blocked.code, 'QUOTA_EXCEEDED');
});

test('local host inherits explorer perks for free', () => {
  assert.equal(getEffectiveTier(localHost), 'explorer');
  assert.equal(checkPermission(localHost, 'locals:advanced_filters', 0).allowed, true);
  assert.equal(checkPermission(localHost, 'messages:cold_intro', 25).allowed, true);
  assert.equal(checkPermission(localHost, 'admin:moderate', 0).allowed, false);
});

test('admin user can moderate and bypasses tier limits', () => {
  assert.equal(checkPermission(adminUser, 'admin:moderate', 0).allowed, true);
  assert.equal(checkPermission(adminUser, 'locals:advanced_filters', 0).allowed, true);
});
