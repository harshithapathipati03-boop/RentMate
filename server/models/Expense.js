import mongoose from 'mongoose';

const splitSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Split user is required'],
    },
    amount: {
      type: Number,
      required: [true, 'Split amount is required'],
      min: [0, 'Split amount cannot be negative'],
    },
  },
  { _id: false }
);

const expenseSchema = new mongoose.Schema({
  accommodation: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Accommodation',
    required: [true, 'Accommodation is required'],
  },
  description: {
    type: String,
    required: [true, 'Expense description is required'],
    trim: true,
  },
  category: {
    type: String,
    required: [true, 'Expense category is required'],
    enum: {
      values: [
        'RENT',
        'ELECTRICITY',
        'WATER',
        'WIFI',
        'GROCERIES',
        'MAINTENANCE',
        'OTHER',
      ],
      message: 'Invalid expense category',
    },
  },
  amount: {
    type: Number,
    required: [true, 'Expense amount is required'],
    min: [0.01, 'Expense amount must be at least 0.01'],
  },
  paidBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Payer is required'],
  },
  createdBy: {
  type: mongoose.Schema.Types.ObjectId,
  ref: 'User',
  required: [true, 'Expense creator is required'],
},
  splits: {
    type: [splitSchema],
    default: [],
  },
  expenseDate: {
    type: Date,
    default: Date.now,
  },
  notes: {
    type: String,
    trim: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

export default mongoose.model('Expense', expenseSchema);