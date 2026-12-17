import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ShieldCheck, Users } from 'lucide-react';
import api from '../api/axios';

export default function AdminPanel() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);

  const loadAdminData = async () => {
    const [statsRes, usersRes] = await Promise.all([
      api.get('/admin/stats'),
      api.get('/admin/users')
    ]);
    setStats(statsRes.data);
    setUsers(usersRes.data);
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  const toggleSuspension = async (id, currentSuspended) => {
    await api.patch(`/admin/users/${id}`, { isSuspended: !currentSuspended });
    loadAdminData();
  };

  if (!stats) {
    return (
      <div className="p-12 text-center text-slate-500 dark:text-slate-400">
        Loading Admin Command Center...
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 rounded-2xl bg-amber-100 dark:bg-amber-500/15 border border-amber-200 dark:border-amber-500/30 text-amber-700 dark:text-amber-300 flex items-center justify-center">
          <ShieldCheck className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            Administrator Command Center
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Platform recovery metrics, custody verification, and member rankings
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Reports', val: stats.totalItems, color: 'text-slate-900 dark:text-white' },
          {
            label: 'Items Returned',
            val: `${stats.returnedItems} (${stats.recoveryRate}%)`,
            color: 'text-emerald-600 dark:text-emerald-400'
          },
          { label: 'Pending Claims', val: stats.activeClaims, color: 'text-blue-600 dark:text-blue-400' },
          { label: 'Flagged Items', val: stats.flaggedItems, color: 'text-rose-600 dark:text-rose-400' }
        ].map((kpi, i) => (
          <motion.div
            key={kpi.label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.06 }}
            className="surface-card rounded-2xl p-5"
          >
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">{kpi.label}</p>
            <p className={`text-2xl font-extrabold mt-1 ${kpi.color}`}>{kpi.val}</p>
          </motion.div>
        ))}
      </div>

      <div className="surface-card rounded-3xl overflow-hidden shadow-md">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center gap-2 font-bold text-slate-900 dark:text-white">
          <Users className="w-5 h-5 text-blue-600 dark:text-blue-400" />
          <h2>Registered Members & Rankings</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-xs uppercase text-slate-500 dark:text-slate-400">
              <tr>
                <th className="px-6 py-3.5">Rank</th>
                <th className="px-6 py-3.5">User</th>
                <th className="px-6 py-3.5">Items Returned</th>
                <th className="px-6 py-3.5">Role</th>
                <th className="px-6 py-3.5">Status</th>
                <th className="px-6 py-3.5">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {users.map((u) => (
                <tr key={u._id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                  <td className="px-6 py-3.5 font-extrabold text-blue-600 dark:text-blue-400">
                    {u.rank ? `#${u.rank}` : '—'}
                  </td>
                  <td className="px-6 py-3.5">
                    <p className="font-semibold text-slate-900 dark:text-white">{u.name}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{u.email}</p>
                  </td>
                  <td className="px-6 py-3.5 font-semibold text-emerald-600 dark:text-emerald-400">
                    {u.itemsReturnedCount || 0}
                  </td>
                  <td className="px-6 py-3.5">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize ${
                        u.role === 'admin'
                          ? 'bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {u.role}
                    </span>
                  </td>
                  <td className="px-6 py-3.5">
                    <span
                      className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                        u.isSuspended
                          ? 'bg-rose-100 dark:bg-rose-500/20 text-rose-700 dark:text-rose-300'
                          : 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                      }`}
                    >
                      {u.isSuspended ? 'Suspended' : 'Active'}
                    </span>
                  </td>
                  <td className="px-6 py-3.5">
                    {u.role !== 'admin' ? (
                      <button
                        onClick={() => toggleSuspension(u._id, u.isSuspended)}
                        className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                      >
                        {u.isSuspended ? 'Reinstate' : 'Suspend'}
                      </button>
                    ) : (
                      <span className="text-xs text-slate-400">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
