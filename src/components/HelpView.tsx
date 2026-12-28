import { useMemo, useState } from 'react';
import { CheckCircle2, ChevronDown, Search } from 'lucide-react';
import type { AppView } from '../types/travel';

interface HelpViewProps {
  onNavigate: (view: AppView) => void;
}

type HelpTopic = 'all' | 'getting_started' | 'safety' | 'activities' | 'plans';

interface FaqItem {
  id: string;
  topic: Exclude<HelpTopic, 'all'>;
  question: string;
  answer: string;
}

const TOPICS: Record<HelpTopic, string> = {
  all: 'All Topics',
  getting_started: 'Getting Started',
  safety: 'Safety & Verification',
  activities: 'Activities & Meetups',
  plans: 'Plans & Local Hosts',
};

const FAQS: FaqItem[] = [
  {
    id: 'h-1',
    topic: 'getting_started',
    question: 'How do I connect with a local before my trip?',
    answer:
      'Open Meet Locals or World Map, pick a member in your destination city, and send a short intro from their profile. Once sent, your chat appears in Friends & Chat.',
  },
  {
    id: 'h-2',
    topic: 'getting_started',
    question: 'How do I add someone by username?',
    answer:
      'Go to Friends & Chat and open the Requests tab. Type their @username in the search box to send a friend request or open your existing chat.',
  },
  {
    id: 'h-3',
    topic: 'safety',
    question: 'What does a verified checkmark mean?',
    answer:
      'Verified members have completed an identity check with our moderation team. Explorer, Nomad Pro, and Local Host accounts can filter specifically for verified locals.',
  },
  {
    id: 'h-4',
    topic: 'safety',
    question: 'What are the best practices for a first meetup?',
    answer:
      'Always choose a public spot during daytime such as a cafe or neighborhood square, confirm the location using a Meetup Proposal card, and share your plans with someone you trust.',
  },
  {
    id: 'h-5',
    topic: 'activities',
    question: 'Is the Activities social feed free to use?',
    answer:
      'Yes. Posting photos or videos, liking, bookmarking, and commenting in Activities is 100% free on every plan.',
  },
  {
    id: 'h-6',
    topic: 'activities',
    question: 'How do Meetup Proposals work inside chat?',
    answer:
      'Click Propose Meetup in any active chat header to suggest a date, time, and meeting point. Your friend can accept or decline directly inside the thread.',
  },
  {
    id: 'h-7',
    topic: 'plans',
    question: 'What is limited on the Free Wanderer plan?',
    answer:
      'Free Wanderer includes 3 cold intros per month and full access to the Activities feed. Upgrading to Explorer removes the monthly intro cap and unlocks verified-only and interest filters.',
  },
  {
    id: 'h-8',
    topic: 'plans',
    question: 'How do Local Hosts get Explorer features for free?',
    answer:
      'Residents who host travelers or share local recommendations as a verified Local Host automatically inherit Explorer perks at €0 per month when they travel.',
  },
];

export function HelpView({ onNavigate }: HelpViewProps) {
  const [query, setQuery] = useState('');
  const [topic, setTopic] = useState<HelpTopic>('all');
  const [openId, setOpenId] = useState<string | null>(FAQS[0].id);

  const [email, setEmail] = useState('');
  const [category, setCategory] = useState('Account & Verification');
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return FAQS.filter((item) => {
      if (topic !== 'all' && item.topic !== topic) return false;
      if (!q) return true;
      return (
        item.question.toLowerCase().includes(q) || item.answer.toLowerCase().includes(q)
      );
    });
  }, [query, topic]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email.includes('@')) {
      setError('Enter a valid email address.');
      return;
    }
    if (message.trim().length < 12) {
      setError('Describe your question in at least 12 characters.');
      return;
    }
    setSent(true);
    setMessage('');
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="max-w-xl">
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#111827]">
          Help & Support
        </h1>
        <p className="mt-1 text-sm text-[#4B5563]">
          Quick answers on connections, verification, meetups, and plans.
        </p>

        <div className="mt-4 relative">
          <label htmlFor="help-search" className="sr-only">
            Search help topics
          </label>
          <Search
            className="w-4 h-4 text-[#6B7280] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            id="help-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search verification, meetups, pricing..."
            className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-[#D1D5DB] rounded-lg focus:outline-none focus:border-[#0F766E]"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-4">
          <div
            role="tablist"
            aria-label="Help categories"
            className="flex flex-wrap gap-1 p-1 bg-[#EAECEF] rounded-lg"
          >
            {(Object.keys(TOPICS) as HelpTopic[]).map((key) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={topic === key}
                onClick={() => setTopic(key)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  topic === key
                    ? 'bg-white text-[#111827] shadow-xs'
                    : 'text-[#4B5563] hover:text-[#111827]'
                }`}
              >
                {TOPICS[key]}
              </button>
            ))}
          </div>

          <div className="bg-white border border-[#E5E7EB] rounded-xl divide-y divide-[#E5E7EB]">
            {filtered.length === 0 ? (
              <p className="p-6 text-sm text-[#4B5563]">
                No matching answers. Use the contact form on the right.
              </p>
            ) : (
              filtered.map((faq) => {
                const expanded = openId === faq.id;
                return (
                  <div key={faq.id}>
                    <button
                      type="button"
                      aria-expanded={expanded}
                      onClick={() => setOpenId(expanded ? null : faq.id)}
                      className="w-full text-left px-5 py-3.5 flex items-center justify-between gap-4 hover:bg-[#FAFAFA]"
                    >
                      <span className="text-sm font-semibold text-[#111827]">{faq.question}</span>
                      <ChevronDown
                        className={`w-4 h-4 text-[#6B7280] shrink-0 transition-transform ${
                          expanded ? 'rotate-180' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                    {expanded ? (
                      <div className="px-5 pb-4 text-sm text-[#4B5563] leading-relaxed">
                        {faq.answer}
                      </div>
                    ) : null}
                  </div>
                );
              })
            )}
          </div>

          <div className="flex items-center gap-4 text-xs text-[#6B7280]">
            <button
              type="button"
              onClick={() => onNavigate('discover')}
              className="text-[#0F766E] font-medium hover:underline"
            >
              Meet Locals
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => onNavigate('pricing')}
              className="text-[#0F766E] font-medium hover:underline"
            >
              Compare Plans
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white border border-[#E5E7EB] rounded-xl p-6">
          <h2 className="font-display text-lg font-bold text-[#111827]">Contact Support</h2>
          <p className="mt-1 text-xs text-[#4B5563]">
            Questions about safety, verification, or billing? Send us a note.
          </p>

          {sent ? (
            <div
              role="status"
              className="mt-4 p-4 rounded-lg bg-[#F0FDFA] border border-[#99F6E4] text-[#0F766E] space-y-2"
            >
              <p className="text-sm font-semibold flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                Support request received
              </p>
              <p className="text-xs">We will reply to {email} within one business day.</p>
              <button
                type="button"
                onClick={() => setSent(false)}
                className="text-xs font-medium underline"
              >
                Send another message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
              <div>
                <label htmlFor="sup-cat" className="block text-xs font-medium text-[#111827] mb-1">
                  Topic
                </label>
                <select
                  id="sup-cat"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-[#D1D5DB] rounded-lg bg-white"
                >
                  <option>Account & Verification</option>
                  <option>Safety & Reporting</option>
                  <option>Plans & Billing</option>
                  <option>Local Host Application</option>
                </select>
              </div>
              <div>
                <label
                  htmlFor="sup-email"
                  className="block text-xs font-medium text-[#111827] mb-1"
                >
                  Email
                </label>
                <input
                  id="sup-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-3 py-2 text-sm border border-[#D1D5DB] rounded-lg"
                />
              </div>
              <div>
                <label htmlFor="sup-msg" className="block text-xs font-medium text-[#111827] mb-1">
                  Message
                </label>
                <textarea
                  id="sup-msg"
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="How can we help?"
                  className="w-full px-3 py-2 text-sm border border-[#D1D5DB] rounded-lg"
                />
              </div>
              {error ? (
                <p role="alert" className="text-xs text-[#B91C1C]">
                  {error}
                </p>
              ) : null}
              <button
                type="submit"
                className="w-full py-2.5 text-sm font-medium text-white bg-[#111827] hover:bg-[#1F2937] rounded-lg"
              >
                Send Message
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
