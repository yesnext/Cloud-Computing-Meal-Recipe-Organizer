import mongoose from "mongoose";

const guestInviteSchema = new mongoose.Schema(
  {
    eventID: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Event",
      required: true,
    },
    guestID: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    status: {
      type: String,
      enum: ["Pending", "Attending", "Not Attending"],
      default: "Pending",
    },
    dietSummary: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Recipe",
      },
    ],
    dietNotes: {
      type: String,
      trim: true,
      default: "",
    },
    plusOne: {
      type: Boolean,
      default: false,
    },
    invitedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null, // only set if this guest is a +1
    },
    plusOnePaid: {
      type: Boolean,
      default: false,
    },
    checkedIn: {
      type: Boolean,
      default: false,
    },
    plusOneCheckedIn: {
      type: Boolean,
      default: false,
    },
    sentAt: {


      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

// Prevent a user from being invited to the same event twice
guestInviteSchema.index({ eventID: 1, guestID: 1 }, { unique: true });

export default mongoose.model("GuestInvite", guestInviteSchema);
