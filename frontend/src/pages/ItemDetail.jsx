import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  MapPin,
  Calendar,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
  Flag,
  Building2,
  Share2,
  Bookmark,
  Check,
  Info
} from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import ClaimModal from '../components/ClaimModal';

export default function ItemDetail() {
  const { id } = useParams();
  const { user, toggleSaveItem } = useAuth();
  const navigate = useNavigate();

  const [item, setItem] = useState(null);
  const [matches, setMatches] = useState([]);
  const [showClaimModal, setShowClaimModal] = useState(false);
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadItem = async () => {
    try {
      const { data } = await api.get(`/items/${id}`);
      setItem(data.item);
      setMatches(data.matches || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadItem();
  }, [id]);

  const handleAdminAction = async (payload) => {
    await api.patch(`/items/${id}/moderate`, payload);
    loadItem();
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) return <div className="p-12 text-center text-slate-500 dark:text-slate-400">Loading details...</div>;
  if (!item) return <div className="p-12 text-center text-slate-500 dark:text-slate-400">Item not found.</div>;

  const isOwner = user && item.reportedBy?._id === user._id;
  const isAdmin = user && user.role === 'admin';
  const isSaved = user?.savedItems?.includes(item._id);

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-8">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="surface-card rounded-3xl overflow-hidden grid grid-cols-1 md:grid-cols-2 shadow-md"
      >
        <div className="bg-slate-100 dark:bg-slate-800 min-h-[300px] flex items-center justify-center">
          {item.imageUrl ? (
            <img src={item.imageUrl} alt={item.title} className="w-full h-full object-cover" />
          ) : (
            <span className="text-slate-400 dark:text-slate-500 text-sm">No image uploaded</span>
          )}
        </div>

        <div className="p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-3">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${
                    item.type === 'lost'
                      ? 'bg-rose-100 dark:bg-rose-500/20 text-rose-700 dark:text-rose-300'
                      : 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                  }`}
                >
                  {item.type}
                </span>
                <span className="text-xs font-semibold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-500/10 border border-blue-200 dark:border-blue-500/20 px-2.5 py-1 rounded-full">
                  {item.category}
                </span>
                {item.isVerifiedListing && (
                  <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-300 flex items-center gap-1">
                    <ShieldCheck className="w-4 h-4" /> Verified Desk
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1.5">
                {user && (
                  <button
                    onClick={() => toggleSaveItem(item._id)}
                    title={isSaved ? 'Saved' : 'Save Item'}
                    className={`p-2 rounded-xl border transition ${
                      isSaved
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'border-slate-200 dark:border-slate-700 text-slate-500 hover:text-blue-600'
                    }`}
                  >
                    <Bookmark className="w-4 h-4" fill={isSaved ? 'currentColor' : 'none'} />
                  </button>
                )}
                <button
                  onClick={handleShare}
                  title="Copy share link"
                  className="flex items-center gap-1 px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Share2 className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copied' : 'Share'}</span>
                </button>
              </div>
            </div>

            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">{item.title}</h1>
            <p className="text-slate-600 dark:text-slate-300 text-sm mt-3 leading-relaxed">
              {item.description}
            </p>

            <div className="mt-5 space-y-2.5 text-sm text-slate-600 dark:text-slate-300 border-t border-slate-200 dark:border-slate-800 pt-4">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-blue-500" />
                <span>
                  <strong className="text-slate-900 dark:text-white">Location:</strong> {item.location}
                  {item.landmark ? ` (${item.landmark})` : ''}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-blue-500" />
                <span>
                  <strong className="text-slate-900 dark:text-white">Date:</strong>{' '}
                  {new Date(item.dateOccurred).toLocaleDateString()}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Building2 className="w-4 h-4 text-blue-500" />
                <span>
                  <strong className="text-slate-900 dark:text-white">Custody:</strong>{' '}
                  {item.custodyLocation}
                </span>
              </div>
              {item.conditionNote && (
                <div className="flex items-center gap-2">
                  <Info className="w-4 h-4 text-blue-500" />
                  <span>
                    <strong className="text-slate-900 dark:text-white">Condition:</strong>{' '}
                    {item.conditionNote}
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-200 dark:border-slate-800">
            {!user ? (
              <Link
                to="/login"
                className="block text-center w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-xl text-sm transition"
              >
                Get Started to Claim or Contact
              </Link>
            ) : !isOwner && item.status !== 'returned' ? (
              <button
                onClick={() => setShowClaimModal(true)}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-xl text-sm transition shadow-sm"
              >
                {item.type === 'found' ? 'Claim This Item' : 'I Found This Item'}
              </button>
            ) : (
              <p className="text-xs text-slate-500 dark:text-slate-400 text-center">
                Status:{' '}
                <strong className="uppercase text-blue-600 dark:text-blue-400">
                  {item.status.replace('_', ' ')}
                </strong>
              </p>
            )}

            {isAdmin && (
              <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-800 flex flex-wrap gap-2">
                <button
                  onClick={() => handleAdminAction({ isVerifiedListing: !item.isVerifiedListing })}
                  className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/30"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {item.isVerifiedListing ? 'Unverify Custody' : 'Verify Custody'}
                </button>
                <button
                  onClick={() => handleAdminAction({ status: 'flagged' })}
                  className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-xl bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-500/30"
                >
                  <Flag className="w-3.5 h-3.5" />
                  Flag Listing
                </button>
              </div>
            )}
          </div>
        </div>
      </motion.div>

      {matches.length > 0 && (
        <div className="surface-card border-blue-200 dark:border-blue-500/25 rounded-3xl p-6">
          <div className="flex items-center gap-2 text-blue-700 dark:text-blue-400 font-bold mb-4">
            <Sparkles className="w-5 h-5" />
            <h2>Smart Potential Matches ({matches.length})</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {matches.map(({ item: m, matchScore }) => (
              <Link
                key={m._id}
                to={`/items/${m._id}`}
                className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 hover:border-blue-400 rounded-2xl p-4 transition flex justify-between items-start"
              >
                <div>
                  <span className="text-[11px] font-bold uppercase text-blue-600 dark:text-blue-400">
                    {m.type}
                  </span>
                  <h3 className="font-semibold text-slate-900 dark:text-white text-sm mt-0.5">
                    {m.title}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{m.location}</p>
                </div>
                <span className="bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 text-xs font-bold px-2.5 py-1 rounded-full">
                  {matchScore}% Match
                </span>
              </Link>
            ))}
          </div>
        </div>
      )}

      {showClaimModal && (
        <ClaimModal
          item={item}
          onClose={() => setShowClaimModal(false)}
          onSuccess={() => {
            setShowClaimModal(false);
            navigate('/my-activity');
          }}
        />
      )}
    </div>
  );
}
