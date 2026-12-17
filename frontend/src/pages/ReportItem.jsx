import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { AlertCircle } from 'lucide-react';
import api from '../api/axios';

const CATEGORIES = [
  'Electronics',
  'Wallet & IDs',
  'Keys',
  'Bags & Luggage',
  'Pets',
  'Jewelry',
  'Documents',
  'Other'
];

const CUSTODY_PRESETS = ['With Me', 'Security Desk', 'Front Reception', 'Police Station'];

export default function ReportItem() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    type: 'lost',
    title: '',
    description: '',
    category: 'Electronics',
    location: '',
    landmark: '',
    conditionNote: '',
    dateOccurred: new Date().toISOString().split('T')[0],
    color: '',
    brand: '',
    rewardOffered: 0,
    isUrgent: false,
    custodyLocation: 'With Me'
  });
  const [imageFile, setImageFile] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const formData = new FormData();
      Object.entries(form).forEach(([k, v]) => formData.append(k, v));
      if (imageFile) formData.append('image', imageFile);

      const { data } = await api.post('/items', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      navigate(`/items/${data.item._id}`);
    } catch (err) {
      alert(err.response?.data?.message || 'Error submitting report');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="surface-card rounded-3xl p-6 sm:p-8 shadow-md"
      >
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
          Report a Lost or Found Item
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 mb-6">
          Share accurate details so TraceBack can automatically alert potential matches.
        </p>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-2 gap-3">
            {['lost', 'found'].map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setForm({ ...form, type: t })}
                className={`py-3 rounded-xl font-bold text-sm uppercase tracking-wider border transition ${
                  form.type === t
                    ? t === 'lost'
                      ? 'bg-rose-600 text-white border-rose-600 shadow-sm'
                      : 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                }`}
              >
                I {t} an Item
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Item Title *
              </label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g., Black Samsonite Backpack"
                className="w-full px-3.5 py-2.5 field-input text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Category *
              </label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full px-3.5 py-2.5 field-input text-sm"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Description *
            </label>
            <textarea
              rows={3}
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Describe the item clearly (if you found it, keep 1-2 private details hidden so you can ask the claimant later)..."
              className="w-full px-3.5 py-2.5 field-input text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Location / Area *
              </label>
              <input
                type="text"
                required
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                placeholder="e.g., Central Metro Station"
                className="w-full px-3.5 py-2.5 field-input text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Exact Spot / Landmark (Optional)
              </label>
              <input
                type="text"
                value={form.landmark}
                onChange={(e) => setForm({ ...form, landmark: e.target.value })}
                placeholder="e.g., Near Gate 2 ticket kiosk"
                className="w-full px-3.5 py-2.5 field-input text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Date *
              </label>
              <input
                type="date"
                required
                value={form.dateOccurred}
                onChange={(e) => setForm({ ...form, dateOccurred: e.target.value })}
                className="w-full px-3.5 py-2.5 field-input text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Color
              </label>
              <input
                type="text"
                value={form.color}
                onChange={(e) => setForm({ ...form, color: e.target.value })}
                placeholder="e.g., Navy Blue"
                className="w-full px-3.5 py-2.5 field-input text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Brand
              </label>
              <input
                type="text"
                value={form.brand}
                onChange={(e) => setForm({ ...form, brand: e.target.value })}
                placeholder="e.g., Apple / Fossil"
                className="w-full px-3.5 py-2.5 field-input text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Item Condition (Optional)
              </label>
              <input
                type="text"
                value={form.conditionNote}
                onChange={(e) => setForm({ ...form, conditionNote: e.target.value })}
                placeholder="e.g., Good condition, slight scratch on cover"
                className="w-full px-3.5 py-2.5 field-input text-sm"
              />
            </div>

            {form.type === 'lost' ? (
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Optional Reward (₹)
                </label>
                <input
                  type="number"
                  min={0}
                  value={form.rewardOffered}
                  onChange={(e) => setForm({ ...form, rewardOffered: e.target.value })}
                  className="w-full px-3.5 py-2.5 field-input text-sm"
                />
              </div>
            ) : (
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Where is the item kept right now?
                </label>
                <input
                  type="text"
                  value={form.custodyLocation}
                  onChange={(e) => setForm({ ...form, custodyLocation: e.target.value })}
                  placeholder="With Me / Security Desk"
                  className="w-full px-3.5 py-2.5 field-input text-sm"
                />
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {CUSTODY_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setForm({ ...form, custodyLocation: preset })}
                      className="text-[11px] px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-blue-500/15 transition"
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <label className="flex items-center gap-3 p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={form.isUrgent}
              onChange={(e) => setForm({ ...form, isUrgent: e.target.checked })}
              className="w-4 h-4 rounded text-amber-600 focus:ring-amber-500"
            />
            <div className="flex items-center gap-2 text-sm">
              <AlertCircle className="w-4 h-4 text-amber-500 shrink-0" />
              <span className="font-medium text-slate-800 dark:text-slate-200">
                Mark as Urgent
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                (Pins to top for pets, passports, wallets, or medical items)
              </span>
            </div>
          </label>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Upload Photo
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setImageFile(e.target.files[0])}
              className="block w-full text-sm text-slate-500 dark:text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-blue-50 dark:file:bg-blue-500/15 file:text-blue-700 dark:file:text-blue-300 hover:file:bg-blue-100 dark:hover:file:bg-blue-500/25"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-xl text-sm transition shadow-sm"
          >
            {loading ? 'Publishing Report...' : 'Publish Report'}
          </button>
        </form>
      </motion.div>
    </div>
  );
}
