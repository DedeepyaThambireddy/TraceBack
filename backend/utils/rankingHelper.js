import User from '../models/User.js';

export const getRankedUsers = async () => {
  const users = await User.find({ isSuspended: false })
    .select('name email role itemsReturnedCount createdAt')
    .sort({ itemsReturnedCount: -1, createdAt: 1 });

  return users.map((u, idx) => ({
    _id: u._id,
    name: u.name,
    role: u.role,
    itemsReturnedCount: u.itemsReturnedCount,
    rank: idx + 1
  }));
};

export const getUserRankInfo = async (userId) => {
  const ranked = await getRankedUsers();
  const entry = ranked.find((u) => u._id.toString() === userId.toString());
  return {
    rank: entry ? entry.rank : ranked.length,
    totalRankedUsers: ranked.length
  };
};
