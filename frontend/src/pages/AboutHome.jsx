import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Radar,
  ShieldCheck,
  Sparkles,
  MessageSquareLock,
  ArrowRight,
  SearchCheck,
  Trophy,
  MapPin
} from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const FEATURES = [
  {
    icon: Sparkles,
    title: 'Live Smart Matching',
    desc: 'Every lost or found report is scored automatically against opposite listings by category, location, color, brand, and keyword overlap.'
  },
  {
    icon: ShieldCheck,
    title: 'Multi-Question Verification',
    desc: 'Finders and admins can ask multiple follow-up verification questions and check each answer before approving ownership—preventing mistakes.'
  },
  {
    icon: MessageSquareLock,
    title: 'Simple Safe Handoff Chat',
    desc: 'Clean tabbed claim view with private chat bubbles and quick replies to arrange public pickups without exposing phone numbers early.'
  },
  {
    icon: Trophy,
    title: 'Community Helper Rankings',
    desc: 'Every verified return automatically updates your Items Returned count and climbs you up the live community leaderboard.'
  }
];

const STEPS = [
  {
    step: '01',
    title: 'Post in Seconds',
    desc: 'Report what you lost or found with location, landmarks, condition, urgency tag, and optional photo.'
  },
  {
    step: '02',
    title: 'Instant Match Alerts',
    desc: 'TraceBack scans live reports and notifies both parties the moment a matching item appears.'
  },
  {
    step: '03',
    title: 'Verify & Reunite',
    desc: 'Answer verification questions from the finder or admin, chat safely, and confirm the item returned.'
  }
];

export default function AboutHome() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ totalItems: 0, returnedItems: 0, totalUsers: 0 });
  const [leaders, setLeaders] = useState([]);
  const [matchPreview, setMatchPreview] = useState(null);

  useEffect(() => {
    api.get('/admin/public-stats').then((res) => setStats(res.data)).catch(() => {});
    api.get('/auth/leaderboard').then((res) => setLeaders(res.data.slice(0, 5))).catch(() => {});
    api.get('/items/live-match-preview').then((res) => setMatchPreview(res.data)).catch(() => {});
  }, []);

  const previewLost = matchPreview?.lostItem || {
    title: 'Navy Case AirPods Pro',
    location: 'Central Metro Gate 2'
  };
  const previewFound = matchPreview?.foundItem || {
    title: 'Apple AirPods Pro (2nd Gen) — Navy Silicone',
    custodyLocation: 'Central Station Security Desk'
  };
  const isLiveMatch = matchPreview?.mode === 'live';

  return (
    <div className="relative overflow-hidden">
      <div className="pointer-events-none absolute -top-28 left-1/2 -translate-x-1/2 w-[680px] h-[360px] bg-blue-500/10 dark:bg-blue-500/15 blur-[120px] rounded-full" />

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-20 lg:pt-20 lg:pb-24 relative">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-7"
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 dark:bg-blue-500/10 border border-blue-200 dark:border-blue-500/25 text-blue-700 dark:text-blue-300 text-xs font-semibold mb-6">
              <Radar className="w-4 h-4 animate-pulse" />
              <span>Real-World Community Recovery Platform</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-[1.12]">
              Bringing lost belongings{' '}
              <span className="text-blue-600 dark:text-blue-400">safely back home.</span>
            </h1>

            <p className="mt-6 text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
              TraceBack connects people who lose everyday essentials—wallets, phones, keys, bags, and pets—with honest finders using smart matching, multi-question ownership checks, and safe handoff chat.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                to="/feed"
                className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-3.5 rounded-xl text-sm shadow-lg shadow-blue-600/20 transition"
              >
                <SearchCheck className="w-4 h-4" />
                <span>Open Recovery Feed</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <Link
                to={user ? '/report' : '/login'}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl text-sm font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-300 dark:border-slate-700 transition"
              >
                {user ? 'Report Lost / Found Item' : 'Get Started'}
              </Link>
            </div>

            {/* Live Stats Row */}
            <div className="mt-10 grid grid-cols-3 gap-4 max-w-md pt-6 border-t border-slate-200 dark:border-slate-800">
              <div>
                <p className="text-2xl font-extrabold text-slate-900 dark:text-white">
                  {stats.totalItems}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Active Reports</p>
              </div>
              <div>
                <p className="text-2xl font-extrabold text-blue-600 dark:text-blue-400">
                  {stats.returnedItems}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Items Returned</p>
              </div>
              <div>
                <p className="text-2xl font-extrabold text-slate-900 dark:text-white">
                  {stats.totalUsers}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Members</p>
              </div>
            </div>
          </motion.div>

          {/* Always-Working Live Smart Match Preview Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.55, delay: 0.12 }}
            className="lg:col-span-5"
          >
            <div className="animate-float-slow surface-card rounded-3xl p-6 shadow-xl relative">
              <div className="flex items-center justify-between mb-4">
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/30 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  {matchPreview?.matchScore || 94}% SMART MATCH
                </span>
                <span className="text-[11px] font-medium text-slate-400">
                  {isLiveMatch ? 'Live Match' : 'Sample Preview'}
                </span>
              </div>

              <div className="space-y-4">
                {previewLost._id ? (
                  <Link
                    to={`/items/${previewLost._id}`}
                    className="block bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 hover:border-blue-400 rounded-2xl p-4 transition"
                  >
                    <p className="text-[11px] font-bold uppercase text-rose-600 dark:text-rose-400">
                      Lost Report
                    </p>
                    <p className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">
                      {previewLost.title}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-blue-500" /> {previewLost.location}
                    </p>
                  </Link>
                ) : (
                  <div className="bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-2xl p-4">
                    <p className="text-[11px] font-bold uppercase text-rose-600 dark:text-rose-400">
                      Lost Report
                    </p>
                    <p className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">
                      {previewLost.title}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-blue-500" /> {previewLost.location}
                    </p>
                  </div>
                )}

                <div className="flex justify-center">
                  <div className="px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-500/15 border border-blue-200 dark:border-blue-500/30 text-blue-700 dark:text-blue-300 text-xs font-semibold flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" /> Auto-Matched by TraceBack
                  </div>
                </div>

                {previewFound._id ? (
                  <Link
                    to={`/items/${previewFound._id}`}
                    className="block bg-slate-50 dark:bg-slate-800/70 border border-blue-200 dark:border-blue-500/40 hover:border-blue-500 rounded-2xl p-4 transition"
                  >
                    <div className="flex justify-between items-center">
                      <p className="text-[11px] font-bold uppercase text-emerald-600 dark:text-emerald-400">
                        Found Report
                      </p>
                      <span className="text-[11px] text-blue-600 dark:text-blue-400 flex items-center gap-1 font-medium">
                        <ShieldCheck className="w-3.5 h-3.5" /> Click to View
                      </span>
                    </div>
                    <p className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">
                      {previewFound.title}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      Custody: {previewFound.custodyLocation || 'With Reporter'}
                    </p>
                  </Link>
                ) : (
                  <div className="bg-slate-50 dark:bg-slate-800/70 border border-blue-200 dark:border-blue-500/40 rounded-2xl p-4">
                    <div className="flex justify-between items-center">
                      <p className="text-[11px] font-bold uppercase text-emerald-600 dark:text-emerald-400">
                        Found Report
                      </p>
                      <span className="text-[11px] text-blue-600 dark:text-blue-400 flex items-center gap-1 font-medium">
                        <ShieldCheck className="w-3.5 h-3.5" /> Verified Flow
                      </span>
                    </div>
                    <p className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">
                      {previewFound.title}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      Custody: {previewFound.custodyLocation}
                    </p>
                  </div>
                )}

                {!isLiveMatch && (
                  <p className="text-[11px] text-center text-slate-400 pt-1">
                    Post a Lost & Found item in the same category to see your real live match here!
                  </p>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Animated Features Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 border-t border-slate-200/80 dark:border-slate-800">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-xs font-bold uppercase tracking-widest text-blue-600 dark:text-blue-400">
            Built for Real Life
          </p>
          <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white mt-2">
            Everything needed for a safe, mistake-free recovery
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {FEATURES.map((feat, idx) => {
            const Icon = feat.icon;
            return (
              <motion.div
                key={feat.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.4, delay: idx * 0.08 }}
                whileHover={{ y: -5 }}
                className="surface-card rounded-2xl p-6 hover:border-blue-300 dark:hover:border-blue-500/40 transition-colors"
              >
                <div className="w-11 h-11 rounded-xl bg-blue-50 dark:bg-blue-500/15 border border-blue-200 dark:border-blue-500/25 text-blue-600 dark:text-blue-400 flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-slate-900 dark:text-white text-base">{feat.title}</h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
                  {feat.desc}
                </p>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* How It Works & Live Community Rankings */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 pb-24 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 surface-card rounded-3xl p-8">
          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white mb-8">
            How TraceBack Works
          </h2>
          <div className="space-y-6">
            {STEPS.map((s) => (
              <div key={s.step} className="flex gap-4">
                <span className="text-2xl font-extrabold text-blue-600/30 dark:text-blue-400/35 shrink-0">
                  {s.step}
                </span>
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">{s.title}</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 surface-card rounded-3xl p-8">
          <div className="flex items-center gap-2 mb-6">
            <Trophy className="w-5 h-5 text-amber-500" />
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
              Community Rankings
            </h2>
          </div>
          <div className="space-y-3">
            {leaders.map((u) => (
              <div
                key={u._id}
                className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/60"
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-extrabold ${
                      u.rank === 1
                        ? 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300'
                        : u.rank === 2
                        ? 'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200'
                        : 'bg-blue-50 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300'
                    }`}
                  >
                    #{u.rank}
                  </span>
                  <span className="font-semibold text-sm text-slate-900 dark:text-white">
                    {u.name}
                  </span>
                </div>
                <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                  {u.itemsReturnedCount} returned
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
