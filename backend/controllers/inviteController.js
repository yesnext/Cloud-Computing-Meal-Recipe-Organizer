import GuestInvite from "../models/GuestInvite.js";
import Event from "../models/Event.js";

// Send an invite (organizer only)
export const sendInvite = async (req, res) => {
  try {
    const organizerID = req.user.id;
    const { eventID } = req.params;
    const { guestID, dietNotes, plusOne, invitedBy } = req.body;

    // Make sure the event exists and belongs to this organizer
    const event = await Event.findById(eventID);
    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }
    if (event.organizerID.toString() !== organizerID) {
      return res.status(403).json({ message: "Only the organizer can send invites" });
    }

    const invite = new GuestInvite({
      eventID,
      guestID,
      dietNotes,
      plusOne: plusOne ?? false,
      invitedBy: plusOne ? invitedBy : null,
      sentAt: new Date(),
    });

    const savedInvite = await invite.save();
    res.status(201).json(savedInvite);
  } catch (err) {
    // Duplicate invite (unique index violation)
    if (err.code === 11000) {
      return res.status(409).json({ message: "This guest has already been invited to this event" });
    }
    res.status(500).json({ error: err.message });
  }
};

// Get all invites for an event (organizer only)
export const getInvitesByEvent = async (req, res) => {
  try {
    const organizerID = req.user.id;
    const { eventID } = req.params;

    const event = await Event.findById(eventID);
    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }
    if (event.organizerID.toString() !== organizerID) {
      return res.status(403).json({ message: "Only the organizer can view all invites" });
    }

    const invites = await GuestInvite.find({ eventID })
      .populate("guestID", "name email")
      .populate("dietSummary", "title")
      .populate("invitedBy", "name email");

    res.status(200).json(invites);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Get the logged-in user's own invite for an event
export const getMyInvite = async (req, res) => {
  try {
    const guestID = req.user.id;
    const { eventID } = req.params;

    const invite = await GuestInvite.findOne({ eventID, guestID })
      .populate("eventID", "title dateTime")
      .populate("dietSummary", "title");

    if (!invite) {
      return res.status(404).json({ message: "Invite not found" });
    }

    res.status(200).json(invite);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Get all invites for the logged-in user (across all events)
export const getMyInvites = async (req, res) => {
  try {
    const guestID = req.user.id;

    const invites = await GuestInvite.find({ guestID })
      .populate("eventID", "title dateTime status")
      .populate("dietSummary", "title");

    res.status(200).json(invites);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Respond to an invite (guest only — Attending / Not Attending)
export const respondToInvite = async (req, res) => {
  try {
    const guestID = req.user.id;
    const { id } = req.params;
    const { status } = req.body;

    const allowedStatuses = ["Attending", "Not Attending"];
    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({ message: `Status must be one of: ${allowedStatuses.join(", ")}` });
    }

    const invite = await GuestInvite.findById(id);
    if (!invite) {
      return res.status(404).json({ message: "Invite not found" });
    }
    if (invite.guestID.toString() !== guestID) {
      return res.status(403).json({ message: "You can only respond to your own invites" });
    }

    invite.status = status;
    const updatedInvite = await invite.save();
    res.status(200).json(updatedInvite);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Update invite details (organizer only — diet notes, diet summary, plus one)
export const updateInvite = async (req, res) => {
  try {
    const organizerID = req.user.id;
    const { id } = req.params;

    const invite = await GuestInvite.findById(id).populate("eventID");
    if (!invite) {
      return res.status(404).json({ message: "Invite not found" });
    }
    if (invite.eventID.organizerID.toString() !== organizerID) {
      return res.status(403).json({ message: "Only the organizer can update invite details" });
    }

    const { dietNotes, dietSummary, plusOne, invitedBy } = req.body;
    if (dietNotes !== undefined) invite.dietNotes = dietNotes;
    if (dietSummary !== undefined) invite.dietSummary = dietSummary;
    if (plusOne !== undefined) invite.plusOne = plusOne;
    if (invitedBy !== undefined) invite.invitedBy = invitedBy;

    const updatedInvite = await invite.save();
    res.status(200).json(updatedInvite);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Cancel / delete an invite (organizer only)
export const deleteInvite = async (req, res) => {
  try {
    const organizerID = req.user.id;
    const { id } = req.params;

    const invite = await GuestInvite.findById(id).populate("eventID");
    if (!invite) {
      return res.status(404).json({ message: "Invite not found" });
    }
    if (invite.eventID.organizerID.toString() !== organizerID) {
      return res.status(403).json({ message: "Only the organizer can cancel invites" });
    }

    await GuestInvite.findByIdAndDelete(id);
    res.status(200).json({ message: "Invite cancelled successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
