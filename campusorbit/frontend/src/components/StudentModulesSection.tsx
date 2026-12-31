import React, { useEffect, useState } from 'react';
import { Flame, Trophy, Briefcase, BookOpen, QrCode, CheckCircle2, Sparkles } from 'lucide-react';
import { apiRequest } from '../api';

interface XPProfile {
  total_xp: number;
  weekly_xp: number;
  monthly_xp: number;
  current_streak: number;
  longest_streak: number;
  level_info: {
    level: number;
    title: string;
    next_level_xp: number | null;
    remaining_xp: number;
    progress_percent: number;
  };
}

interface Achievement {
  id: string;
  name: string;
  description: string;
  category: string;
  unlocked_at: string | null;
}

interface InternshipItem {
  id: number;
  title: string;
  domain_name: string;
  duration: string;
  mode: string;
  status: string;
  fee: number;
  seats: number;
  enrolled_count: number;
}

interface SelfLearnDomain {
  id: number;
  name: string;
}

interface PaymentOrder {
  id: number;
  order_code: string;
  course_title: string;
  expected_upi_amount: number;
  status: string;
  upi_id?: string;
}

export const StudentModulesSection: React.FC = () => {
  const [xpProfile, setXpProfile] = useState<XPProfile | null>(null);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [internships, setInternships] = useState<InternshipItem[]>([]);
  const [myInternshipIds, setMyInternshipIds] = useState<number[]>([]);
  const [selfLearnDomains, setSelfLearnDomains] = useState<SelfLearnDomain[]>([]);
  const [orders, setOrders] = useState<PaymentOrder[]>([]);
  const [message, setMessage] = useState<string | null>(null);
  const [proofOrderId, setProofOrderId] = useState<number | null>(null);
  const [upiRef, setUpiRef] = useState('');
  const [screenshotUrl, setScreenshotUrl] = useState('');

  const loadAll = async () => {
    try {
      const [xp, ach, intern, myIntern, sl, ord] = await Promise.all([
        apiRequest<XPProfile>('/gamification/profile'),
        apiRequest<{ achievements: Achievement[] }>('/gamification/achievements'),
        apiRequest<{ internships: InternshipItem[] }>('/internships'),
        apiRequest<{ internships: { id: number }[] }>('/internships/my'),
        apiRequest<{ domains: SelfLearnDomain[] }>('/selflearn/domains'),
        apiRequest<{ orders: PaymentOrder[] }>('/payments/orders/my'),
      ]);
      setXpProfile(xp);
      setAchievements(ach.achievements || []);
      setInternships(intern.internships || []);
      setMyInternshipIds((myIntern.internships || []).map((i) => i.id));
      setSelfLearnDomains(sl.domains || []);
      setOrders(ord.orders || []);
    } catch {
      // Ignore partial load errors
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleDailyChallenge = async () => {
    setMessage(null);
    try {
      await apiRequest('/gamification/daily-challenge/complete', { method: 'POST' });
      setMessage('Daily challenge completed! +10 XP awarded.');
      loadAll();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Already claimed today');
    }
  };

  const handleRegisterInternship = async (id: number) => {
    setMessage(null);
    try {
      await apiRequest(`/internships/${id}/register`, { method: 'POST' });
      setMessage('Registered for internship successfully!');
      loadAll();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Registration failed');
    }
  };

  const handleSubmitProof = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!proofOrderId) return;
    setMessage(null);
    try {
      await apiRequest(`/payments/orders/${proofOrderId}/submit`, {
        method: 'POST',
        body: JSON.stringify({ upi_ref_id: upiRef, screenshot_url: screenshotUrl }),
      });
      setMessage('Payment proof submitted for verification.');
      setProofOrderId(null);
      setUpiRef('');
      setScreenshotUrl('');
      loadAll();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Submission failed');
    }
  };

  const unlockedCount = achievements.filter((a) => a.unlocked_at).length;

  return (
    <div className="space-y-8">
      {message && (
        <div className="rounded-xl bg-teal-50 border border-teal-200 px-4 py-3 text-sm text-teal-800">
          {message}
        </div>
      )}

      {/* Gamification & XP Overview */}
      <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-amber-50 text-amber-600">
              <Trophy className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">UniVers Gamification &amp; XP</h2>
              <p className="text-xs text-slate-500">
                Level {xpProfile?.level_info.level ?? 1} · {xpProfile?.level_info.title ?? 'New Explorer'}
              </p>
            </div>
          </div>
          <button
            onClick={handleDailyChallenge}
            className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold px-3.5 py-2 transition"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Complete Daily Challenge (+10 XP)
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-4">
          <div className="rounded-xl bg-slate-50 p-3.5">
            <div className="text-xs text-slate-500">Total XP</div>
            <div className="text-xl font-bold text-slate-900">{xpProfile?.total_xp ?? 0}</div>
          </div>
          <div className="rounded-xl bg-slate-50 p-3.5">
            <div className="text-xs text-slate-500">Weekly XP</div>
            <div className="text-xl font-bold text-slate-900">{xpProfile?.weekly_xp ?? 0}</div>
          </div>
          <div className="rounded-xl bg-slate-50 p-3.5">
            <div className="text-xs text-slate-500 flex items-center gap-1">
              <Flame className="h-3.5 w-3.5 text-orange-500" /> Current Streak
            </div>
            <div className="text-xl font-bold text-slate-900">{xpProfile?.current_streak ?? 0} days</div>
          </div>
          <div className="rounded-xl bg-slate-50 p-3.5">
            <div className="text-xs text-slate-500">Badges Earned</div>
            <div className="text-xl font-bold text-slate-900">
              {unlockedCount} / {achievements.length}
            </div>
          </div>
        </div>

        {xpProfile && (
          <div>
            <div className="flex justify-between text-xs text-slate-500 mb-1">
              <span>Level Progress ({xpProfile.level_info.progress_percent}%)</span>
              <span>
                {xpProfile.level_info.next_level_xp
                  ? `${xpProfile.level_info.remaining_xp} XP to next level`
                  : 'Max Level Reached'}
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full bg-teal-600 transition-all"
                style={{ width: `${xpProfile.level_info.progress_percent}%` }}
              />
            </div>
          </div>
        )}
      </section>

      {/* Task-Based Internships */}
      <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2.5 rounded-xl bg-teal-50 text-teal-700">
            <Briefcase className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">Task-Based Internships</h2>
            <p className="text-xs text-slate-500">Multi-domain practical internships</p>
          </div>
        </div>
        {internships.length === 0 ? (
          <p className="text-sm text-slate-500">No published internships yet. Admins can create them from the Admin Dashboard.</p>
        ) : (
          <div className="grid sm:grid-cols-2 gap-4">
            {internships.map((item) => {
              const registered = myInternshipIds.includes(item.id);
              return (
                <div key={item.id} className="rounded-xl border border-slate-200 p-4 flex flex-col justify-between gap-3">
                  <div>
                    <div className="text-xs font-semibold text-teal-700">{item.domain_name}</div>
                    <div className="font-bold text-slate-900 mt-0.5">{item.title}</div>
                    <div className="text-xs text-slate-500 mt-1">
                      {item.duration} · {item.mode} · {item.enrolled_count}/{item.seats} seats
                    </div>
                  </div>
                  {registered ? (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                      <CheckCircle2 className="h-4 w-4" /> Registered
                    </span>
                  ) : (
                    <button
                      onClick={() => handleRegisterInternship(item.id)}
                      className="rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold px-3 py-2 w-fit"
                    >
                      Register
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Self-Learn Domains */}
      <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2.5 rounded-xl bg-indigo-50 text-indigo-700">
            <BookOpen className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">UniVers Self-Learn Domains</h2>
            <p className="text-xs text-slate-500">{selfLearnDomains.length} active learning domains</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {selfLearnDomains.map((d) => (
            <span
              key={d.id}
              className="rounded-full bg-slate-100 text-slate-700 text-xs font-medium px-3 py-1.5"
            >
              {d.name}
            </span>
          ))}
        </div>
      </section>

      {/* Manual QR Payments */}
      <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-700">
            <QrCode className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">My QR Payment Orders</h2>
            <p className="text-xs text-slate-500">48-hour payment proof submission window</p>
          </div>
        </div>
        {orders.length === 0 ? (
          <p className="text-sm text-slate-500">No payment orders yet.</p>
        ) : (
          <div className="space-y-3">
            {orders.map((o) => (
              <div key={o.id} className="rounded-xl border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="font-semibold text-sm text-slate-900">
                    {o.course_title} ({o.order_code})
                  </div>
                  <div className="text-xs text-slate-500">
                    Amount: ₹{o.expected_upi_amount} · Status: <span className="font-semibold">{o.status}</span>
                  </div>
                </div>
                {(o.status === 'Awaiting Payment' || o.status === 'Rejected') && (
                  <button
                    onClick={() => setProofOrderId(o.id)}
                    className="rounded-lg bg-teal-700 text-white text-xs font-semibold px-3 py-1.5"
                  >
                    Submit UPI Proof
                  </button>
                )}
              </div>
            ))}
          </div>
        )}

        {proofOrderId && (
          <form onSubmit={handleSubmitProof} className="mt-4 p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
            <div className="text-sm font-semibold text-slate-900">Submit Payment Proof (Order #{proofOrderId})</div>
            <input
              type="text"
              required
              placeholder="UPI Reference / Transaction ID"
              value={upiRef}
              onChange={(e) => setUpiRef(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              type="text"
              required
              placeholder="Screenshot URL"
              value={screenshotUrl}
              onChange={(e) => setScreenshotUrl(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <div className="flex gap-2">
              <button type="submit" className="rounded-lg bg-teal-700 text-white text-xs font-semibold px-4 py-2">
                Submit Proof
              </button>
              <button
                type="button"
                onClick={() => setProofOrderId(null)}
                className="rounded-lg bg-slate-200 text-slate-700 text-xs font-semibold px-4 py-2"
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </section>
    </div>
  );
};
