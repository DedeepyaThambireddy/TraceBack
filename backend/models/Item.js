import mongoose from 'mongoose';

const itemSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ['lost', 'found'],
      required: true
    },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    category: {
      type: String,
      enum: ['Electronics', 'Wallet & IDs', 'Keys', 'Bags & Luggage', 'Pets', 'Jewelry', 'Documents', 'Other'],
      required: true
    },
    location: { type: String, required: true, trim: true },
    landmark: { type: String, default: '', trim: true },
    conditionNote: { type: String, default: '', trim: true },
    dateOccurred: { type: Date, required: true },
    imageUrl: { type: String, default: '' },
    color: { type: String, default: '' },
    brand: { type: String, default: '' },
    rewardOffered: { type: Number, default: 0 },
    isUrgent: { type: Boolean, default: false },
    custodyLocation: { type: String, default: 'With Reporter' },
    status: {
      type: String,
      enum: ['open', 'claim_pending', 'verified', 'returned', 'flagged'],
      default: 'open'
    },
    isVerifiedListing: { type: Boolean, default: false },
    reportedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    claimedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    }
  },
  { timestamps: true }
);

itemSchema.index({ title: 'text', description: 'text', location: 'text', brand: 'text' });

export default mongoose.model('Item', itemSchema);
