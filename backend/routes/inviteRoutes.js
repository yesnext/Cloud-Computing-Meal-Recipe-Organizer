import express from "express";
import * as inviteController from "../controllers/inviteController.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

router.use(protect); // All invite routes require authentication

router.post("/", inviteController.createInvite);
router.get("/user", inviteController.getUserInvites);
router.get("/event/:eventID", inviteController.getEventInvites);
router.put("/:inviteID", inviteController.updateInviteStatus);
router.delete("/:inviteID", inviteController.deleteInvite);
router.post("/:inviteID/checkout", inviteController.createCheckoutSession);
router.get("/checkout/success", inviteController.handlePaymentSuccess);
router.patch("/:inviteID/checkin", inviteController.toggleCheckIn);

export default router;

