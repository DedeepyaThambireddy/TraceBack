import express from 'express';
import User from '../models/User.js';
import Item from '../models/Item.js';
import Claim from '../models/Claim.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';
import { getRankedUsers } from '../utils/rankingHelper.js';

const router = express.Router();

router.get('/public-stats', async (req, res) => {
  try {
    const [totalItems, returnedItems, totalUsers] = await Promise.all([
      Item.countDocuments({ status: { $ne: 'flagged' } }),
      Item.countDocuments({ status: 'returned' }),
      User.countDocuments()
    ]);
    res.json({ totalItems, returnedItems, totalUsers });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/stats', protect, authorizeRoles('admin'), async (req, res) => {
  try {
    const [totalUsers, totalItems, returnedItems, openItems, flaggedItems, activeClaims] =
      await Promise.all([
        User.countDocuments(),
        Item.countDocuments(),
        Item.countDocuments({ status: 'returned' }),
        Item.countDocuments({ status: { $in: ['open', 'claim_pending'] } }),
        Item.countDocuments({ status: 'flagged' }),
        Claim.countDocuments({ status: 'pending' })
      ]);

    const categoryBreakdown = await Item.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    res.json({
      totalUsers,
      totalItems,
      returnedItems,
      openItems,
      flaggedItems,
      activeClaims,
      recoveryRate: totalItems ? Math.round((returnedItems / totalItems) * 100) : 0,
      categoryBreakdown
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/users', protect, authorizeRoles('admin'), async (req, res) => {
  const [users, ranked] = await Promise.all([
    User.find().select('-password').sort({ itemsReturnedCount: -1, createdAt: 1 }),
    getRankedUsers()
  ]);

  const rankMap = new Map(ranked.map((r) => [r._id.toString(), r.rank]));
  const enriched = users.map((u) => ({
    ...u.toObject(),
    rank: rankMap.get(u._id.toString()) || null
  }));

  res.json(enriched);
});

router.patch('/users/:id', protect, authorizeRoles('admin'), async (req, res) => {
  try {
    const { isSuspended } = req.body;
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    if (typeof isSuspended === 'boolean') user.isSuspended = isSuspended;
    await user.save();

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      isSuspended: user.isSuspended
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
