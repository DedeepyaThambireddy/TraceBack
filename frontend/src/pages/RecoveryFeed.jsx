import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, Filter, PlusCircle } from 'lucide-react';
import api from '../api/axios';
import ItemCard from '../components/ItemCard';
import { useAuth } from '../context/AuthContext';

const CATEGORIES = [
  'All',
  'Electronics',
  'Wallet & IDs',
  'Keys',
  'Bags & Luggage',
  'Pets',
  'Jewelry',
  'Documents',
  'Other'
];

export default function RecoveryFeed() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [type, setType] = useState('all');
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');

  const fetchItems = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/items', {
        params: { type, category, search }
      });
      setItems(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, [type, category]);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchItems();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        className="surface-card rounded-3xl p-6 sm:p-8 mb-8"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-blue-600 dark:text-blue-400">
              Live Community Directory
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-1">
              {user ? `Welcome back, ${user.name.split(' ')[0]} — Recovery Feed` : 'Recovery Feed'}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Search active lost and found reports, bookmark matches, or submit a verified claim.
            </p>
          </div>
          {user && (
            <Link
              to="/report"
              className="inline-flex items-center gap-2 self-start bg-blue-600 hover:bg-blue-700 text-white font-semibold px-5 py-2.5 rounded-xl text-sm shadow-sm transition"
            >
              <PlusCircle className="w-4 h-4" />
              Post Lost / Found
            </Link>
          )}
        </div>

        <form onSubmit={handleSearch} className="mt-6 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search items, brands, locations..."
              className="w-full pl-11 pr-4 py-3 field-input text-sm"
            />
          </div>
          <button
            type="submit"
            className="bg-slate-900 dark:bg-blue-600 hover:bg-slate-800 dark:hover:bg-blue-700 text-white font-semibold px-6 py-3 rounded-xl text-sm transition"
          >
            Search
          </button>
        </form>
      </motion.div>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-2">
          {['all', 'lost', 'found'].map((t) => (
            <button
              key={t}
              onClick={() => setType(t)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold capitalize transition ${
                type === t
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'surface-card text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {t === 'all' ? 'All Items' : `${t} Items`}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <Filter className="w-4 h-4 text-slate-400 shrink-0" />
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition ${
                category === cat
                  ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-950 font-semibold'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="text-center py-20 text-slate-500 dark:text-slate-400">
          Scanning live reports...
        </div>
      ) : items.length === 0 ? (
        <div className="surface-card rounded-3xl p-14 text-center space-y-3">
          <p className="text-lg font-bold text-slate-900 dark:text-white">
            No items reported yet
          </p>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            This is a fresh recovery feed. Be the first to report a lost or found item and see smart matching in action.
          </p>
          {user && (
            <div className="pt-2">
              <Link
                to="/report"
                className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold px-5 py-2.5 rounded-xl text-sm transition"
              >
                <PlusCircle className="w-4 h-4" />
                Report First Item
              </Link>
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((item, idx) => (
            <ItemCard key={item._id} item={item} index={idx} />
          ))}
        </div>
      )}
    </div>
  );
}
