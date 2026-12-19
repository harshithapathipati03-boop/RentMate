import mongoose from 'mongoose';
import Accommodation from '../models/Accommodation.js';
import Expense from '../models/Expense.js';
import Settlement from '../models/Settlement.js';

const roundCurrency = (amount) =>
  Math.round((amount + Number.EPSILON) * 100) / 100;

const getIdString = (value) => {
  if (!value) return '';
  return (value._id ?? value).toString();
};

export const getDashboard = async (req, res) => {
  try {
    const { accommodationId } = req.params;
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ message: 'Authentication is required' });
    }

    if (!mongoose.Types.ObjectId.isValid(accommodationId)) {
      return res.status(400).json({ message: 'A valid accommodation ID is required' });
    }

    const accommodation = await Accommodation.findById(accommodationId)
      .populate('members.user', 'name email');

    if (!accommodation) {
      return res.status(404).json({ message: 'Accommodation not found' });
    }

    const isMember = accommodation.members.some(
      (member) => getIdString(member.user) === userId.toString()
    );

    if (!isMember) {
      return res.status(403).json({
        message: 'You are not a member of this accommodation',
      });
    }

    const [expenses, settlements] = await Promise.all([
      Expense.find({ accommodation: accommodation._id })
        .select('paidBy amount splits')
        .lean(),
      Settlement.find({ accommodation: accommodation._id })
        .select('paidBy receivedBy amount')
        .lean(),
    ]);

    const memberBalances = new Map();

    const ensureMemberBalance = (userReference) => {
      const id = getIdString(userReference);

      if (!id) {
        throw new Error('A transaction contains a missing user reference');
      }

      if (!memberBalances.has(id)) {
        memberBalances.set(id, {
          id,
          name: null,
          email: null,
          paidAmount: 0,
          fairShare: 0,
          netBalance: 0,
        });
      }

      return memberBalances.get(id);
    };

    for (const member of accommodation.members) {
      if (!member.user) continue;

      const balance = ensureMemberBalance(member.user);
      balance.name = member.user.name ?? null;
      balance.email = member.user.email ?? null;
    }

    let totalExpenses = 0;

    for (const expense of expenses) {
      const amount = Number(expense.amount);

      if (!Number.isFinite(amount)) {
        throw new Error('An expense contains an invalid amount');
      }

      totalExpenses += amount;

      const payer = ensureMemberBalance(expense.paidBy);
      payer.paidAmount += amount;
      payer.netBalance += amount;

      for (const split of expense.splits ?? []) {
        const share = Number(split.amount);

        if (!Number.isFinite(share)) {
          throw new Error('An expense split contains an invalid amount');
        }

        const memberBalance = ensureMemberBalance(split.user);
        memberBalance.fairShare += share;
        memberBalance.netBalance -= share;
      }
    }

    for (const settlement of settlements) {
  const amount = Number(settlement.amount);

  if (!Number.isFinite(amount)) {
    throw new Error('A settlement contains an invalid amount');
  }

  // The payer's outstanding debt decreases.
  ensureMemberBalance(settlement.paidBy).netBalance += amount;

  // The receiver's amount to be received decreases.
  ensureMemberBalance(settlement.receivedBy).netBalance -= amount;
}

    const members = Array.from(memberBalances.values()).map((member) => ({
      ...member,
      paidAmount: roundCurrency(member.paidAmount),
      fairShare: roundCurrency(member.fairShare),
      netBalance: roundCurrency(member.netBalance),
    }));

    return res.status(200).json({
      accommodation,
      totalExpenses: roundCurrency(totalExpenses),
      members,
    });
  } catch (error) {
    console.error('Error fetching dashboard:', error);
    return res.status(500).json({ message: 'Server error while fetching dashboard' });
  }
};