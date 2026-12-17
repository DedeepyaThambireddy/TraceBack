import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema(
  {
    sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    senderName: { type: String, required: true },
    text: { type: String, required: true }
  },
  { timestamps: true }
);

const verificationQASchema = new mongoose.Schema(
  {
    question: { type: String, required: true },
    askedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    askedByName: { type: String, required: true },
    askedByRole: { type: String, default: 'user' },
    answer: { type: String, default: '' },
    answeredAt: { type: Date, default: null },
    reviewStatus: {
      type: String,
      enum: ['pending', 'verified', 'mismatch'],
      default: 'pending'
    }
  },
  { timestamps: true }
);

const claimSchema = new mongoose.Schema(
  {
    item: { type: mongoose.Schema.Types.ObjectId, ref: 'Item', required: true },
    claimant: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    ownerOrFinder: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    initialClaimNote: { type: String, required: true },
    proofDetails: { type: String, default: '' },
    verificationQuestions: [verificationQASchema],
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected', 'completed'],
      default: 'pending'
    },
    handoffSpot: { type: String, default: '' },
    messages: [messageSchema]
  },
  { timestamps: true }
);

export default mongoose.model('Claim', claimSchema);
