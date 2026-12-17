import { useState } from 'react';
import { motion } from 'framer-motion';
import { X, ShieldCheck } from 'lucide-react';
import api from '../api/axios';

export default function ClaimModal({ item, onClose, onSuccess }) {
  const [initialClaimNote, setInitialClaimNote] = useState('');
  const [proofDetails, setProofDetails] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await api.post('/claims', {
        itemId: item._id,
        initialClaimNote,
        proofDetails
      });
      onSuccess();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit claim');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="surface-card rounded-2xl max-w-md w-full p-6 shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
          <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400 font-bold">
            <ShieldCheck className="w-5 h-5" />
            <h3>{item.type === 'found' ? 'Start Ownership Claim' : 'Report That You Found It'}</h3>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-700 dark:hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            Share a few identifying details below. The finder or admin may ask additional verification questions in <strong>My Activity</strong> to ensure the item goes to the right person.
          </p>

          {error && (
            <p className="text-sm text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/20 p-2.5 rounded-lg">
              {error}
            </p>
          )}

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Identifying Details *
            </label>
            <textarea
              rows={3}
              required
              value={initialClaimNote}
              onChange={(e) => setInitialClaimNote(e.target.value)}
              placeholder="e.g., Lock screen photo, contents inside, unique sticker, or exact spot lost/found..."
              className="w-full px-3.5 py-2.5 field-input text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Extra Proof (Optional)
            </label>
            <input
              type="text"
              value={proofDetails}
              onChange={(e) => setProofDetails(e.target.value)}
              placeholder="Serial number, invoice ID, or link to photo"
              className="w-full px-3.5 py-2.5 field-input text-sm"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2 text-sm font-semibold bg-blue-600 hover:bg-blue-700 text-white rounded-xl disabled:opacity-50"
            >
              {loading ? 'Sending...' : 'Submit Claim'}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
