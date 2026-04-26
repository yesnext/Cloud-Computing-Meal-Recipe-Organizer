import express from "express";
import * as recipeController from "../controllers/recipeController.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

router.get("/", protect, recipeController.getRecipes);
router.get("/public", recipeController.getPublicRecipes);
router.get("/:id", protect, recipeController.getSingleRecipe);
router.post("/", protect, recipeController.createRecipe);
router.put("/:id", protect, recipeController.editRecipe);
router.delete("/:id", protect, recipeController.deleteRecipe);

export default router;
