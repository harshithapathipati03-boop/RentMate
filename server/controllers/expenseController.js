import mongoose from 'mongoose';
import Accommodation from '../models/Accommodation.js';
import Expense from '../models/Expense.js';

const EXPENSE_CATEGORIES = [
  'RENT',
  'ELECTRICITY',
  'WATER',
  'WIFI',
  'GROCERIES',
  'MAINTENANCE',
  'OTHER',
];

const SPLIT_TOTAL_TOLERANCE = 0.001;

const createError = (statusCode, message) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const respondWithError = (res, error, action) => {
  console.error(`Expense controller error while ${action}:`, error);

  if (error.statusCode) {
    return res.status(error.statusCode).json({ message: error.message });
  }

  if (error.name === 'ValidationError' || error.name === 'CastError') {
    return res.status(400).json({ message: error.message });
  }

  if (error.code === 11000) {
    return res.status(409).json({
      message: 'A conflicting expense already exists',
    });
  }

  return res.status(500).json({
    message: `Server error while ${action}`,
  });
};

const getIdString = (value) => {
  if (value && value._id) {
    return value._id.toString();
  }

  return value?.toString();
};

const getAccommodationForMember = async (accommodationId, userId) => {
  if (!mongoose.Types.ObjectId.isValid(accommodationId)) {
    throw createError(400, 'A valid accommodation ID is required');
  }

  const accommodation = await Accommodation.findById(accommodationId);

  if (!accommodation) {
    throw createError(404, 'Accommodation not found');
  }

  const member = accommodation.members.find(
    (entry) => getIdString(entry.user) === userId.toString()
  );

  if (!member) {
    throw createError(403, 'You are not a member of this accommodation');
  }

  return { accommodation, member };
};

const validateExpenseData = (body, existingExpense, accommodation) => {
  const getValue = (field) => {
    if (Object.prototype.hasOwnProperty.call(body, field)) {
      return body[field];
    }

    return existingExpense ? existingExpense[field] : undefined;
  };

  const description = getValue('description');

  if (typeof description !== 'string' || !description.trim()) {
    throw createError(400, 'A non-empty expense description is required');
  }

  const category = getValue('category');

  if (!EXPENSE_CATEGORIES.includes(category)) {
    throw createError(400, 'A valid expense category is required');
  }

  const amount = getValue('amount');

  if (
    typeof amount !== 'number' ||
    !Number.isFinite(amount) ||
    amount < 0.01
  ) {
    throw createError(
      400,
      'Expense amount must be a number greater than or equal to 0.01'
    );
  }

  const paidBy = getValue('paidBy');

  if (!paidBy || !mongoose.Types.ObjectId.isValid(getIdString(paidBy))) {
    throw createError(400, 'A valid payer is required');
  }

  const splits = getValue('splits');

  if (!Array.isArray(splits) || splits.length === 0) {
    throw createError(400, 'At least one expense split is required');
  }

  const accommodationMemberIds = new Set(
    accommodation.members.map((member) => getIdString(member.user))
  );

  const paidById = getIdString(paidBy);

  if (!accommodationMemberIds.has(paidById)) {
    throw createError(
      400,
      'The payer must be a member of this accommodation'
    );
  }

  let splitTotal = 0;

  const validatedSplits = splits.map((split, index) => {
    if (
      !split ||
      !split.user ||
      !mongoose.Types.ObjectId.isValid(getIdString(split.user))
    ) {
      throw createError(
        400,
        `A valid user is required for split ${index + 1}`
      );
    }

    if (
      typeof split.amount !== 'number' ||
      !Number.isFinite(split.amount) ||
      split.amount <= 0
    ) {
      throw createError(
        400,
        `Split ${index + 1} amount must be greater than zero`
      );
    }

    const splitUserId = getIdString(split.user);

    if (!accommodationMemberIds.has(splitUserId)) {
      throw createError(
        400,
        `Split ${index + 1} user must be a member of this accommodation`
      );
    }

    splitTotal += split.amount;

    return {
      user: splitUserId,
      amount: split.amount,
    };
  });

  if (Math.abs(splitTotal - amount) > SPLIT_TOTAL_TOLERANCE) {
    throw createError(
      400,
      'Split amounts must add up to the expense amount'
    );
  }

  const notes = getValue('notes');

  if (notes !== undefined && notes !== null && typeof notes !== 'string') {
    throw createError(400, 'Notes must be a string');
  }

  return {
    description: description.trim(),
    category,
    amount,
    paidBy: paidById,
    splits: validatedSplits,
    expenseDate: getValue('expenseDate'),
    notes: typeof notes === 'string' ? notes.trim() : notes,
  };
};

const populateExpenseUsers = async (expense) => {
  await expense.populate('paidBy', 'name email');
  await expense.populate('splits.user', 'name email');

  return expense;
};

const isOwner = (member) => member.role === 'OWNER';
const isViewer = (member) => member.role === 'VIEWER';

export const createExpense = async (req, res) => {
  try {
    const { accommodation, member } = await getAccommodationForMember(
      req.params.accommodationId,
      req.user.id
    );

    if (isViewer(member)) {
      throw createError(403, 'Viewers cannot create expenses');
    }

    const body = req.body || {};
    const expenseData = validateExpenseData(body, null, accommodation);

    if (expenseData.paidBy !== req.user.id.toString()) {
      throw createError(403, 'You can only create expenses paid by yourself');
    }

    const expense = new Expense({
      ...expenseData,
      accommodation: accommodation._id,
      createdBy: req.user.id,
    });

    await expense.save();
    await populateExpenseUsers(expense);

    return res.status(201).json(expense);
  } catch (error) {
    return respondWithError(res, error, 'creating expense');
  }
};

export const getAccommodationExpenses = async (req, res) => {
  try {
    const { accommodation } = await getAccommodationForMember(
      req.params.accommodationId,
      req.user.id
    );

    const expenses = await Expense.find({
      accommodation: accommodation._id,
    })
      .sort({ expenseDate: -1, createdAt: -1 })
      .populate('paidBy', 'name email')
      .populate('splits.user', 'name email');

    return res.status(200).json(expenses);
  } catch (error) {
    return respondWithError(
      res,
      error,
      'fetching accommodation expenses'
    );
  }
};

export const updateExpense = async (req, res) => {
  try {
    const { accommodation, member } = await getAccommodationForMember(
      req.params.accommodationId,
      req.user.id
    );

    if (isViewer(member)) {
      throw createError(403, 'Viewers cannot update expenses');
    }

    if (!mongoose.Types.ObjectId.isValid(req.params.expenseId)) {
      throw createError(400, 'A valid expense ID is required');
    }

    const expense = await Expense.findOne({
      _id: req.params.expenseId,
      accommodation: accommodation._id,
    });

    if (!expense) {
      throw createError(
        404,
        'Expense not found in this accommodation'
      );
    }

    const isCreator =
      getIdString(expense.createdBy) === req.user.id.toString();

    if (!isCreator && !isOwner(member)) {
      throw createError(
        403,
        'Only the expense creator or an accommodation owner can edit it'
      );
    }

    const body = req.body || {};
    const expenseData = validateExpenseData(
      body,
      expense,
      accommodation
    );

    Object.assign(expense, expenseData);

    await expense.save();
    await populateExpenseUsers(expense);

    return res.status(200).json(expense);
  } catch (error) {
    return respondWithError(res, error, 'updating expense');
  }
};

export const deleteExpense = async (req, res) => {
  try {
    const { accommodation, member } = await getAccommodationForMember(
      req.params.accommodationId,
      req.user.id
    );

    if (isViewer(member)) {
      throw createError(403, 'Viewers cannot delete expenses');
    }

    if (!mongoose.Types.ObjectId.isValid(req.params.expenseId)) {
      throw createError(400, 'A valid expense ID is required');
    }

    const expense = await Expense.findOne({
      _id: req.params.expenseId,
      accommodation: accommodation._id,
    });

    if (!expense) {
      throw createError(
        404,
        'Expense not found in this accommodation'
      );
    }

    const isCreator =
      getIdString(expense.createdBy) === req.user.id.toString();

    if (!isCreator && !isOwner(member)) {
      throw createError(
        403,
        'Only the expense creator or an accommodation owner can delete it'
      );
    }

    await expense.deleteOne();

    return res.status(200).json({
      message: 'Expense deleted successfully',
    });
  } catch (error) {
    return respondWithError(res, error, 'deleting expense');
  }
};