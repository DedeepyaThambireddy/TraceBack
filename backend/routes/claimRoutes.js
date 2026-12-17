import express from 'express';
import Claim from '../models/Claim.js';
import Item from '../models/Item.js';
import User from '../models/User.js';
import Notification from '../models/Notification.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/', protect, async (req, res) => {
  try {
    const { itemId, initialClaimNote, proofDetails } = req.body;
    const item = await Item.findById(itemId);
    if (!item) return res.status(404).json({ message: 'Item not found' });

    if (item.reportedBy.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: 'You cannot submit a claim on your own post' });
    }

    const existing = await Claim.findOne({ item: itemId, claimant: req.user._id });
    if (existing) {
      return res.status(400).json({ message: 'You have already submitted a claim for this item' });
    }

    const claim = await Claim.create({
      item: itemId,
      claimant: req.user._id,
      ownerOrFinder: item.reportedBy,
      initialClaimNote,
      proofDetails,
      messages: [
        {
          sender: req.user._id,
          senderName: req.user.name,
          text: `Hi! I submitted a claim: "${initialClaimNote}"`
        }
      ]
    });

    if (item.status === 'open') {
      item.status = 'claim_pending';
      await item.save();
    }

    await Notification.create({
      user: item.reportedBy,
      title: 'New Ownership Claim Received',
      message: `${req.user.name} submitted a claim for "${item.title}". Ask verification questions to confirm ownership.`,
      link: '/my-activity'
    });

    res.status(201).json(claim);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/my', protect, async (req, res) => {
  try {
    const query =
      req.user.role === 'admin'
        ? {}
        : { $or: [{ claimant: req.user._id }, { ownerOrFinder: req.user._id }] };

    const claims = await Claim.find(query)
      .populate('item', 'title type category location landmark custodyLocation status')
      .populate('claimant', 'name email phone itemsReturnedCount')
      .populate('ownerOrFinder', 'name email phone itemsReturnedCount')
      .sort({ updatedAt: -1 });

    res.json(claims);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/:id/questions', protect, async (req, res) => {
  try {
    const { question } = req.body;
    if (!question?.trim()) {
      return res.status(400).json({ message: 'Question cannot be empty' });
    }

    const claim = await Claim.findById(req.params.id).populate('item', 'title');
    if (!claim) return res.status(404).json({ message: 'Claim not found' });

    const isReporter = claim.ownerOrFinder.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';
    if (!isReporter && !isAdmin) {
      return res.status(403).json({ message: 'Only the finder/reporter or admin can ask verification questions' });
    }

    claim.verificationQuestions.push({
      question: question.trim(),
      askedBy: req.user._id,
      askedByName: req.user.name,
      askedByRole: req.user.role
    });
    await claim.save();

    await Notification.create({
      user: claim.claimant,
      title: 'New Verification Question',
      message: `${req.user.name} asked a question to verify "${claim.item?.title}".`,
      link: '/my-activity'
    });

    res.json(claim);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.patch('/:id/questions/:qId/answer', protect, async (req, res) => {
  try {
    const { answer } = req.body;
    if (!answer?.trim()) return res.status(400).json({ message: 'Answer cannot be empty' });

    const claim = await Claim.findById(req.params.id).populate('item', 'title');
    if (!claim) return res.status(404).json({ message: 'Claim not found' });

    if (claim.claimant.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only the claimant can answer verification questions' });
    }

    const q = claim.verificationQuestions.id(req.params.qId);
    if (!q) return res.status(404).json({ message: 'Question not found' });

    q.answer = answer.trim();
    q.answeredAt = new Date();
    q.reviewStatus = 'pending';
    await claim.save();

    await Notification.create({
      user: claim.ownerOrFinder,
      title: 'Verification Answer Received',
      message: `${req.user.name} answered your question for "${claim.item?.title}".`,
      link: '/my-activity'
    });

    res.json(claim);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.patch('/:id/questions/:qId/review', protect, async (req, res) => {
  try {
    const { reviewStatus } = req.body;
    const claim = await Claim.findById(req.params.id);
    if (!claim) return res.status(404).json({ message: 'Claim not found' });

    const isReporter = claim.ownerOrFinder.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';
    if (!isReporter && !isAdmin) {
      return res.status(403).json({ message: 'Only the finder/reporter or admin can review answers' });
    }

    const q = claim.verificationQuestions.id(req.params.qId);
    if (!q) return res.status(404).json({ message: 'Question not found' });

    if (['verified', 'mismatch', 'pending'].includes(reviewStatus)) {
      q.reviewStatus = reviewStatus;
    }
    await claim.save();
    res.json(claim);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/:id/messages', protect, async (req, res) => {
  try {
    const claim = await Claim.findById(req.params.id);
    if (!claim) return res.status(404).json({ message: 'Claim not found' });

    const uid = req.user._id.toString();
    const allowed =
      claim.claimant.toString() === uid ||
      claim.ownerOrFinder.toString() === uid ||
      req.user.role === 'admin';

    if (!allowed) return res.status(403).json({ message: 'Not part of this claim' });

    claim.messages.push({
      sender: req.user._id,
      senderName: req.user.role === 'admin' ? `${req.user.name} (Admin)` : req.user.name,
      text: req.body.text
    });
    await claim.save();

    const recipientId =
      claim.claimant.toString() === uid ? claim.ownerOrFinder : claim.claimant;
    await Notification.create({
      user: recipientId,
      title: `New message from ${req.user.name}`,
      message: req.body.text.slice(0, 80),
      link: '/my-activity'
    });

    res.json(claim);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.patch('/:id/status', protect, async (req, res) => {
  try {
    const { status, handoffSpot } = req.body;
    const claim = await Claim.findById(req.params.id).populate('item');
    if (!claim) return res.status(404).json({ message: 'Claim not found' });

    const uid = req.user._id.toString();
    const isReporter = claim.ownerOrFinder.toString() === uid;
    const isAdmin = req.user.role === 'admin';

    if (!isReporter && !isAdmin) {
      return res.status(403).json({ message: 'Only the item reporter or admin can update status' });
    }

    const previousStatus = claim.status;
    claim.status = status;
    if (handoffSpot) claim.handoffSpot = handoffSpot;
    await claim.save();

    const item = await Item.findById(claim.item._id);
    if (status === 'approved') {
      item.status = 'verified';
      item.claimedBy = claim.claimant;
      await item.save();

      await Notification.create({
        user: claim.claimant,
        title: 'Ownership Verified!',
        message: `Your claim on "${item.title}" was approved. Contacts are unlocked in My Activity.`,
        link: '/my-activity'
      });
    } else if (status === 'completed' && previousStatus !== 'completed') {
      item.status = 'returned';
      item.claimedBy = claim.claimant;
      await item.save();

      const helperUserId =
        item.type === 'found' ? claim.ownerOrFinder : claim.claimant;

      await User.findByIdAndUpdate(helperUserId, {
        $inc: { itemsReturnedCount: 1 }
      });

      await Notification.create({
        user: claim.claimant,
        title: 'Item Marked as Returned!',
        message: `"${item.title}" handoff is complete. Thank you for using TraceBack!`,
        link: '/my-activity'
      });
    } else if (status === 'rejected') {
      item.status = 'open';
      await item.save();
    }

    res.json(claim);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
