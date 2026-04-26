import express from "express";
import * as eventController from "../controllers/eventController.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

router.get("/", protect, eventController.getEvents);
router.get("/:id", protect, eventController.getSingleEvent);
router.post("/", protect, eventController.createEvent);
router.put("/:id", protect, eventController.editEvent);
router.delete("/:id", protect, eventController.deleteEvent);

export default router;