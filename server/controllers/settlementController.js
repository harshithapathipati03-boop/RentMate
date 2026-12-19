import mongoose from 'mongoose';
import Settlement from '../models/Settlement.js';
import Accommodation from '../models/Accommodation.js';

const createHttpError = (statusCode, message) =>
  Object.assign(new Error(message), { statusCode });

const getIdString = (value) => {
  if (!value) return '';
  return (value._id ?? value).toString();
};

const getAccommodationForMember = async (accommodationId, userId) => {
  if (!mongoose.Types.ObjectId.isValid(accommodationId)) {
    throw createHttpError(400, 'A valid accommodation ID is required');
  }

  const accommodation = await Accommodation.findById(accommodationId);

  if (!accommodation) {
    throw createHttpError(404, 'Accommodation not found');
  }

  const member = accommodation.members.find(
    (entry) => getIdString(entry.user) === userId.toString()
  );

  if (!member) {
    throw createHttpError(403, 'You are not a member of this accommodation');
  }

  return { accommodation, member };
};

const handleError = (res, error, action) => {
  console.error(`Error while ${action}:`, error);

  if (error.statusCode) {
    return res.status(error.statusCode).json({ message: error.message });
  }

  if (error.name === 'ValidationError' || error.name === 'CastError') {
    return res.status(400).json({ message: error.message });
  }

  return res.status(500).json({ message: `Server error while ${action}` });
};

export const createSettlement = async (req, res) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      throw createHttpError(401, 'Authentication is required');
    }

    const { accommodation, member } = await getAccommodationForMember(
      req.params.accommodationId,
      userId
    );

    // VIEWER members are not allowed to create settlements.
    if (member.role === 'VIEWER') {
      throw createHttpError(403, 'Viewers cannot create settlements');
    }

    const { paidBy, receivedBy, amount, paymentDate, note } = req.body ?? {};

    if (!paidBy || !receivedBy || amount === undefined) {
      throw createHttpError(400, 'Payer, receiver, and amount are required');
    }

    if (
      !mongoose.Types.ObjectId.isValid(getIdString(paidBy)) ||
      !mongoose.Types.ObjectId.isValid(getIdString(receivedBy))
    ) {
      throw createHttpError(400, 'Payer and receiver must be valid user IDs');
    }

    const paidById = getIdString(paidBy);
    const receivedById = getIdString(receivedBy);

    if (paidById !== userId.toString()) {
      throw createHttpError(
        403,
        'You can only create settlements paid by yourself'
      );
    }

    if (paidById === receivedById) {
      throw createHttpError(400, 'Payer and receiver must be different users');
    }

    const accommodationMemberIds = new Set(
      accommodation.members.map((entry) => getIdString(entry.user))
    );

    if (!accommodationMemberIds.has(paidById)) {
      throw createHttpError(
        400,
        'The payer must be a member of this accommodation'
      );
    }

    if (!accommodationMemberIds.has(receivedById)) {
      throw createHttpError(
        400,
        'The receiver must be a member of this accommodation'
      );
    }

    if (
      typeof amount !== 'number' ||
      !Number.isFinite(amount) ||
      amount < 0.01
    ) {
      throw createHttpError(
        400,
        'Amount must be a number greater than or equal to 0.01'
      );
    }

    if (note !== undefined && note !== null && typeof note !== 'string') {
      throw createHttpError(400, 'Note must be a string');
    }

    if (
      paymentDate !== undefined &&
      Number.isNaN(Date.parse(paymentDate))
    ) {
      throw createHttpError(400, 'Payment date must be a valid date');
    }

    const settlement = await Settlement.create({
      accommodation: accommodation._id,
      paidBy: paidById,
      receivedBy: receivedById,
      amount,
      ...(paymentDate !== undefined && { paymentDate }),
      ...(note !== undefined && { note: note?.trim() }),
    });

    await settlement.populate([
      { path: 'paidBy', select: 'name email' },
      { path: 'receivedBy', select: 'name email' },
    ]);

    return res.status(201).json(settlement);
  } catch (error) {
    return handleError(res, error, 'creating settlement');
  }
};

export const getAccommodationSettlements = async (req, res) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      throw createHttpError(401, 'Authentication is required');
    }

    const { accommodation } = await getAccommodationForMember(
      req.params.accommodationId,
      userId
    );

    const settlements = await Settlement.find({
      accommodation: accommodation._id,
    })
      .sort({ paymentDate: -1, createdAt: -1 })
      .populate('paidBy', 'name email')
      .populate('receivedBy', 'name email');

    return res.status(200).json(settlements);
  } catch (error) {
    return handleError(res, error, 'retrieving settlements');
  }
};

export const deleteSettlement = async (req, res) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      throw createHttpError(401, 'Authentication is required');
    }

    const { accommodation, member } = await getAccommodationForMember(
      req.params.accommodationId,
      userId
    );

    if (!mongoose.Types.ObjectId.isValid(req.params.settlementId)) {
      throw createHttpError(400, 'A valid settlement ID is required');
    }

    const settlement = await Settlement.findOne({
      _id: req.params.settlementId,
      accommodation: accommodation._id,
    });

    if (!settlement) {
      throw createHttpError(
        404,
        'Settlement not found in this accommodation'
      );
    }

    // Only OWNER members can delete settlements.
    if (member.role !== 'OWNER') {
      throw createHttpError(
        403,
        'Only an accommodation OWNER can delete this settlement'
      );
    }

    await settlement.deleteOne();

    return res.status(200).json({
      message: 'Settlement deleted successfully',
    });
  } catch (error) {
    return handleError(res, error, 'deleting settlement');
  }
};