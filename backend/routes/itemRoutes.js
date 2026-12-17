import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import Item from '../models/Item.js';
import Notification from '../models/Notification.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';
import { findPotentialMatches, findBestGlobalMatch } from '../utils/matchEngine.js';

const router = express.Router();

const uploadDir = path.join(process.cwd(), 'uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname.replace(/\s+/g, '_')}`)
});
const upload = multer({ storage });

router.get('/live-match-preview', async (req, res) => {
  try {
    const best = await findBestGlobalMatch();
    if (best) {
      return res.json({
        mode: 'live',
        matchScore: best.matchScore,
        lostItem: best.lostItem,
        foundItem: best.foundItem
      });
    }
    return res.json({
      mode: 'sample',
      matchScore: 94,
      lostItem: {
        _id: null,
        title: 'Navy Case AirPods Pro',
        location: 'Central Metro Gate 2',
        category: 'Electronics'
      },
      foundItem: {
        _id: null,
        title: 'Apple AirPods Pro (2nd Gen) — Navy Silicone',
        location: 'Central Metro Station',
        custodyLocation: 'Central Station Security Desk',
        category: 'Electronics'
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/', async (req, res) => {
  try {
    const { type, category, status, search, location } = req.query;
    const query = {};

    if (type && type !== 'all') query.type = type;
    if (category && category !== 'All') query.category = category;
    if (status && status !== 'all') {
      query.status = status;
    } else {
      query.status = { $ne: 'flagged' };
    }
    if (location) query.location = { $regex: location, $options: 'i' };
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { location: { $regex: search, $options: 'i' } },
        { brand: { $regex: search, $options: 'i' } }
      ];
    }

    const items = await Item.find(query)
      .populate('reportedBy', 'name role itemsReturnedCount')
      .sort({ isUrgent: -1, createdAt: -1 });

    res.json(items);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/my', protect, async (req, res) => {
  try {
    const items = await Item.find({ reportedBy: req.user._id }).sort({ createdAt: -1 });
    res.json(items);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const item = await Item.findById(req.params.id).populate(
      'reportedBy',
      'name email phone role itemsReturnedCount'
    );
    if (!item) return res.status(404).json({ message: 'Item not found' });

    const matches = await findPotentialMatches(item);
    res.json({ item, matches });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/', protect, upload.single('image'), async (req, res) => {
  try {
    const {
      type,
      title,
      description,
      category,
      location,
      landmark,
      conditionNote,
      dateOccurred,
      color,
      brand,
      rewardOffered,
      isUrgent,
      custodyLocation,
      imageUrl
    } = req.body;

    const finalImage = req.file ? `/uploads/${req.file.filename}` : imageUrl || '';

    const item = await Item.create({
      type,
      title,
      description,
      category,
      location,
      landmark,
      conditionNote,
      dateOccurred: dateOccurred || new Date(),
      color,
      brand,
      rewardOffered: Number(rewardOffered) || 0,
      isUrgent: isUrgent === 'true' || isUrgent === true,
      custodyLocation: custodyLocation || 'With Reporter',
      imageUrl: finalImage,
      reportedBy: req.user._id
    });

    const matches = await findPotentialMatches(item);
    for (const m of matches) {
      if (m.matchScore >= 50) {
        await Notification.create({
          user: m.item.reportedBy._id,
          title: `Smart Match Found (${m.matchScore}% match)`,
          message: `A ${item.type} "${item.title}" was just reported near ${item.location}.`,
          link: `/items/${item._id}`
        });
      }
    }

    res.status(201).json({ item, matches });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.patch('/:id/moderate', protect, authorizeRoles('admin'), async (req, res) => {
  try {
    const { status, isVerifiedListing, custodyLocation } = req.body;
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Item not found' });

    if (status) item.status = status;
    if (typeof isVerifiedListing === 'boolean') item.isVerifiedListing = isVerifiedListing;
    if (custodyLocation) item.custodyLocation = custodyLocation;

    await item.save();
    res.json(item);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.delete('/:id', protect, async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Item not found' });

    const isOwner = item.reportedBy.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';
    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: 'Not authorized to delete this listing' });
    }

    await item.deleteOne();
    res.json({ message: 'Item deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
