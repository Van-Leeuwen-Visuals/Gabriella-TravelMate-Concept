import test from 'node:test';
import assert from 'node:assert/strict';
import {
  acceptFriendRequest,
  addPostComment,
  adminToggleFeaturePost,
  adminToggleVerifyMember,
  createActivityPost,
  createInitialState,
  filterMembers,
  proposeMeetupInChat,
  respondToMeetup,
  sandboxSwitchUser,
  sendColdIntroOrFriendRequest,
  sendDirectMessage,
  toggleBookmarkPost,
  toggleLikePost,
} from './store';

test('filterMembers filters by country, language, interest, and verified status', () => {
  const state = createInitialState();
  const japan = filterMembers(
    state.members,
    { search: '', country: 'Japan', language: '', interest: '', verifiedOnly: false },
    state.currentUserId,
  );
  assert.equal(japan.length, 1);
  assert.equal(japan[0].username, 'haruto_kyoto');

  const coffee = filterMembers(
    state.members,
    { search: '', country: 'all', language: '', interest: 'coffee', verifiedOnly: true },
    state.currentUserId,
  );
  assert.ok(coffee.some((m) => m.username === 'mateo_mde'));
  assert.ok(coffee.every((m) => m.verified));
});

test('cold intro quota blocks on 4th intro for free tier and logs QUOTA_EXCEEDED', () => {
  let state = createInitialState(); // starts at 1/3 used
  const second = sendColdIntroOrFriendRequest(
    state,
    'user-mateo',
    'Hey Mateo, heading to Medellin next month and love specialty coffee.',
    true,
  );
  assert.equal(second.ok, true);
  state = second.state;

  const third = sendColdIntroOrFriendRequest(
    state,
    'user-elena',
    'Hey Amira, would love to see your ceramic studio in Marrakech!',
    true,
  );
  assert.equal(third.ok, true);
  state = third.state;

  const fourth = sendColdIntroOrFriendRequest(
    state,
    'user-noah',
    'Hey Noah, visiting Sydney later this year and love coastal walks.',
    true,
  );
  assert.equal(fourth.ok, false);
  assert.equal(fourth.permissionFailure?.code, 'QUOTA_EXCEEDED');
  assert.equal(fourth.state.auditLogs[0].eventType, 'QUOTA_EXCEEDED');
});

test('activities social feed supports create, like, bookmark, and comment on free tier', () => {
  const initial = createInitialState();
  const created = createActivityPost(initial, {
    title: 'Sunset kayak through Amsterdam canals',
    description: 'Rent a quiet kayak near Noord and paddle through the side canals before dusk.',
    city: 'Amsterdam',
    country: 'Netherlands',
    category: 'Water & Surf',
    bestTime: '18:30 - 20:00',
    mediaType: 'photo',
    mediaUrl: '/src/assets/images/hero_lisbon_locals_1798494532990.jpg',
  });
  assert.equal(created.ok, true);
  const postId = created.createdId!;

  const liked = toggleLikePost(created.state, postId);
  assert.equal(liked.posts[0].likedByIds.includes('user-sara'), true);

  const saved = toggleBookmarkPost(liked, postId);
  assert.equal(saved.posts[0].bookmarkedByIds.includes('user-sara'), true);

  const commented = addPostComment(saved, postId, 'Great tip, where do you rent the kayaks?');
  assert.equal(commented.ok, true);
  assert.equal(commented.state.posts[0].comments.length, 1);
});

test('friends requests, chat messages, meetup proposals, and admin actions work end-to-end', () => {
  let state = createInitialState();
  state = acceptFriendRequest(state, 'conn-2');
  assert.equal(state.connections.find((c) => c.id === 'conn-2')?.status, 'accepted');

  const msg = sendDirectMessage(state, 'conn-2', 'Excited for Kyoto!');
  assert.equal(msg.ok, true);

  const mp = proposeMeetupInChat(msg.state, 'conn-2', {
    title: 'Ramen dinner in Sakyo-ku',
    date: 'Fri 22 May',
    time: '19:30',
    location: 'Demachiyanagi Station',
    notes: 'Meet by exit 2',
  });
  assert.equal(mp.ok, true);
  const meetupId = mp.state.connections.find((c) => c.id === 'conn-2')!.meetups[0].id;
  const acceptedMp = respondToMeetup(mp.state, 'conn-2', meetupId, 'ACCEPTED');
  assert.equal(
    acceptedMp.connections.find((c) => c.id === 'conn-2')!.meetups[0].status,
    'ACCEPTED',
  );

  const adminState = sandboxSwitchUser(acceptedMp, 'nomad_pro', 'admin');
  const verifiedNoah = adminToggleVerifyMember(adminState, 'user-noah');
  assert.equal(verifiedNoah.members.find((m) => m.id === 'user-noah')?.verified, true);

  const featured = adminToggleFeaturePost(verifiedNoah, 'post-3');
  assert.equal(featured.posts.find((p) => p.id === 'post-3')?.featured, true);
});
