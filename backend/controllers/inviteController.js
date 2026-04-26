import GuestInvite from "../models/GuestInvite.js";
import Event from "../models/Event.js";
import User from "../models/User.js";

import { stripe } from "../server.js";

export const createInvite = async (req, res) => {
  try {
    const { eventID, guestEmail } = req.body;
    const organizerID = req.user.id;

    // Check if event exists and belongs to organizer
    const event = await Event.findById(eventID);
    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }
    if (event.organizerID.toString() !== organizerID) {
      return res.status(403).json({ message: "Only organizers can send invites" });
    }

    // Find guest by email
    const guest = await User.findOne({ email: guestEmail });
    if (!guest) {
      return res.status(404).json({ message: "Guest user not found" });
    }

    // Create invite
    const invite = await GuestInvite.create({
      eventID,
      guestID: guest._id,
    });

    res.status(201).json({ success: true, data: invite });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ message: "User already invited to this event" });
    }
    res.status(500).json({ message: err.message });
  }
};

export const getEventInvites = async (req, res) => {
  try {
    const { eventID } = req.params;
    const invites = await GuestInvite.find({ eventID })
      .populate("guestID", "name email")
      .populate("dietSummary")
      .populate("invitedBy", "name");
    res.json(invites);

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const getUserInvites = async (req, res) => {
  try {
    const userID = req.user.id;
    const invites = await GuestInvite.find({ guestID: userID })
      .populate("eventID")
      .populate("dietSummary");
    res.json(invites);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const updateInviteStatus = async (req, res) => {
  try {
    const { inviteID } = req.params;
    const { status, dietSummary, dietNotes, plusOne } = req.body;
    const userID = req.user.id;

    const invite = await GuestInvite.findById(inviteID);
    if (!invite) {
      return res.status(404).json({ message: "Invite not found" });
    }

    if (invite.guestID.toString() !== userID) {
      return res.status(403).json({ message: "Not authorized to update this invite" });
    }

    if (status) invite.status = status;
    if (dietSummary) invite.dietSummary = dietSummary;
    if (dietNotes !== undefined) invite.dietNotes = dietNotes;
    // Don't allow setting plusOne directly here, it requires checkout

    await invite.save();
    res.json({ success: true, data: invite });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const createCheckoutSession = async (req, res) => {
  try {
    const { inviteID } = req.params;
    const { plusOneEmail } = req.body;
    const userID = req.user.id;

    const invite = await GuestInvite.findById(inviteID).populate("eventID");
    if (!invite) {
      return res.status(404).json({ message: "Invite not found" });
    }

    if (invite.guestID.toString() !== userID) {
      return res.status(403).json({ message: "Not authorized for this invite" });
    }

    if (!plusOneEmail) {
      return res.status(400).json({ message: "Please provide an email for your +1 guest" });
    }

    const plusOneUser = await User.findOne({ email: plusOneEmail });
    if (!plusOneUser) {
      return res.status(404).json({ message: "User with this email not found" });
    }

    if (plusOneUser._id.toString() === userID) {
      return res.status(400).json({ message: "You cannot invite yourself as a +1" });
    }

    // Check if the +1 user is already invited
    const existingInvite = await GuestInvite.findOne({ eventID: invite.eventID._id, guestID: plusOneUser._id });
    if (existingInvite) {
      return res.status(400).json({ message: "This user is already invited to this event" });
    }

    if (!stripe) {
      return res.status(500).json({ message: "Stripe is not configured" });
    }

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items: [
        {
          price_data: {
            currency: "aed",
            product_data: {
              name: `+1 Guest Ticket: ${invite.eventID.title}`,
            },
            unit_amount: 500, // 5 AED in fils
          },
          quantity: 1,
        },
      ],
      mode: "payment",
      success_url: `http://localhost:5173/checkout/success?session_id={CHECKOUT_SESSION_ID}&invite_id=${inviteID}`,
      cancel_url: `http://localhost:5173/guests`,
      metadata: {
        inviteID: inviteID.toString(),
        plusOneUserId: plusOneUser._id.toString()
      },
    });

    res.json({ url: session.url });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const handlePaymentSuccess = async (req, res) => {
  try {
    const { session_id, invite_id } = req.query;
    
    if (!stripe) {
      return res.status(500).json({ message: "Stripe is not configured" });
    }

    const session = await stripe.checkout.sessions.retrieve(session_id);

    if (session.payment_status === "paid") {
      const invite = await GuestInvite.findById(invite_id);
      if (invite) {
        invite.plusOne = true;
        invite.plusOnePaid = true;
        invite.status = "Attending";
        await invite.save();

        const plusOneUserId = session.metadata.plusOneUserId;
        if (plusOneUserId) {
          // Verify they aren't already invited before creating
          const existing = await GuestInvite.findOne({ eventID: invite.eventID, guestID: plusOneUserId });
          if (!existing) {
            await GuestInvite.create({
              eventID: invite.eventID,
              guestID: plusOneUserId,
              status: "Attending",
              invitedBy: invite.guestID,
              plusOnePaid: true
            });
          }
        }

        return res.json({ success: true, message: "Payment verified and +1 invite generated" });
      }
    }
    
    res.status(400).json({ success: false, message: "Payment not successful or invite not found" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const deleteInvite = async (req, res) => {
  try {
    const { inviteID } = req.params;
    const userID = req.user.id;

    const invite = await GuestInvite.findById(inviteID).populate("eventID");
    if (!invite) {
      return res.status(404).json({ message: "Invite not found" });
    }

    // Only organizer or guest can delete/cancel invite
    if (
      invite.eventID.organizerID.toString() !== userID &&
      invite.guestID.toString() !== userID
    ) {
      return res.status(403).json({ message: "Not authorized to delete this invite" });
    }

    await GuestInvite.findByIdAndDelete(inviteID);
    res.json({ success: true, message: "Invite deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const getOrganizerGuests = async (req, res) => {
  try {
    const organizerID = req.user.id;
    // Get all events owned by this organizer
    const events = await Event.find({ organizerID });
    const eventIDs = events.map((event) => event._id);

    // Get all invites for those events
    const invites = await GuestInvite.find({ eventID: { $in: eventIDs } })
      .populate("guestID", "name email")
      .populate("eventID", "title dateTime");

    res.json(invites);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const toggleCheckIn = async (req, res) => {
  try {
    const { inviteID } = req.params;
    const { type } = req.query; // 'main' or 'plusOne'
    const userID = req.user.id;

    const invite = await GuestInvite.findById(inviteID).populate("eventID");
    if (!invite) {
      return res.status(404).json({ message: "Invite not found" });
    }

    if (invite.eventID.organizerID.toString() !== userID) {
      return res.status(403).json({ message: "Only organizers can check-in guests" });
    }

    if (type === 'plusOne') {
      if (!invite.plusOne) {
        return res.status(400).json({ message: "No +1 guest associated with this invite" });
      }
      invite.plusOneCheckedIn = !invite.plusOneCheckedIn;
    } else {
      invite.checkedIn = !invite.checkedIn;
    }

    await invite.save();
    res.json({ success: true, data: invite });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};



