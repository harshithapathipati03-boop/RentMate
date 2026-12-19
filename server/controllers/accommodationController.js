import { randomBytes } from 'node:crypto';
import Accommodation from '../models/Accommodation.js';

const generateInviteCode = () => {
  return randomBytes(6).toString('hex').toUpperCase();
};

export const createAccommodation = async (req, res) => {
  try {
    const { name, address } = req.body;

    if (!name || !address) {
      return res.status(400).json({
        message: 'Name and address are required',
      });
    }

    let inviteCode;
    let existingAccommodation;
    let attempts = 0;

    do {
      inviteCode = generateInviteCode();
      existingAccommodation = await Accommodation.findOne({ inviteCode });
      attempts += 1;
    } while (existingAccommodation && attempts < 10);

    if (existingAccommodation) {
      return res.status(500).json({
        message: 'Unable to generate a unique invite code',
      });
    }

    const accommodation = await Accommodation.create({
      name: name.trim(),
      address: address.trim(),
      inviteCode,
      createdBy: req.user.id,
      members: [
        {
          user: req.user.id,
          role: 'OWNER',
        },
      ],
    });

    return res.status(201).json(accommodation);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: 'Invite code already exists',
      });
    }

    return res.status(500).json({
      message: error.message || 'Server error while creating accommodation',
    });
  }
};

export const joinAccommodation = async (req, res) => {
  try {
    const { inviteCode } = req.body;

    if (!inviteCode) {
      return res.status(400).json({
        message: 'Invite code is required',
      });
    }

    const normalizedInviteCode = inviteCode.trim().toUpperCase();

    const accommodation = await Accommodation.findOne({
      inviteCode: normalizedInviteCode,
    });

    if (!accommodation) {
      return res.status(404).json({
        message: 'Accommodation not found',
      });
    }

    const isAlreadyMember = accommodation.members.some(
      (member) => member.user.toString() === req.user.id.toString()
    );

    if (isAlreadyMember) {
      return res.status(409).json({
        message: 'User is already a member of this accommodation',
      });
    }

    accommodation.members.push({
      user: req.user.id,
      role: 'EDITOR',
    });

    await accommodation.save();

    return res.status(200).json(accommodation);
  } catch (error) {
    return res.status(500).json({
      message: error.message || 'Server error while joining accommodation',
    });
  }
};

export const getMyAccommodations = async (req, res) => {
  try {
    const accommodations = await Accommodation.find({
      'members.user': req.user.id,
    })
      .populate('createdBy', 'name email')
      .populate('members.user', 'name email');

    return res.status(200).json(accommodations);
  } catch (error) {
    return res.status(500).json({
      message: error.message || 'Server error while fetching accommodations',
    });
  }
};