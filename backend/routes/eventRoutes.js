import express from "express";
import {
  createEvent,
  getAllEvents,
  getEvent,
  updateEvent,
  deleteEvent,
} from "../controllers/eventController.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

// Public routes (or you can protect them if you want only authenticated users to see events)
router.get("/", getAllEvents);
router.get("/:id", getEvent);

// Protected routes (require user to be logged in)
router.post("/", protect, createEvent);
router.put("/:id", protect, updateEvent);
router.delete("/:id", protect, deleteEvent);

export default router;
