import { useState } from 'react';
import { ShieldAlert } from 'lucide-react';
import type {
  ActivityPost,
  AuditLogEntry,
  FriendConnection,
  MemberProfile,
} from '../types/travel';
import { Avatar } from './Avatar';

interface AdminViewProps {
  currentUser: MemberProfile | null;
  members: MemberProfile[];
  posts: ActivityPost[];
  connections: FriendConnection[];
  auditLogs: AuditLogEntry[];
  onToggleVerify: (memberId: string) => void;
  onToggleFeaturePost: (postId: string) => void;
  onDeletePost: (postId: string) => void;
}

type AdminTab = 'users' | 'posts' | 'audit';

export function AdminView({
  currentUser,
  members,
  posts,
  connections,
  auditLogs,
  onToggleVerify,
  onToggleFeaturePost,
  onDeletePost,
}: AdminViewProps) {
  const [tab, setTab] = useState<AdminTab>('users');

  if (!currentUser || currentUser.role !== 'admin') {
    return (
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-16 text-center">
        <div className="max-w-md mx-auto bg-white border border-[#E5E7EB] rounded-xl p-8">
          <ShieldAlert className="w-7 h-7 text-[#B45309] mx-auto" aria-hidden="true" />
          <h1 className="mt-3 font-display text-xl font-bold text-[#111827]">
            Admin access required
          </h1>
          <p className="mt-1.5 text-sm text-[#4B5563]">
            Switch to the Admin role in the Dev Sandbox drawer to view moderation tools.
          </p>
        </div>
      </div>
    );
  }

  const totalComments = posts.reduce((acc, p) => acc + p.comments.length, 0);

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-7 space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#111827]">
          Admin Moderation
        </h1>
        <p className="mt-0.5 text-sm text-[#4B5563]">
          Member verification, activity feed moderation, and permission audit log.
        </p>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Community Members', value: members.length },
          { label: 'Activity Posts', value: posts.length },
          { label: 'Feed Comments', value: totalComments },
          { label: 'Friend Connections', value: connections.length },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="bg-white border border-[#E5E7EB] rounded-xl p-4"
          >
            <p className="text-xs text-[#6B7280]">{kpi.label}</p>
            <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#111827]">
              {kpi.value}
            </p>
          </div>
        ))}
      </div>

      {/* Tabbed Workspace */}
      <div
        role="tablist"
        aria-label="Admin sections"
        className="inline-flex items-center p-1 bg-[#EAECEF] rounded-lg"
      >
        {(
          [
            { id: 'users', label: `Users & Verification (${members.length})` },
            { id: 'posts', label: `Activities Moderation (${posts.length})` },
            { id: 'audit', label: `Audit Log (${auditLogs.length})` },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={tab === item.id}
            onClick={() => setTab(item.id)}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap tabular-nums ${
              tab === item.id
                ? 'bg-white text-[#111827] shadow-xs'
                : 'text-[#4B5563] hover:text-[#111827]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Users Table */}
      {tab === 'users' ? (
        <div className="bg-white border border-[#E5E7EB] rounded-xl overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-[#E5E7EB] bg-[#FAFAFA] text-xs font-semibold text-[#111827]">
                <th className="py-3 px-4">Member</th>
                <th className="py-3 px-4">Location</th>
                <th className="py-3 px-4">Role / Tier</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3F4F6]">
              {members.map((m) => (
                <tr key={m.id} className="hover:bg-[#FAFAFA]">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2.5">
                      <Avatar
                        src={m.avatarUrl}
                        name={m.name}
                        initials={m.initials}
                        size="xs"
                        verified={m.verified}
                      />
                      <div>
                        <p className="font-medium text-[#111827]">{m.name}</p>
                        <p className="text-xs font-mono text-[#6B7280]">@{m.username}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-xs text-[#4B5563]">
                    {m.city}, {m.country}
                  </td>
                  <td className="py-3 px-4 text-xs font-mono text-[#4B5563]">
                    {m.role} · {m.tier}
                  </td>
                  <td className="py-3 px-4 text-xs">
                    <span
                      className={
                        m.verified
                          ? 'text-[#0F766E] font-medium'
                          : 'text-[#6B7280]'
                      }
                    >
                      {m.verified ? 'Verified' : 'Unverified'}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => onToggleVerify(m.id)}
                      className="px-3 py-1.5 text-xs font-medium border border-[#D1D5DB] hover:bg-[#F3F4F6] rounded-lg text-[#111827] whitespace-nowrap"
                    >
                      {m.verified ? 'Revoke Verify' : 'Verify Member'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}

      {/* Posts Table */}
      {tab === 'posts' ? (
        <div className="bg-white border border-[#E5E7EB] rounded-xl overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-[#E5E7EB] bg-[#FAFAFA] text-xs font-semibold text-[#111827]">
                <th className="py-3 px-4">Activity Post</th>
                <th className="py-3 px-4">Location</th>
                <th className="py-3 px-4">Highlight</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3F4F6]">
              {posts.map((p) => (
                <tr key={p.id} className="hover:bg-[#FAFAFA]">
                  <td className="py-3 px-4 font-medium text-[#111827]">{p.title}</td>
                  <td className="py-3 px-4 text-xs text-[#4B5563]">
                    {p.city}, {p.country}
                  </td>
                  <td className="py-3 px-4 text-xs">
                    <span className={p.featured ? 'text-[#B45309] font-medium' : 'text-[#6B7280]'}>
                      {p.featured ? 'Local Pick' : 'Standard'}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right space-x-2 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => onToggleFeaturePost(p.id)}
                      className="px-3 py-1.5 text-xs font-medium border border-[#D1D5DB] hover:bg-[#F3F4F6] rounded-lg text-[#111827]"
                    >
                      {p.featured ? 'Unfeature' : 'Feature'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeletePost(p.id)}
                      className="px-3 py-1.5 text-xs font-medium text-[#B91C1C] border border-[#FECACA] hover:bg-[#FEF2F2] rounded-lg"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}

      {/* Audit Log */}
      {tab === 'audit' ? (
        <div className="bg-white border border-[#E5E7EB] rounded-xl overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-[#E5E7EB] bg-[#FAFAFA] text-xs font-semibold text-[#111827]">
                <th className="py-3 px-4">Time</th>
                <th className="py-3 px-4">Event</th>
                <th className="py-3 px-4">Actor</th>
                <th className="py-3 px-4">Detail</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3F4F6]">
              {auditLogs.map((entry) => (
                <tr key={entry.id} className="hover:bg-[#FAFAFA]">
                  <td className="py-3 px-4 text-xs font-mono tabular-nums text-[#6B7280]">
                    {entry.timestamp}
                  </td>
                  <td className="py-3 px-4 text-xs font-mono font-medium text-[#111827]">
                    {entry.eventType}
                  </td>
                  <td className="py-3 px-4 text-xs text-[#4B5563]">@{entry.actorUsername}</td>
                  <td className="py-3 px-4 text-xs text-[#111827]">{entry.detail}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </div>
  );
}
