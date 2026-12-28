import { useMemo, useState } from 'react';
import { Calendar, Check, Search, Send, UserPlus, X } from 'lucide-react';
import type { FriendConnection, MemberProfile } from '../types/travel';
import { Avatar } from './Avatar';

interface MessagesViewProps {
  currentUser: MemberProfile | null;
  members: MemberProfile[];
  connections: FriendConnection[];
  activeConnectionId: string | null;
  onSelectConnection: (id: string) => void;
  onOpenProfile: (member: MemberProfile) => void;
  onOpenProposeMeetup: (connectionId: string) => void;
  onSendMessage: (connectionId: string, text: string) => { ok: boolean; error?: string };
  onRespondMeetup: (
    connectionId: string,
    meetupId: string,
    decision: 'ACCEPTED' | 'DECLINED',
  ) => void;
  onAddFriend: (targetUserId: string) => void;
  onAcceptRequest: (connectionId: string) => void;
  onRemoveConnection: (connectionId: string) => void;
  onOpenAuth: () => void;
}

type SubView = 'chats' | 'friends' | 'requests';

export function MessagesView({
  currentUser,
  members,
  connections,
  activeConnectionId,
  onSelectConnection,
  onOpenProfile,
  onOpenProposeMeetup,
  onSendMessage,
  onRespondMeetup,
  onAddFriend,
  onAcceptRequest,
  onRemoveConnection,
  onOpenAuth,
}: MessagesViewProps) {
  const [subView, setSubView] = useState<SubView>('chats');
  const [draft, setDraft] = useState('');
  const [friendFilter, setFriendFilter] = useState('');
  const [usernameQuery, setUsernameQuery] = useState('');

  if (!currentUser) {
    return (
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-16 text-center">
        <div className="max-w-sm mx-auto bg-white border border-[#E5E7EB] rounded-xl p-8">
          <h1 className="font-display text-xl font-bold text-[#111827]">Sign in to view Messages</h1>
          <p className="mt-2 text-sm text-[#4B5563]">
            Connect with locals, manage friend requests, and plan meetups.
          </p>
          <button
            type="button"
            onClick={onOpenAuth}
            className="mt-5 px-4 py-2 text-sm font-medium text-white bg-[#111827] hover:bg-[#1F2937] rounded-lg"
          >
            Sign In
          </button>
        </div>
      </div>
    );
  }

  const getPeer = (conn: FriendConnection): MemberProfile | undefined => {
    const peerId = conn.requesterId === currentUser.id ? conn.recipientId : conn.requesterId;
    return members.find((m) => m.id === peerId);
  };

  const myConnections = connections.filter(
    (c) => c.requesterId === currentUser.id || c.recipientId === currentUser.id,
  );
  const acceptedConnections = myConnections.filter((c) => c.status === 'accepted');
  const incomingRequests = myConnections.filter(
    (c) => c.status === 'pending' && c.recipientId === currentUser.id,
  );
  const sentRequests = myConnections.filter(
    (c) => c.status === 'pending' && c.requesterId === currentUser.id,
  );

  const activeConnection =
    acceptedConnections.find((c) => c.id === activeConnectionId) ??
    acceptedConnections[0] ??
    null;

  const filteredFriends = useMemo(() => {
    const q = friendFilter.trim().toLowerCase();
    return acceptedConnections.filter((conn) => {
      const peer = getPeer(conn);
      if (!peer) return false;
      if (!q) return true;
      return (
        peer.name.toLowerCase().includes(q) ||
        peer.username.toLowerCase().includes(q) ||
        peer.city.toLowerCase().includes(q)
      );
    });
  }, [acceptedConnections, friendFilter, members, currentUser.id]);

  const usernameMatches = useMemo(() => {
    const clean = usernameQuery.trim().replace(/^@/, '').toLowerCase();
    return members.filter((m) => {
      if (m.id === currentUser.id) return false;
      if (!clean) return true;
      return (
        m.username.toLowerCase().includes(clean) ||
        m.name.toLowerCase().includes(clean) ||
        m.city.toLowerCase().includes(clean)
      );
    });
  }, [members, usernameQuery, currentUser.id]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeConnection) return;
    const res = onSendMessage(activeConnection.id, draft);
    if (res.ok) setDraft('');
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-7 space-y-5">
      {/* Header & Sub-Tab Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#111827]">
            Friends & Chat
          </h1>
          <p className="mt-0.5 text-xs font-mono text-[#6B7280]">@{currentUser.username}</p>
        </div>

        <div
          role="tablist"
          aria-label="Friends and Chat sections"
          className="inline-flex items-center p-1 bg-[#EAECEF] rounded-lg self-start"
        >
          <button
            type="button"
            role="tab"
            aria-selected={subView === 'chats'}
            onClick={() => setSubView('chats')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap tabular-nums ${
              subView === 'chats'
                ? 'bg-white text-[#111827] shadow-xs'
                : 'text-[#4B5563] hover:text-[#111827]'
            }`}
          >
            Chats ({acceptedConnections.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={subView === 'friends'}
            onClick={() => setSubView('friends')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap tabular-nums ${
              subView === 'friends'
                ? 'bg-white text-[#111827] shadow-xs'
                : 'text-[#4B5563] hover:text-[#111827]'
            }`}
          >
            Friends ({acceptedConnections.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={subView === 'requests'}
            onClick={() => setSubView('requests')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap tabular-nums ${
              subView === 'requests'
                ? 'bg-white text-[#111827] shadow-xs'
                : 'text-[#4B5563] hover:text-[#111827]'
            }`}
          >
            Requests
            {incomingRequests.length > 0 ? (
              <span className="px-1.5 py-0.5 text-[10px] font-semibold bg-[#0F766E] text-white rounded-full">
                {incomingRequests.length}
              </span>
            ) : null}
          </button>
        </div>
      </div>

      {/* Sub-View A: Chats */}
      {subView === 'chats' ? (
        acceptedConnections.length === 0 ? (
          <div className="p-10 bg-white border border-[#E5E7EB] rounded-xl text-center">
            <p className="text-sm font-semibold text-[#111827]">No active chats yet</p>
            <p className="mt-1 text-xs text-[#4B5563]">
              Accept an incoming request or say hello to a local to start chatting.
            </p>
            <button
              type="button"
              onClick={() => setSubView('requests')}
              className="mt-4 px-4 py-2 text-xs font-medium text-white bg-[#111827] hover:bg-[#1F2937] rounded-lg"
            >
              View Requests
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 bg-white border border-[#E5E7EB] rounded-xl overflow-hidden min-h-[540px]">
            {/* Left Sidebar */}
            <aside
              aria-label="Conversation list"
              className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-[#E5E7EB] divide-y divide-[#F3F4F6]"
            >
              {acceptedConnections.map((conn) => {
                const peer = getPeer(conn);
                if (!peer) return null;
                const selected = activeConnection?.id === conn.id;
                const last = conn.messages.at(-1);

                return (
                  <button
                    key={conn.id}
                    type="button"
                    onClick={() => onSelectConnection(conn.id)}
                    className={`w-full text-left p-4 flex items-start gap-3 transition-colors ${
                      selected ? 'bg-[#F0FDFA]/70' : 'hover:bg-[#FAFAFA]'
                    }`}
                  >
                    <Avatar
                      src={peer.avatarUrl}
                      name={peer.name}
                      initials={peer.initials}
                      size="sm"
                      verified={peer.verified}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-[#111827] truncate">
                          {peer.name}
                        </span>
                        <span className="text-[11px] font-mono tabular-nums text-[#6B7280]">
                          {last?.timestamp ?? conn.createdAt}
                        </span>
                      </div>
                      <p className="text-xs text-[#6B7280] truncate">
                        {peer.city}, {peer.country}
                      </p>
                      <p className="mt-0.5 text-xs text-[#4B5563] truncate">
                        {last?.text ?? conn.introNote ?? 'Connected'}
                      </p>
                    </div>
                  </button>
                );
              })}
            </aside>

            {/* Active Chat Thread */}
            {activeConnection ? (
              (() => {
                const peer = getPeer(activeConnection);
                if (!peer) return null;
                return (
                  <section className="lg:col-span-8 flex flex-col justify-between">
                    <div>
                      <div className="px-5 py-3.5 border-b border-[#E5E7EB] flex flex-wrap items-center justify-between gap-3">
                        <button
                          type="button"
                          onClick={() => onOpenProfile(peer)}
                          className="flex items-center gap-3 text-left group"
                        >
                          <Avatar
                            src={peer.avatarUrl}
                            name={peer.name}
                            initials={peer.initials}
                            size="sm"
                            verified={peer.verified}
                          />
                          <div>
                            <p className="text-sm font-semibold text-[#111827] group-hover:underline">
                              {peer.name}
                            </p>
                            <p className="text-xs text-[#6B7280]">
                              @{peer.username} · {peer.city}, {peer.country}
                            </p>
                          </div>
                        </button>

                        <button
                          type="button"
                          onClick={() => onOpenProposeMeetup(activeConnection.id)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#111827] border border-[#D1D5DB] hover:bg-[#F3F4F6] rounded-lg whitespace-nowrap"
                        >
                          <Calendar className="w-3.5 h-3.5 text-[#0F766E]" aria-hidden="true" />
                          Propose Meetup
                        </button>
                      </div>

                      {/* Meetup Proposal Cards */}
                      {activeConnection.meetups.length > 0 ? (
                        <div className="px-5 pt-4 space-y-2.5">
                          {activeConnection.meetups.map((mp) => {
                            const canRespond =
                              mp.status === 'PROPOSED' && mp.proposerId !== currentUser.id;
                            return (
                              <div
                                key={mp.id}
                                className="p-3.5 rounded-lg bg-[#F9FAFB] border border-[#E5E7EB] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                              >
                                <div className="text-xs">
                                  <p className="font-semibold text-[#111827]">
                                    {mp.title}{' '}
                                    <span
                                      className={`ml-1.5 font-mono text-[11px] ${
                                        mp.status === 'ACCEPTED'
                                          ? 'text-[#0F766E]'
                                          : mp.status === 'DECLINED'
                                            ? 'text-[#B91C1C]'
                                            : 'text-[#B45309]'
                                      }`}
                                    >
                                      {mp.status}
                                    </span>
                                  </p>
                                  <p className="mt-0.5 text-[#4B5563] font-mono tabular-nums">
                                    {mp.date} · {mp.time} · {mp.location}
                                  </p>
                                  {mp.notes ? (
                                    <p className="mt-0.5 text-[#6B7280]">{mp.notes}</p>
                                  ) : null}
                                </div>

                                {canRespond ? (
                                  <div className="flex items-center gap-2 shrink-0">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        onRespondMeetup(activeConnection.id, mp.id, 'ACCEPTED')
                                      }
                                      className="px-3 py-1.5 text-xs font-medium text-white bg-[#0F766E] hover:bg-[#115E59] rounded-md"
                                    >
                                      Accept
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        onRespondMeetup(activeConnection.id, mp.id, 'DECLINED')
                                      }
                                      className="px-3 py-1.5 text-xs font-medium text-[#4B5563] border border-[#D1D5DB] hover:bg-white rounded-md"
                                    >
                                      Decline
                                    </button>
                                  </div>
                                ) : null}
                              </div>
                            );
                          })}
                        </div>
                      ) : null}

                      {/* Messages */}
                      <div className="p-5 space-y-3 max-h-[340px] overflow-y-auto">
                        {activeConnection.messages.length === 0 ? (
                          <p className="text-xs text-[#6B7280] text-center py-8">
                            Start the conversation with {peer.name.split(' ')[0]}.
                          </p>
                        ) : (
                          activeConnection.messages.map((msg) => {
                            const mine = msg.senderId === currentUser.id;
                            return (
                              <div
                                key={msg.id}
                                className={`flex flex-col ${mine ? 'items-end' : 'items-start'}`}
                              >
                                <div
                                  className={`max-w-[78%] px-3.5 py-2.5 rounded-xl text-sm leading-relaxed ${
                                    mine
                                      ? 'bg-[#111827] text-white'
                                      : 'bg-[#F3F4F6] text-[#111827]'
                                  }`}
                                >
                                  {msg.text}
                                </div>
                                <span className="mt-1 text-[11px] font-mono tabular-nums text-[#6B7280]">
                                  {msg.timestamp}
                                </span>
                              </div>
                            );
                          })
                        )}
                      </div>
                    </div>

                    <form
                      onSubmit={handleSend}
                      className="p-3.5 border-t border-[#E5E7EB] bg-[#FAFAFA] flex items-center gap-2"
                    >
                      <label htmlFor="chat-composer" className="sr-only">
                        Write a message to {peer.name}
                      </label>
                      <input
                        id="chat-composer"
                        type="text"
                        value={draft}
                        onChange={(e) => setDraft(e.target.value)}
                        placeholder={`Message ${peer.name.split(' ')[0]}...`}
                        className="flex-1 px-3.5 py-2 text-sm bg-white border border-[#D1D5DB] rounded-lg focus:outline-none focus:border-[#0F766E]"
                      />
                      <button
                        type="submit"
                        className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-[#111827] hover:bg-[#1F2937] rounded-lg whitespace-nowrap"
                      >
                        <Send className="w-3.5 h-3.5" aria-hidden="true" />
                        Send
                      </button>
                    </form>
                  </section>
                );
              })()
            ) : null}
          </div>
        )
      ) : null}

      {/* Sub-View B: Friends List */}
      {subView === 'friends' ? (
        <div className="space-y-4">
          <div className="relative max-w-md">
            <label htmlFor="friends-filter" className="sr-only">
              Filter friends by name or username
            </label>
            <Search
              className="w-4 h-4 text-[#6B7280] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="friends-filter"
              type="search"
              value={friendFilter}
              onChange={(e) => setFriendFilter(e.target.value)}
              placeholder="Filter your friends by name or @username..."
              className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-[#E5E7EB] rounded-lg focus:outline-none focus:border-[#0F766E]"
            />
          </div>

          {filteredFriends.length === 0 ? (
            <div className="p-8 bg-white border border-[#E5E7EB] rounded-xl text-center text-sm text-[#4B5563]">
              No matching friends found.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredFriends.map((conn) => {
                const peer = getPeer(conn);
                if (!peer) return null;
                const directionLabel =
                  conn.requesterId === currentUser.id ? 'You added' : 'Added you';

                return (
                  <article
                    key={conn.id}
                    className="bg-white border border-[#E5E7EB] rounded-xl p-5 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-start gap-3">
                        <Avatar
                          src={peer.avatarUrl}
                          name={peer.name}
                          initials={peer.initials}
                          size="md"
                          verified={peer.verified}
                        />
                        <div className="min-w-0">
                          <h2 className="font-display text-base font-semibold text-[#111827] truncate">
                            {peer.name}
                          </h2>
                          <p className="text-xs font-mono text-[#6B7280]">@{peer.username}</p>
                          <p className="mt-0.5 text-xs text-[#4B5563]">
                            {peer.city}, {peer.country} · {directionLabel}
                          </p>
                        </div>
                      </div>
                      <p className="mt-3 text-xs text-[#4B5563] leading-relaxed">{peer.tagline}</p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-[#F3F4F6] flex items-center justify-between gap-2">
                      <div className="flex items-center gap-3 text-xs">
                        <button
                          type="button"
                          onClick={() => onOpenProfile(peer)}
                          className="font-medium text-[#111827] hover:underline"
                        >
                          Profile
                        </button>
                        <button
                          type="button"
                          onClick={() => onRemoveConnection(conn.id)}
                          className="text-[#6B7280] hover:text-[#B91C1C]"
                        >
                          Unfriend
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          onSelectConnection(conn.id);
                          setSubView('chats');
                        }}
                        className="px-3 py-1.5 text-xs font-medium text-white bg-[#111827] hover:bg-[#1F2937] rounded-lg"
                      >
                        Message
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      ) : null}

      {/* Sub-View C: Add Friends & Requests */}
      {subView === 'requests' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Username Search */}
          <div className="lg:col-span-6 bg-white border border-[#E5E7EB] rounded-xl p-5 space-y-4">
            <h2 className="font-display text-base font-semibold text-[#111827]">
              Find Friends by Username
            </h2>
            <div className="relative">
              <label htmlFor="username-search" className="sr-only">
                Search username
              </label>
              <Search
                className="w-4 h-4 text-[#6B7280] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="username-search"
                type="search"
                value={usernameQuery}
                onChange={(e) => setUsernameQuery(e.target.value)}
                placeholder="Search @username, name, or city..."
                className="w-full pl-9 pr-3 py-2 text-sm bg-[#F9FAFB] border border-[#E5E7EB] rounded-lg focus:outline-none focus:border-[#0F766E] focus:bg-white"
              />
            </div>

            <div className="divide-y divide-[#F3F4F6]">
              {usernameMatches.map((member) => {
                const existing = myConnections.find(
                  (c) => c.requesterId === member.id || c.recipientId === member.id,
                );

                return (
                  <div
                    key={member.id}
                    className="py-3 flex items-center justify-between gap-3"
                  >
                    <button
                      type="button"
                      onClick={() => onOpenProfile(member)}
                      className="flex items-center gap-3 text-left min-w-0"
                    >
                      <Avatar
                        src={member.avatarUrl}
                        name={member.name}
                        initials={member.initials}
                        size="sm"
                        verified={member.verified}
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-[#111827] truncate">
                          {member.name}
                        </p>
                        <p className="text-xs text-[#6B7280] truncate">
                          @{member.username} · {member.city}
                        </p>
                      </div>
                    </button>

                    {!existing ? (
                      <button
                        type="button"
                        onClick={() => onAddFriend(member.id)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-white bg-[#111827] hover:bg-[#1F2937] rounded-lg whitespace-nowrap shrink-0"
                      >
                        <UserPlus className="w-3.5 h-3.5" aria-hidden="true" />
                        Add Friend
                      </button>
                    ) : existing.status === 'accepted' ? (
                      <button
                        type="button"
                        onClick={() => {
                          onSelectConnection(existing.id);
                          setSubView('chats');
                        }}
                        className="px-3 py-1.5 text-xs font-medium text-[#0F766E] border border-[#99F6E4] bg-[#F0FDFA] rounded-lg whitespace-nowrap shrink-0"
                      >
                        Friends · Chat
                      </button>
                    ) : existing.recipientId === currentUser.id ? (
                      <button
                        type="button"
                        onClick={() => onAcceptRequest(existing.id)}
                        className="px-3 py-1.5 text-xs font-medium text-white bg-[#0F766E] hover:bg-[#115E59] rounded-lg whitespace-nowrap shrink-0"
                      >
                        Accept Request
                      </button>
                    ) : (
                      <span className="text-xs text-[#6B7280] whitespace-nowrap shrink-0">
                        Request Sent
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right: Incoming & Sent Requests */}
          <div className="lg:col-span-6 space-y-5">
            <div className="bg-white border border-[#E5E7EB] rounded-xl p-5">
              <h2 className="font-display text-base font-semibold text-[#111827]">
                Friend Requests Received ({incomingRequests.length})
              </h2>

              {incomingRequests.length === 0 ? (
                <p className="mt-3 text-xs text-[#6B7280]">No pending incoming requests.</p>
              ) : (
                <div className="mt-3 divide-y divide-[#F3F4F6]">
                  {incomingRequests.map((req) => {
                    const peer = getPeer(req);
                    if (!peer) return null;
                    return (
                      <div key={req.id} className="py-3.5 space-y-2.5">
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-3 min-w-0">
                            <Avatar
                              src={peer.avatarUrl}
                              name={peer.name}
                              initials={peer.initials}
                              size="sm"
                              verified={peer.verified}
                            />
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-[#111827] truncate">
                                {peer.name}
                              </p>
                              <p className="text-xs text-[#6B7280] truncate">
                                @{peer.username} · {peer.city}, {peer.country}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => onAcceptRequest(req.id)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-white bg-[#0F766E] hover:bg-[#115E59] rounded-lg"
                            >
                              <Check className="w-3.5 h-3.5" aria-hidden="true" />
                              Accept
                            </button>
                            <button
                              type="button"
                              onClick={() => onRemoveConnection(req.id)}
                              aria-label={`Decline request from ${peer.name}`}
                              className="p-1.5 text-[#6B7280] hover:text-[#B91C1C] border border-[#E5E7EB] rounded-lg"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                        {req.introNote ? (
                          <p className="text-xs text-[#4B5563] bg-[#F9FAFB] rounded-lg p-2.5">
                            {req.introNote}
                          </p>
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="bg-white border border-[#E5E7EB] rounded-xl p-5">
              <h2 className="font-display text-base font-semibold text-[#111827]">
                Sent Requests ({sentRequests.length})
              </h2>
              {sentRequests.length === 0 ? (
                <p className="mt-3 text-xs text-[#6B7280]">No outgoing requests waiting.</p>
              ) : (
                <div className="mt-3 divide-y divide-[#F3F4F6]">
                  {sentRequests.map((req) => {
                    const peer = getPeer(req);
                    if (!peer) return null;
                    return (
                      <div
                        key={req.id}
                        className="py-3 flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <Avatar
                            src={peer.avatarUrl}
                            name={peer.name}
                            initials={peer.initials}
                            size="xs"
                          />
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-[#111827] truncate">
                              {peer.name}
                            </p>
                            <p className="text-xs text-[#6B7280]">@{peer.username}</p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemoveConnection(req.id)}
                          className="text-xs text-[#6B7280] hover:text-[#B91C1C] font-medium"
                        >
                          Cancel Request
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
