import express from "express";
import {
  sendInvite,
  getInvitesByEvent,
  getMyInvite,
  getMyInvites,
  respondToInvite,
  updateInvite,
  deleteInvite,
} from "../controllers/inviteController.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

// --- Guest routes ---
// GET /api/invites/me              → all invites for the logged-in user
// GET /api/invites/:id/respond     → respond to a specific invite
router.get("/me", protect, getMyInvites);
router.patch("/:id/respond", protect, respondToInvite);

// --- Event-scoped routes ---
// POST   /api/invites/event/:eventID       → send invite (organizer)
// GET    /api/invites/event/:eventID       → list all invites for event (organizer)
// GET    /api/invites/event/:eventID/me    → get your own invite for an event (guest)
router.post("/event/:eventID", protect, sendInvite);
router.get("/event/:eventID", protect, getInvitesByEvent);
router.get("/event/:eventID/me", protect, getMyInvite);

// --- Invite-level routes ---
// PATCH  /api/invites/:id   → update diet notes / summary (organizer)
// DELETE /api/invites/:id   → cancel invite (organizer)
router.patch("/:id", protect, updateInvite);
router.delete("/:id", protect, deleteInvite);

export default router;
