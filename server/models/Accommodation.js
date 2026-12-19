
import mongoose from "mongoose";

const memberSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Member user is required"],
    },
    role: {
      type: String,
      enum: {
        values: ["OWNER", "EDITOR", "VIEWER"],
        message: "Role must be OWNER, EDITOR, or VIEWER",
      },
      required: [true, "Member role is required"],
    },
    joinedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const accommodationSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, "Accommodation name is required"],
    trim: true,
  },
  address: {
    type: String,
    required: [true, "Address is required"],
    trim: true,
  },
  inviteCode: {
    type: String,
    required: [true, "Invite code is required"],
    unique: true,
    uppercase: true,
    trim: true,
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: [true, "Creator is required"],
  },
  members: {
    type: [memberSchema],
    default: [],
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

export default mongoose.model("Accommodation", accommodationSchema);
