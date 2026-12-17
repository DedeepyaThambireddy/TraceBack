import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  MessageCircle,
  CheckCircle2,
  XCircle,
  Award,
  Send,
  Trophy,
  Bookmark,
  Trash2,
  ShieldCheck,
  Phone,
  Mail,
  HelpCircle,
  Plus,
  Check,
  X,
  ChevronRight,
  Crown,
  Medal
} from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const QUICK_REPLIES = [
  'Can we meet at the main security desk?',
  'I am available today around 5 PM.',
  'Thank you so much for finding it!'
];

const SUGGESTED_QUESTIONS = [
  'What is the lock-screen wallpaper or case color?',
  'Which cards or items are inside?',
  'Is there any scratch, sticker, or engraving on it?'
];

function CompactStepper({ status }) {
  const steps = ['Sent', 'Verified', 'Returned'];
  const current =
    status === 'completed' ? 3 : status === 'approved' ? 2 : status === 'pending' ? 1 : 0;

  if (status === 'rejected') {
    return (
      <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-rose-100 dark:bg-rose-500/20 text-rose-700 dark:text-rose-300">
        Declined
      </span>
    );
  }

  return (
    <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold">
      {steps.map((label, idx) => {
        const stepNum = idx + 1;
        const done = current >= stepNum;
        return (
          <div key={label} className="flex items-center gap-1.5">
            <span
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full transition ${
                done
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500'
              }`}
            >
              {done && <Check className="w-3 h-3" />}
              {label}
            </span>
            {idx < steps.length - 1 && (
              <ChevronRight className="w-3 h-3 text-slate-300 dark:text-slate-600" />
            )}
          </div>
        );
      })}
    </div>
  );
}

export default function MyActivity() {
  const { user, refreshProfile } = useAuth();
  const [myItems, setMyItems] = useState([]);
  const [savedItems, setSavedItems] = useState([]);
  const [claims, setClaims] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);

  const [activeTab, setActiveTab] = useState({});
  const [chatInputs, setChatInputs] = useState({});
  const [newQuestionInputs, setNewQuestionInputs] = useState({});
  const [answerInputs, setAnswerInputs] = useState({});

  const loadData = async () => {
    const [itemsRes, claimsRes, savedRes, rankRes] = await Promise.all([
      api.get('/items/my'),
      api.get('/claims/my'),
      api.get('/auth/saved'),
      api.get('/auth/leaderboard')
    ]);
    setMyItems(itemsRes.data);
    setClaims(claimsRes.data);
    setSavedItems(savedRes.data);
    setLeaderboard(rankRes.data);
  };

  useEffect(() => {
    loadData();
    refreshProfile();
  }, []);

  const getTab = (claimId) => activeTab[claimId] || 'qa';

  const handleClaimStatus = async (claimId, status) => {
    await api.patch(`/claims/${claimId}/status`, { status });
    await Promise.all([loadData(), refreshProfile()]);
  };

  const handleAskQuestion = async (claimId, presetQ) => {
    const question = presetQ ?? newQuestionInputs[claimId];
    if (!question?.trim()) return;
    await api.post(`/claims/${claimId}/questions`, { question });
    setNewQuestionInputs((prev) => ({ ...prev, [claimId]: '' }));
    loadData();
  };

  const handleAnswerQuestion = async (claimId, qId) => {
    const answer = answerInputs[qId];
    if (!answer?.trim()) return;
    await api.patch(`/claims/${claimId}/questions/${qId}/answer`, { answer });
    setAnswerInputs((prev) => ({ ...prev, [qId]: '' }));
    loadData();
  };

  const handleReviewAnswer = async (claimId, qId, reviewStatus) => {
    await api.patch(`/claims/${claimId}/questions/${qId}/review`, { reviewStatus });
    loadData();
  };

  const handleSendMessage = async (claimId, presetText) => {
    const text = presetText ?? chatInputs[claimId];
    if (!text?.trim()) return;
    await api.post(`/claims/${claimId}/messages`, { text });
    setChatInputs((prev) => ({ ...prev, [claimId]: '' }));
    loadData();
  };

  const handleDeleteItem = async (itemId) => {
    if (!window.confirm('Remove this listing permanently?')) return;
    await api.delete(`/items/${itemId}`);
    loadData();
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-8">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="surface-card rounded-3xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            My Activity & Claims
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Verify ownership with questions, coordinate safe handoffs, and manage your posts.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="bg-blue-50 dark:bg-blue-500/10 border border-blue-200 dark:border-blue-500/25 px-4 py-2.5 rounded-2xl flex items-center gap-2.5">
            <Trophy className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            <div>
              <p className="text-[11px] uppercase tracking-wider text-blue-700 dark:text-blue-300 font-semibold">
                Your Rank
              </p>
              <p className="font-extrabold text-slate-900 dark:text-white">#{user?.rank || 1}</p>
            </div>
          </div>

          <div className="bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/25 px-4 py-2.5 rounded-2xl flex items-center gap-2.5">
            <Award className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <div>
              <p className="text-[11px] uppercase tracking-wider text-emerald-700 dark:text-emerald-300 font-semibold">
                Items Returned
              </p>
              <p className="font-extrabold text-slate-900 dark:text-white">
                {user?.itemsReturnedCount || 0}
              </p>
            </div>
          </div>
        </div>
      </motion.div>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
              Ownership Claims & Safe Handoff Chat
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Use the tabs inside each claim to ask verification questions, chat, or view pickup details.
            </p>
          </div>
          <span className="text-xs font-semibold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-500/10 px-3 py-1 rounded-full">
            {claims.length} {claims.length === 1 ? 'Claim' : 'Claims'}
          </span>
        </div>

        {claims.length === 0 ? (
          <div className="surface-card rounded-3xl p-10 text-center space-y-2">
            <div className="w-11 h-11 rounded-2xl bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center mx-auto">
              <MessageCircle className="w-5 h-5" />
            </div>
            <p className="font-bold text-slate-900 dark:text-white">No active claims yet</p>
            <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
              Claims you send or receive will appear here with simple tabs for verification questions and handoff chat.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {claims.map((claim) => {
              const isReporter = claim.ownerOrFinder?._id === user?._id;
              const isClaimant = claim.claimant?._id === user?._id;
              const isAdmin = user?.role === 'admin';
              const canVerify = isReporter || isAdmin;
              const tab = getTab(claim._id);
              const qList = claim.verificationQuestions || [];
              const unansweredCount = qList.filter((q) => !q.answer).length;

              return (
                <div key={claim._id} className="surface-card rounded-3xl overflow-hidden shadow-sm">
                  <div className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                            claim.item?.type === 'lost'
                              ? 'bg-rose-100 dark:bg-rose-500/20 text-rose-700 dark:text-rose-300'
                              : 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                          }`}
                        >
                          {claim.item?.type}
                        </span>
                        <Link
                          to={`/items/${claim.item?._id}`}
                          className="font-bold text-slate-900 dark:text-white hover:text-blue-600 dark:hover:text-blue-400 text-base"
                        >
                          {claim.item?.title}
                        </Link>
                      </div>
                      <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                        <span>
                          {claim.ownerOrFinder?.name} ↔ {claim.claimant?.name}
                        </span>
                        <CompactStepper status={claim.status} />
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {canVerify && claim.status === 'pending' && (
                        <>
                          <button
                            onClick={() => handleClaimStatus(claim._id, 'approved')}
                            className="flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl transition"
                          >
                            <CheckCircle2 className="w-4 h-4" /> Approve Claim
                          </button>
                          <button
                            onClick={() => handleClaimStatus(claim._id, 'rejected')}
                            className="flex items-center gap-1.5 px-3 py-2 bg-white dark:bg-slate-900 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-500/30 hover:bg-rose-50 dark:hover:bg-rose-500/10 text-xs font-semibold rounded-xl transition"
                          >
                            <XCircle className="w-4 h-4" /> Decline
                          </button>
                        </>
                      )}
                      {canVerify && claim.status === 'approved' && (
                        <button
                          onClick={() => handleClaimStatus(claim._id, 'completed')}
                          className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl transition"
                        >
                          <ShieldCheck className="w-4 h-4" /> Confirm Returned
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="px-5 pt-3 border-b border-slate-100 dark:border-slate-800 flex items-center gap-2 bg-slate-50/50 dark:bg-slate-900/40">
                    {[
                      {
                        id: 'qa',
                        label: `1. Verification Q&A (${qList.length})`,
                        badge: unansweredCount > 0 && isClaimant ? unansweredCount : 0
                      },
                      { id: 'chat', label: `2. Handoff Chat (${claim.messages?.length || 0})` },
                      { id: 'details', label: '3. Pickup & Contacts' }
                    ].map((t) => (
                      <button
                        key={t.id}
                        onClick={() => setActiveTab((prev) => ({ ...prev, [claim._id]: t.id }))}
                        className={`pb-2.5 px-2 text-xs font-semibold border-b-2 transition flex items-center gap-1.5 ${
                          tab === t.id
                            ? 'border-blue-600 text-blue-600 dark:text-blue-400'
                            : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                        }`}
                      >
                        <span>{t.label}</span>
                        {t.badge > 0 && (
                          <span className="px-1.5 py-0.2 rounded-full bg-rose-500 text-white text-[10px]">
                            {t.badge}
                          </span>
                        )}
                      </button>
                    ))}
                  </div>

                  {tab === 'qa' && (
                    <div className="p-5 space-y-4">
                      <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/70">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                          Claimant's Initial Proof
                        </p>
                        <p className="text-sm text-slate-900 dark:text-white mt-1">
                          "{claim.initialClaimNote}"
                        </p>
                        {claim.proofDetails && (
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                            Extra proof: {claim.proofDetails}
                          </p>
                        )}
                      </div>

                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <p className="text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                            <HelpCircle className="w-4 h-4 text-blue-500" />
                            Follow-up Verification Questions
                          </p>
                          <span className="text-[11px] text-slate-400">
                            Asked by finder or admin to prevent mistakes
                          </span>
                        </div>

                        {qList.length === 0 ? (
                          <p className="text-xs text-slate-500 dark:text-slate-400 italic">
                            {canVerify
                              ? 'Ask 1 or more questions below (e.g. wallpaper, contents, scratches) to verify ownership before approving.'
                              : 'No follow-up questions asked yet. You will be notified if the finder or admin asks one.'}
                          </p>
                        ) : (
                          qList.map((q) => (
                            <div
                              key={q._id}
                              className="p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 space-y-2"
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div>
                                  <span className="text-[10px] font-bold uppercase text-blue-600 dark:text-blue-400">
                                    Asked by {q.askedByName}
                                    {q.askedByRole === 'admin' ? ' (Admin)' : ''}
                                  </span>
                                  <p className="text-sm font-semibold text-slate-900 dark:text-white">
                                    {q.question}
                                  </p>
                                </div>
                                {q.answer && (
                                  <span
                                    className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full shrink-0 ${
                                      q.reviewStatus === 'verified'
                                        ? 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                                        : q.reviewStatus === 'mismatch'
                                        ? 'bg-rose-100 dark:bg-rose-500/20 text-rose-700 dark:text-rose-300'
                                        : 'bg-amber-100 dark:bg-amber-500/20 text-amber-700 dark:text-amber-300'
                                    }`}
                                  >
                                    {q.reviewStatus}
                                  </span>
                                )}
                              </div>

                              {q.answer ? (
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                                  <p className="text-xs text-slate-700 dark:text-slate-300">
                                    <strong>Answer:</strong> {q.answer}
                                  </p>
                                  {canVerify && claim.status === 'pending' && (
                                    <div className="flex items-center gap-1.5 shrink-0">
                                      <button
                                        onClick={() => handleReviewAnswer(claim._id, q._id, 'verified')}
                                        className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 flex items-center gap-1"
                                      >
                                        <Check className="w-3 h-3" /> Matches
                                      </button>
                                      <button
                                        onClick={() => handleReviewAnswer(claim._id, q._id, 'mismatch')}
                                        className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300 hover:bg-rose-100 flex items-center gap-1"
                                      >
                                        <X className="w-3 h-3" /> Mismatch
                                      </button>
                                    </div>
                                  )}
                                </div>
                              ) : isClaimant ? (
                                <div className="flex gap-2 pt-1">
                                  <input
                                    type="text"
                                    value={answerInputs[q._id] || ''}
                                    onChange={(e) =>
                                      setAnswerInputs((prev) => ({
                                        ...prev,
                                        [q._id]: e.target.value
                                      }))
                                    }
                                    placeholder="Type your answer..."
                                    className="flex-1 px-3 py-1.5 field-input text-xs"
                                  />
                                  <button
                                    onClick={() => handleAnswerQuestion(claim._id, q._id)}
                                    className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl"
                                  >
                                    Reply
                                  </button>
                                </div>
                              ) : (
                                <p className="text-[11px] text-amber-600 dark:text-amber-400">
                                  Waiting for claimant's answer...
                                </p>
                              )}
                            </div>
                          ))
                        )}

                        {canVerify && claim.status === 'pending' && (
                          <div className="pt-2 space-y-2">
                            <div className="flex flex-wrap gap-1.5">
                              {SUGGESTED_QUESTIONS.map((sq) => (
                                <button
                                  key={sq}
                                  type="button"
                                  onClick={() => handleAskQuestion(claim._id, sq)}
                                  className="text-[11px] px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-blue-500/15 transition"
                                >
                                  + {sq}
                                </button>
                              ))}
                            </div>
                            <div className="flex gap-2">
                              <input
                                type="text"
                                value={newQuestionInputs[claim._id] || ''}
                                onChange={(e) =>
                                  setNewQuestionInputs((prev) => ({
                                    ...prev,
                                    [claim._id]: e.target.value
                                  }))
                                }
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') handleAskQuestion(claim._id);
                                }}
                                placeholder="Ask a custom verification question about the item..."
                                className="flex-1 px-3.5 py-2 field-input text-xs"
                              />
                              <button
                                onClick={() => handleAskQuestion(claim._id)}
                                className="px-4 py-2 bg-slate-900 dark:bg-blue-600 hover:bg-slate-800 dark:hover:bg-blue-700 text-white text-xs font-semibold rounded-xl flex items-center gap-1"
                              >
                                <Plus className="w-3.5 h-3.5" /> Ask
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {tab === 'chat' && (
                    <div className="p-5 space-y-3">
                      <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 space-y-3 max-h-60 overflow-y-auto">
                        {claim.messages?.map((m, idx) => {
                          const isMe = m.sender === user?._id || m.sender?._id === user?._id;
                          return (
                            <div
                              key={idx}
                              className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                            >
                              <span className="text-[10px] font-semibold text-slate-400 mb-0.5 px-1">
                                {isMe ? 'You' : m.senderName}
                              </span>
                              <div
                                className={`max-w-[80%] px-3.5 py-2 rounded-2xl text-xs leading-relaxed ${
                                  isMe
                                    ? 'bg-blue-600 text-white rounded-br-sm'
                                    : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 rounded-bl-sm'
                                }`}
                              >
                                {m.text}
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        {QUICK_REPLIES.map((chip) => (
                          <button
                            key={chip}
                            type="button"
                            onClick={() => handleSendMessage(claim._id, chip)}
                            className="text-[11px] px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-blue-500/15 transition"
                          >
                            {chip}
                          </button>
                        ))}
                      </div>

                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={chatInputs[claim._id] || ''}
                          onChange={(e) =>
                            setChatInputs((prev) => ({ ...prev, [claim._id]: e.target.value }))
                          }
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') handleSendMessage(claim._id);
                          }}
                          placeholder="Write a message to coordinate pickup..."
                          className="flex-1 px-3.5 py-2 field-input text-xs"
                        />
                        <button
                          onClick={() => handleSendMessage(claim._id)}
                          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl text-xs flex items-center gap-1.5"
                        >
                          <Send className="w-3.5 h-3.5" /> Send
                        </button>
                      </div>
                    </div>
                  )}

                  {tab === 'details' && (
                    <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                      <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/70 space-y-1.5">
                        <p className="font-bold text-slate-900 dark:text-white text-sm">
                          Item Pickup Location
                        </p>
                        <p className="text-slate-600 dark:text-slate-300">
                          <strong>Area:</strong> {claim.item?.location}
                        </p>
                        {claim.item?.landmark && (
                          <p className="text-slate-600 dark:text-slate-300">
                            <strong>Landmark:</strong> {claim.item?.landmark}
                          </p>
                        )}
                        <p className="text-slate-600 dark:text-slate-300">
                          <strong>Currently Kept At:</strong> {claim.item?.custodyLocation}
                        </p>
                      </div>

                      {['approved', 'completed'].includes(claim.status) ? (
                        <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/25 space-y-2 text-emerald-900 dark:text-emerald-200">
                          <p className="font-bold text-emerald-800 dark:text-emerald-300 text-sm">
                            Unlocked Contact Details
                          </p>
                          <div>
                            <p className="font-semibold">{claim.ownerOrFinder?.name}</p>
                            <p className="flex items-center gap-1.5">
                              <Mail className="w-3.5 h-3.5" /> {claim.ownerOrFinder?.email}
                            </p>
                            {claim.ownerOrFinder?.phone && (
                              <p className="flex items-center gap-1.5">
                                <Phone className="w-3.5 h-3.5" /> {claim.ownerOrFinder?.phone}
                              </p>
                            )}
                          </div>
                          <div className="pt-2 border-t border-emerald-200/70 dark:border-emerald-500/20">
                            <p className="font-semibold">{claim.claimant?.name}</p>
                            <p className="flex items-center gap-1.5">
                              <Mail className="w-3.5 h-3.5" /> {claim.claimant?.email}
                            </p>
                            {claim.claimant?.phone && (
                              <p className="flex items-center gap-1.5">
                                <Phone className="w-3.5 h-3.5" /> {claim.claimant?.phone}
                              </p>
                            )}
                          </div>
                        </div>
                      ) : (
                        <div className="p-4 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 flex items-center text-slate-500 dark:text-slate-400">
                          Phone numbers and emails stay private until the claim is approved.
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* My Reported Items & Saved Watchlist */}
      <div className="space-y-6">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-3">
            My Reported Items ({myItems.length})
          </h2>
          {myItems.length === 0 ? (
            <div className="surface-card rounded-2xl p-6 text-sm text-slate-500 dark:text-slate-400">
              You haven't posted any items yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {myItems.map((item) => (
                <div
                  key={item._id}
                  className="surface-card rounded-2xl p-4 flex items-start justify-between gap-2"
                >
                  <Link to={`/items/${item._id}`} className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 text-xs mb-1">
                      <span className="uppercase font-bold text-blue-600 dark:text-blue-400">
                        {item.type}
                      </span>
                      <span className="capitalize text-slate-500 dark:text-slate-400">
                        • {item.status.replace('_', ' ')}
                      </span>
                    </div>
                    <h3 className="font-bold text-slate-900 dark:text-white text-sm truncate">
                      {item.title}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                      {item.location}
                    </p>
                  </Link>
                  <button
                    onClick={() => handleDeleteItem(item._id)}
                    title="Delete Report"
                    className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10 rounded-lg transition"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {savedItems.length > 0 && (
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
              <Bookmark className="w-4 h-4 text-blue-500" />
              Saved Watchlist ({savedItems.length})
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {savedItems.map((item) => (
                <Link
                  key={item._id}
                  to={`/items/${item._id}`}
                  className="surface-card rounded-2xl p-4 hover:border-blue-400 transition"
                >
                  <span className="text-[11px] uppercase font-bold text-blue-600 dark:text-blue-400">
                    {item.type}
                  </span>
                  <h3 className="font-bold text-slate-900 dark:text-white text-sm mt-0.5">
                    {item.title}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {item.location}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Attractive Full-Width User Rankings (Placed Below My Reported Items) */}
      <section className="surface-card rounded-3xl p-6 sm:p-8 shadow-md">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-100 dark:bg-amber-500/15 border border-amber-200 dark:border-amber-500/30 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <Trophy className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
                Community Helper Rankings
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Top community members ranked by verified items returned
              </p>
            </div>
          </div>
          <span className="text-xs font-semibold px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 self-start">
            Your Current Rank: #{user?.rank || 1}
          </span>
        </div>

        {leaderboard.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-400 text-center py-6">
            No ranked members yet.
          </p>
        ) : (
          <div className="space-y-6">
            {/* Top 3 Podium Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {leaderboard.slice(0, 3).map((entry, idx) => {
                const isMe = entry._id === user?._id;
                const initials = entry.name
                  .split(' ')
                  .map((p) => p[0])
                  .join('')
                  .slice(0, 2)
                  .toUpperCase();

                const tierStyles =
                  idx === 0
                    ? {
                        card: 'bg-gradient-to-br from-amber-50 via-white to-amber-50/40 dark:from-amber-500/15 dark:via-slate-900 dark:to-slate-900 border-amber-300 dark:border-amber-500/40',
                        badge: 'bg-amber-500 text-white',
                        icon: <Crown className="w-4 h-4 text-amber-500" />
                      }
                    : idx === 1
                    ? {
                        card: 'bg-gradient-to-br from-slate-100 via-white to-slate-50 dark:from-slate-800/70 dark:via-slate-900 dark:to-slate-900 border-slate-300 dark:border-slate-700',
                        badge: 'bg-slate-600 text-white',
                        icon: <Medal className="w-4 h-4 text-slate-500 dark:text-slate-300" />
                      }
                    : {
                        card: 'bg-gradient-to-br from-orange-50 via-white to-orange-50/40 dark:from-orange-500/10 dark:via-slate-900 dark:to-slate-900 border-orange-200 dark:border-orange-500/30',
                        badge: 'bg-orange-500 text-white',
                        icon: <Medal className="w-4 h-4 text-orange-500" />
                      };

                return (
                  <motion.div
                    key={entry._id}
                    whileHover={{ y: -4 }}
                    className={`rounded-2xl border p-5 flex flex-col justify-between gap-4 transition shadow-sm ${tierStyles.card} ${
                      isMe ? 'ring-2 ring-blue-500/50' : ''
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-extrabold ${tierStyles.badge}`}
                      >
                        #{entry.rank}
                      </span>
                      {tierStyles.icon}
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-2xl bg-blue-600 text-white font-extrabold text-sm flex items-center justify-center shadow-sm shrink-0">
                        {initials}
                      </div>
                      <div className="min-w-0">
                        <p className="font-bold text-slate-900 dark:text-white text-sm truncate">
                          {entry.name} {isMe && <span className="text-blue-600 dark:text-blue-400">(You)</span>}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 capitalize">
                          {entry.role === 'admin' ? 'Administrator' : 'Community Helper'}
                        </p>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-200/70 dark:border-slate-800 flex items-center justify-between text-xs">
                      <span className="text-slate-500 dark:text-slate-400">Verified Returns</span>
                      <span className="font-extrabold text-emerald-600 dark:text-emerald-400 text-sm">
                        {entry.itemsReturnedCount}
                      </span>
                    </div>
                  </motion.div>
                );
              })}
            </div>

            {/* Remaining Ranked Members (#4+) */}
            {leaderboard.length > 3 && (
              <div className="space-y-2">
                {leaderboard.slice(3).map((entry) => {
                  const isMe = entry._id === user?._id;
                  return (
                    <div
                      key={entry._id}
                      className={`flex items-center justify-between px-4 py-3 rounded-2xl border text-sm transition ${
                        isMe
                          ? 'bg-blue-50 dark:bg-blue-500/15 border-blue-200 dark:border-blue-500/30'
                          : 'bg-slate-50/70 dark:bg-slate-800/40 border-slate-200/70 dark:border-slate-800'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="font-extrabold text-blue-600 dark:text-blue-400 w-7">
                          #{entry.rank}
                        </span>
                        <span className="font-semibold text-slate-900 dark:text-white">
                          {entry.name} {isMe ? '(You)' : ''}
                        </span>
                      </div>
                      <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                        {entry.itemsReturnedCount} returned
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
