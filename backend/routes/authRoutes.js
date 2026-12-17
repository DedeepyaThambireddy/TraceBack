import express from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Notification from '../models/Notification.js';
import { protect } from '../middleware/authMiddleware.js';
import { getRankedUsers, getUserRankInfo } from '../utils/rankingHelper.js';

const router = express.Router();

const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });

router.post('/register', async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required' });
    }

    const exists = await User.findOne({ email });
    if (exists) {
      return res.status(400).json({ message: 'Email is already registered' });
    }

    const user = await User.create({ name, email, password, phone, role: 'user' });
    const rankInfo = await getUserRankInfo(user._id);

    // Send a welcome notification right away
    const welcomeNotif = await Notification.create({
      user: user._id,
      title: 'Welcome to TraceBack!',
      message: 'Your account is ready. Post a lost or found report anytime from the top menu.',
      link: '/feed'
    });

    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      itemsReturnedCount: user.itemsReturnedCount,
      savedItems: user.savedItems,
      rank: rankInfo.rank,
      totalRankedUsers: rankInfo.totalRankedUsers,
      token: generateToken(user._id),
      notifications: [welcomeNotif]
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const normalizedEmail = (email || '').trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail });

    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    if (user.isSuspended) {
      return res.status(403).json({ message: 'Your account has been suspended.' });
    }

    const [rankInfo, notifications] = await Promise.all([
      getUserRankInfo(user._id),
      Notification.find({ user: user._id }).sort({ createdAt: -1 }).limit(15)
    ]);

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      itemsReturnedCount: user.itemsReturnedCount,
      savedItems: user.savedItems,
      rank: rankInfo.rank,
      totalRankedUsers: rankInfo.totalRankedUsers,
      token: generateToken(user._id),
      notifications
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/me', protect, async (req, res) => {
  const [notifications, rankInfo] = await Promise.all([
    Notification.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(15),
    getUserRankInfo(req.user._id)
  ]);

  res.json({
    user: {
      ...req.user.toObject(),
      rank: rankInfo.rank,
      totalRankedUsers: rankInfo.totalRankedUsers
    },
    notifications
  });
});

router.get('/leaderboard', async (req, res) => {
  try {
    const ranked = await getRankedUsers();
    res.json(ranked.slice(0, 10));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/saved/:itemId', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const { itemId } = req.params;
    const exists = user.savedItems.some((id) => id.toString() === itemId);

    if (exists) {
      user.savedItems = user.savedItems.filter((id) => id.toString() !== itemId);
    } else {
      user.savedItems.push(itemId);
    }
    await user.save();

    res.json({ saved: !exists, savedItems: user.savedItems });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/saved', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate('savedItems');
    res.json(user.savedItems || []);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.patch('/notifications/read', protect, async (req, res) => {
  await Notification.updateMany({ user: req.user._id, isRead: false }, { isRead: true });
  res.json({ message: 'Notifications marked as read' });
});

export default router;
