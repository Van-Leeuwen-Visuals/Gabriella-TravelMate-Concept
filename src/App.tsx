import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Info, X } from 'lucide-react';
import type {
  AppState,
  AppView,
  DiscoverFilters,
  MemberProfile,
  PermissionCheckResult,
  SubscriptionTier,
  UserRole,
} from './types/travel';
import {
  acceptFriendRequest,
  addPostComment,
  adminToggleFeaturePost,
  adminToggleVerifyMember,
  appendAuditLog,
  createActivityPost,
  createInitialState,
  deleteActivityPost,
  getColdIntrosUsed,
  getCurrentUser,
  loadState,
  proposeMeetupInChat,
  registerMember,
  removeConnection,
  respondToMeetup,
  sandboxSwitchUser,
  saveState,
  sendColdIntroOrFriendRequest,
  sendDirectMessage,
  switchAccount,
  toggleBookmarkPost,
  toggleLikePost,
  type CreatePostInput,
  type MeetupInput,
  type RegisterMemberInput,
} from './lib/store';
import { getTierDisplayName } from './lib/permissions';
import { Navbar } from './components/Navbar';
import { DiscoverView } from './components/DiscoverView';
import { WorldMapView } from './components/WorldMapView';
import { ActivitiesView } from './components/ActivitiesView';
import { MessagesView } from './components/MessagesView';
import { PricingView } from './components/PricingView';
import { HelpView } from './components/HelpView';
import { AdminView } from './components/AdminView';
import { PermissionModal } from './components/PermissionModal';
import { SandboxBar } from './components/SandboxBar';
import {
  AuthModal,
  CreateActivityPostModal,
  LocalProfileModal,
  ProposeMeetupModal,
} from './components/Modals';

const VALID_VIEWS: AppView[] = [
  'discover',
  'map',
  'activities',
  'messages',
  'pricing',
  'help',
  'admin',
];

function readHashView(): AppView {
  if (typeof window === 'undefined') return 'discover';
  const raw = window.location.hash.replace(/^#/, '') as AppView;
  return VALID_VIEWS.includes(raw) ? raw : 'discover';
}

interface ToastMessage {
  id: number;
  text: string;
  tone: 'success' | 'info';
}

const DEFAULT_FILTERS: DiscoverFilters = {
  search: '',
  country: 'all',
  language: '',
  interest: '',
  verifiedOnly: false,
};

export default function App() {
  const [state, setState] = useState<AppState>(() => loadState());
  const [activeView, setActiveView] = useState<AppView>(() => readHashView());
  const [filters, setFilters] = useState<DiscoverFilters>(DEFAULT_FILTERS);
  const [activitiesSavedOnly, setActivitiesSavedOnly] = useState(false);
  const [activitiesResetKey, setActivitiesResetKey] = useState(0);

  const [selectedProfileId, setSelectedProfileId] = useState<string | null>(null);
  const [activeConnectionId, setActiveConnectionId] = useState<string | null>(null);
  const [createPostOpen, setCreatePostOpen] = useState(false);
  const [proposeMeetupConnId, setProposeMeetupConnId] = useState<string | null>(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [blockedPermission, setBlockedPermission] = useState<PermissionCheckResult | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  useEffect(() => {
    saveState(state);
  }, [state]);

  useEffect(() => {
    const onHashChange = () => {
      setActiveView(readHashView());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const showToast = (text: string, tone: 'success' | 'info' = 'success') => {
    const id = Date.now();
    setToast({ id, text, tone });
    window.setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 3400);
  };

  const navigate = (view: AppView) => {
    setActiveView(view);
    if (view === 'activities') {
      setActivitiesSavedOnly(false);
    }
    if (typeof window !== 'undefined' && window.location.hash !== `#${view}`) {
      window.location.hash = view;
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const currentUser = useMemo(() => getCurrentUser(state), [state]);
  const coldIntrosUsed = useMemo(() => getColdIntrosUsed(state), [state]);

  const pendingRequestsCount = useMemo(() => {
    if (!currentUser) return 0;
    return state.connections.filter(
      (c) => c.status === 'pending' && c.recipientId === currentUser.id,
    ).length;
  }, [state.connections, currentUser]);

  const selectedProfile: MemberProfile | null = useMemo(() => {
    if (!selectedProfileId) return null;
    return state.members.find((m) => m.id === selectedProfileId) ?? null;
  }, [state.members, selectedProfileId]);

  const selectedProfilePosts = useMemo(() => {
    if (!selectedProfile) return [];
    return state.posts.filter((p) => p.authorId === selectedProfile.id);
  }, [state.posts, selectedProfile]);

  const existingProfileConnection = useMemo(() => {
    if (!currentUser || !selectedProfile) return null;
    return (
      state.connections.find(
        (c) =>
          (c.requesterId === currentUser.id && c.recipientId === selectedProfile.id) ||
          (c.requesterId === selectedProfile.id && c.recipientId === currentUser.id),
      ) ?? null
    );
  }, [state.connections, currentUser, selectedProfile]);

  const meetupPartnerName = useMemo(() => {
    if (!proposeMeetupConnId || !currentUser) return undefined;
    const conn = state.connections.find((c) => c.id === proposeMeetupConnId);
    if (!conn) return undefined;
    const otherId = conn.requesterId === currentUser.id ? conn.recipientId : conn.requesterId;
    return state.members.find((m) => m.id === otherId)?.name;
  }, [proposeMeetupConnId, currentUser, state.connections, state.members]);

  const handlePermissionBlocked = (result: PermissionCheckResult) => {
    if (result.code === 'DENIED' || result.code === 'QUOTA_EXCEEDED') {
      setState((prev) =>
        appendAuditLog(
          prev,
          result.code === 'QUOTA_EXCEEDED' ? 'QUOTA_EXCEEDED' : 'DENIED',
          `Blocked ${result.permission}`,
        ),
      );
    }
    setBlockedPermission(result);
  };

  const handleSandboxSwitch = (tier: SubscriptionTier, role: UserRole) => {
    setState((prev) => sandboxSwitchUser(prev, tier, role));
    showToast(`Switched to ${getTierDisplayName(tier, role)}`, 'info');
  };

  const handleResetDemo = () => {
    const fresh = createInitialState();
    setState(fresh);
    setFilters(DEFAULT_FILTERS);
    setActiveConnectionId(null);
    setSelectedProfileId(null);
    navigate('discover');
    showToast('Demo data reset', 'info');
  };

  const handleSendColdIntro = (targetUserId: string, introNote: string) => {
    const res = sendColdIntroOrFriendRequest(state, targetUserId, introNote, true);
    if (!res.ok) {
      setState(res.state);
      if (res.permissionFailure) {
        setBlockedPermission(res.permissionFailure);
      }
      return { ok: false, error: res.error };
    }
    setState(res.state);
    if (res.createdId) {
      setActiveConnectionId(res.createdId);
    }
    showToast('Intro sent. Chat is now open in Friends & Chat.');
    return { ok: true };
  };

  const handleAddFriendByUsername = (targetUserId: string) => {
    const res = sendColdIntroOrFriendRequest(
      state,
      targetUserId,
      'Hi! Would love to connect on Travel Friends.',
      false,
    );
    if (!res.ok) {
      if (res.permissionFailure) setBlockedPermission(res.permissionFailure);
      return;
    }
    setState(res.state);
    showToast('Friend request sent');
  };

  const handlePublishPost = (input: CreatePostInput) => {
    const res = createActivityPost(state, input);
    if (!res.ok) {
      if (res.permissionFailure) setBlockedPermission(res.permissionFailure);
      return { ok: false, error: res.error };
    }
    setState(res.state);
    showToast('Activity published to the feed');
    return { ok: true };
  };

  const handleProposeMeetup = (input: MeetupInput) => {
    if (!proposeMeetupConnId) return { ok: false, error: 'Select a chat first.' };
    const res = proposeMeetupInChat(state, proposeMeetupConnId, input);
    if (!res.ok) {
      if (res.permissionFailure) setBlockedPermission(res.permissionFailure);
      return { ok: false, error: res.error };
    }
    setState(res.state);
    showToast('Meetup proposal sent in chat');
    return { ok: true };
  };

  const handleSendMessage = (connectionId: string, text: string) => {
    const res = sendDirectMessage(state, connectionId, text);
    if (!res.ok) {
      if (res.permissionFailure) setBlockedPermission(res.permissionFailure);
      return { ok: false, error: res.error };
    }
    setState(res.state);
    return { ok: true };
  };

  const handleAddComment = (postId: string, text: string) => {
    const res = addPostComment(state, postId, text);
    if (!res.ok) {
      if (res.permissionFailure) setBlockedPermission(res.permissionFailure);
      return { ok: false, error: res.error };
    }
    setState(res.state);
    return { ok: true };
  };

  const handleRegister = (input: RegisterMemberInput) => {
    const res = registerMember(state, input);
    if (!res.ok) return { ok: false, error: res.error };
    setState(res.state);
    showToast('Welcome to Travel Friends');
    return { ok: true };
  };

  return (
    <div className="min-h-screen bg-[#F6F7F9] text-[#111827] flex flex-col">
      <Navbar
        activeView={activeView}
        currentUser={currentUser}
        pendingRequestsCount={pendingRequestsCount}
        onNavigate={navigate}
        onOpenSavedPosts={() => {
          setActivitiesSavedOnly(true);
          setActivitiesResetKey((k) => k + 1);
          setActiveView('activities');
          if (typeof window !== 'undefined') window.location.hash = 'activities';
        }}
        onOpenAuth={() => setAuthOpen(true)}
        onSignOut={() => {
          setState((prev) => switchAccount(prev, null));
          showToast('Signed out', 'info');
        }}
      />

      <main className="flex-1 pb-20">
        {activeView === 'discover' ? (
          <DiscoverView
            currentUser={currentUser}
            members={state.members}
            posts={state.posts}
            filters={filters}
            onChangeFilters={setFilters}
            onOpenProfile={(member) => setSelectedProfileId(member.id)}
            onOpenMap={() => navigate('map')}
            onPermissionBlocked={handlePermissionBlocked}
          />
        ) : null}

        {activeView === 'map' ? (
          <WorldMapView
            currentUser={currentUser}
            members={state.members}
            filters={filters}
            onChangeFilters={setFilters}
            onOpenProfile={(member) => setSelectedProfileId(member.id)}
            onSwitchToList={() => navigate('discover')}
            onPermissionBlocked={handlePermissionBlocked}
          />
        ) : null}

        {activeView === 'activities' ? (
          <ActivitiesView
            key={activitiesResetKey}
            currentUser={currentUser}
            members={state.members}
            posts={state.posts}
            initialSavedOnly={activitiesSavedOnly}
            onOpenCreatePost={() => {
              if (!currentUser) {
                setAuthOpen(true);
                return;
              }
              setCreatePostOpen(true);
            }}
            onOpenProfile={(member) => setSelectedProfileId(member.id)}
            onToggleLike={(postId) => {
              if (!currentUser) {
                setAuthOpen(true);
                return;
              }
              setState((prev) => toggleLikePost(prev, postId));
            }}
            onToggleBookmark={(postId) => {
              if (!currentUser) {
                setAuthOpen(true);
                return;
              }
              setState((prev) => toggleBookmarkPost(prev, postId));
            }}
            onAddComment={handleAddComment}
            onDeletePost={(postId) => {
              setState((prev) => deleteActivityPost(prev, postId));
              showToast('Post removed', 'info');
            }}
          />
        ) : null}

        {activeView === 'messages' ? (
          <MessagesView
            currentUser={currentUser}
            members={state.members}
            connections={state.connections}
            activeConnectionId={activeConnectionId}
            onSelectConnection={setActiveConnectionId}
            onOpenProfile={(member) => setSelectedProfileId(member.id)}
            onOpenProposeMeetup={(connId) => setProposeMeetupConnId(connId)}
            onSendMessage={handleSendMessage}
            onRespondMeetup={(connId, meetupId, decision) => {
              setState((prev) => respondToMeetup(prev, connId, meetupId, decision));
              showToast(
                decision === 'ACCEPTED' ? 'Meetup confirmed' : 'Meetup declined',
                decision === 'ACCEPTED' ? 'success' : 'info',
              );
            }}
            onAddFriend={handleAddFriendByUsername}
            onAcceptRequest={(connId) => {
              setState((prev) => acceptFriendRequest(prev, connId));
              setActiveConnectionId(connId);
              showToast('Friend request accepted');
            }}
            onRemoveConnection={(connId) => {
              setState((prev) => removeConnection(prev, connId));
              if (activeConnectionId === connId) setActiveConnectionId(null);
              showToast('Connection removed', 'info');
            }}
            onOpenAuth={() => setAuthOpen(true)}
          />
        ) : null}

        {activeView === 'pricing' ? (
          <PricingView
            currentUser={currentUser}
            onSelectPlan={(tier, role) => handleSandboxSwitch(tier, role)}
            onOpenHelp={() => navigate('help')}
          />
        ) : null}

        {activeView === 'help' ? <HelpView onNavigate={navigate} /> : null}

        {activeView === 'admin' ? (
          <AdminView
            currentUser={currentUser}
            members={state.members}
            posts={state.posts}
            connections={state.connections}
            auditLogs={state.auditLogs}
            onToggleVerify={(memberId) => {
              setState((prev) => adminToggleVerifyMember(prev, memberId));
              showToast('Verification status updated');
            }}
            onToggleFeaturePost={(postId) => {
              setState((prev) => adminToggleFeaturePost(prev, postId));
              showToast('Featured status updated');
            }}
            onDeletePost={(postId) => {
              setState((prev) => deleteActivityPost(prev, postId));
              showToast('Post deleted by moderator', 'info');
            }}
          />
        ) : null}
      </main>

      <SandboxBar
        currentUser={currentUser}
        coldIntrosUsed={coldIntrosUsed}
        onSwitchPreset={handleSandboxSwitch}
        onResetDemo={handleResetDemo}
      />

      <LocalProfileModal
        member={selectedProfile}
        currentUser={currentUser}
        coldIntrosUsed={coldIntrosUsed}
        memberPosts={selectedProfilePosts}
        existingConnection={existingProfileConnection}
        onClose={() => setSelectedProfileId(null)}
        onSendColdIntro={handleSendColdIntro}
        onOpenExistingChat={(connId) => {
          setActiveConnectionId(connId);
          navigate('messages');
        }}
        onOpenAuth={() => setAuthOpen(true)}
      />

      <CreateActivityPostModal
        open={createPostOpen}
        defaultCity={currentUser?.city ?? ''}
        defaultCountry={currentUser?.country ?? ''}
        onClose={() => setCreatePostOpen(false)}
        onPublish={handlePublishPost}
      />

      <ProposeMeetupModal
        open={Boolean(proposeMeetupConnId)}
        partnerName={meetupPartnerName}
        onClose={() => setProposeMeetupConnId(null)}
        onSubmit={handleProposeMeetup}
      />

      <AuthModal
        open={authOpen}
        members={state.members}
        currentUserId={state.currentUserId}
        onClose={() => setAuthOpen(false)}
        onSelectDemoAccount={(userId) => {
          setState((prev) => switchAccount(prev, userId));
          const acc = state.members.find((m) => m.id === userId);
          if (acc) showToast(`Signed in as ${acc.name}`, 'info');
        }}
        onRegister={handleRegister}
      />

      <PermissionModal
        result={blockedPermission}
        onClose={() => setBlockedPermission(null)}
        onComparePlans={() => navigate('pricing')}
        onQuickSwitch={handleSandboxSwitch}
        onOpenAuth={() => setAuthOpen(true)}
      />

      {toast ? (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-16 sm:bottom-4 right-4 z-50 max-w-xs bg-[#111827] text-white text-xs font-medium px-3.5 py-2.5 rounded-xl shadow-lg flex items-center gap-2 border border-[#1F2937]"
        >
          {toast.tone === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-[#5EEAD4] shrink-0" aria-hidden="true" />
          ) : (
            <Info className="w-4 h-4 text-[#93C5FD] shrink-0" aria-hidden="true" />
          )}
          <span className="leading-snug">{toast.text}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Dismiss notification"
            className="ml-1 text-[#9CA3AF] hover:text-white"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      ) : null}
    </div>
  );
}
