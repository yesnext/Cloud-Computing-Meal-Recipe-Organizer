import express from "express";
import * as userController from "../controllers/userController.js";

const router = express.Router();

router.get("/", userController.getUser);
router.post("/", userController.createUser);
router.put("/:id", userController.editUser);
router.delete("/:id", userController.deleteUser);

export default router;
