import mongoose from 'mongoose';

const settlementSchema = new mongoose.Schema({
  accommodation: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Accommodation',
    required: [true, 'Accommodation is required'],
  },
  paidBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Payer is required'],
  },
  receivedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Receiver is required'],
    validate: {
      validator(value) {
        return !this.paidBy || value.toString() !== this.paidBy.toString();
      },
      message: 'Paid by and received by must be different users',
    },
  },
  amount: {
    type: Number,
    required: [true, 'Settlement amount is required'],
    min: [0.01, 'Settlement amount must be greater than zero'],
  },
  paymentDate: {
    type: Date,
    default: Date.now,
  },
  note: {
    type: String,
    trim: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

export default mongoose.model('Settlement', settlementSchema);