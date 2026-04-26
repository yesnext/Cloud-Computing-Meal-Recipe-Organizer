import express from "express";
import * as guestController from "../controllers/guestController.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

router.get("/", protect, guestController.getGuestInvites);
router.get("/:id", protect, guestController.getSingleGuestInvite);
router.post("/", protect, guestController.createGuestInvite);
router.put("/:id", protect, guestController.editGuestInvite);
router.delete("/:id", protect, guestController.deleteGuestInvite);

export default router;