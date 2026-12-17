import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MapPin, Calendar, ShieldCheck, Award, Tag, Bookmark, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function ItemCard({ item, index = 0 }) {
  const { user, toggleSaveItem } = useAuth();
  const isLost = item.type === 'lost';
  const isSaved = user?.savedItems?.includes(item._id);

  const handleBookmark = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) return;
    await toggleSaveItem(item._id);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: Math.min(index * 0.05, 0.35) }}
      whileHover={{ y: -4 }}
    >
      <Link
        to={`/items/${item._id}`}
        className="group surface-card rounded-2xl overflow-hidden hover:border-blue-400 dark:hover:border-blue-500/50 hover:shadow-md transition-all duration-300 flex flex-col justify-between h-full"
      >
        <div>
          <div className="relative h-44 bg-slate-100 dark:bg-slate-800/80 flex items-center justify-center overflow-hidden">
            {item.imageUrl ? (
              <img
                src={item.imageUrl}
                alt={item.title}
                className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
              />
            ) : (
              <div className="text-slate-400 dark:text-slate-500 flex flex-col items-center gap-1.5">
                <Tag className="w-8 h-8" />
                <span className="text-xs font-medium">{item.category}</span>
              </div>
            )}

            <div className="absolute top-3 left-3 flex items-center gap-1.5">
              <span
                className={`px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider shadow-sm ${
                  isLost ? 'bg-rose-600 text-white' : 'bg-emerald-600 text-white'
                }`}
              >
                {item.type}
              </span>
              {item.isUrgent && (
                <span className="px-2.5 py-1 rounded-full text-[11px] font-bold uppercase bg-amber-500 text-white flex items-center gap-1 shadow-sm animate-pulse">
                  <AlertCircle className="w-3 h-3" /> Urgent
                </span>
              )}
            </div>

            <div className="absolute top-3 right-3 flex items-center gap-1.5">
              {item.isVerifiedListing && (
                <span className="bg-white/95 dark:bg-slate-900/90 border border-blue-200 dark:border-blue-500/40 text-blue-700 dark:text-blue-300 px-2.5 py-1 rounded-full text-[11px] font-semibold flex items-center gap-1 shadow-sm">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Verified
                </span>
              )}
              {user && (
                <button
                  onClick={handleBookmark}
                  title={isSaved ? 'Remove from Saved' : 'Save Item'}
                  className={`p-1.5 rounded-full backdrop-blur-md transition shadow-sm ${
                    isSaved
                      ? 'bg-blue-600 text-white'
                      : 'bg-white/90 dark:bg-slate-900/80 text-slate-600 dark:text-slate-300 hover:text-blue-600'
                  }`}
                >
                  <Bookmark className="w-3.5 h-3.5" fill={isSaved ? 'currentColor' : 'none'} />
                </button>
              )}
            </div>
          </div>

          <div className="p-4">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="font-semibold text-blue-600 dark:text-blue-400">{item.category}</span>
              <span className="capitalize px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-[11px] font-medium">
                {item.status.replace('_', ' ')}
              </span>
            </div>

            <h3 className="font-bold text-slate-900 dark:text-white text-base line-clamp-1 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition">
              {item.title}
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 line-clamp-2 leading-relaxed">
              {item.description}
            </p>
          </div>
        </div>

        <div className="px-4 pb-4 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400 space-y-1.5">
          <div className="flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-blue-500 shrink-0" />
            <span className="truncate">{item.location}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              {new Date(item.dateOccurred).toLocaleDateString()}
            </span>
            {item.rewardOffered > 0 && (
              <span className="flex items-center gap-1 font-semibold text-amber-600 dark:text-amber-400">
                <Award className="w-3.5 h-3.5" />₹{item.rewardOffered} Reward
              </span>
            )}
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
