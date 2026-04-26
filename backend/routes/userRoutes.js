import express from "express";
import * as userController from "../controllers/userController.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

router.get("/", protect, userController.getUser);
router.get("/id/:userID", userController.getUserByID);
router.get("/email/:email", userController.getUserByEmail);
router.post("/", userController.createUser);
router.put("/", protect, userController.editUser);
router.delete("/", protect, userController.deleteUser);

export default router;
