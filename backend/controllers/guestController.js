import GuestInvite from "../models/GuestInvite.js";

// @desc    Get all guest invites for the logged in user
// @route   GET /api/guests
// @access  Private
export const getGuestInvites = async (req, res) => {
  try {
    const guestInvites = await GuestInvite.find({
      $or: [
        { guestID: req.user._id },
        { invitedBy: req.user._id }
      ]
    })
      .populate("eventID", "title dateTime status")
      .populate("guestID", "name email")
      .populate("invitedBy", "name email")
      .populate("dietSummary", "title")
      .sort({ createdAt: -1 });

    res.status(200).json(guestInvites);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Get single guest invite
// @route   GET /api/guests/:id
// @access  Private
export const getSingleGuestInvite = async (req, res) => {
  try {
    const guestInvite = await GuestInvite.findOne({
      _id: req.params.id,
      $or: [
        { guestID: req.user._id },
        { invitedBy: req.user._id }
      ]
    })
      .populate("eventID", "title description dateTime status")
      .populate("guestID", "name email")
      .populate("invitedBy", "name email")
      .populate("dietSummary", "title description");

    if (!guestInvite) {
      return res.status(404).json({ message: "Guest invite not found" });
    }

    res.status(200).json(guestInvite);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Create new guest invite
// @route   POST /api/guests
// @access  Private
export const createGuestInvite = async (req, res) => {
  try {
    const { eventID, guestID, dietSummary, dietNotes, plusOne } = req.body;

    const guestInvite = await GuestInvite.create({
      eventID,
      guestID,
      dietSummary: dietSummary || [],
      dietNotes: dietNotes || "",
      plusOne: plusOne || false,
      invitedBy: req.user._id,
    });

    const populatedInvite = await GuestInvite.findById(guestInvite._id)
      .populate("eventID", "title dateTime status")
      .populate("guestID", "name email")
      .populate("invitedBy", "name email")
      .populate("dietSummary", "title");

    res.status(201).json(populatedInvite);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: "Guest is already invited to this event" });
    }
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Update guest invite
// @route   PUT /api/guests/:id
// @access  Private
export const editGuestInvite = async (req, res) => {
  try {
    const guestInvite = await GuestInvite.findOneAndUpdate(
      {
        _id: req.params.id,
        $or: [
          { guestID: req.user._id },
          { invitedBy: req.user._id }
        ]
      },
      req.body,
      { new: true, runValidators: true }
    )
      .populate("eventID", "title dateTime status")
      .populate("guestID", "name email")
      .populate("invitedBy", "name email")
      .populate("dietSummary", "title");

    if (!guestInvite) {
      return res.status(404).json({ message: "Guest invite not found" });
    }

    res.status(200).json(guestInvite);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Delete guest invite
// @route   DELETE /api/guests/:id
// @access  Private
export const deleteGuestInvite = async (req, res) => {
  try {
    const guestInvite = await GuestInvite.findOneAndDelete({
      _id: req.params.id,
      $or: [
        { guestID: req.user._id },
        { invitedBy: req.user._id }
      ]
    });

    if (!guestInvite) {
      return res.status(404).json({ message: "Guest invite not found" });
    }

    res.status(200).json({ message: "Guest invite deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};