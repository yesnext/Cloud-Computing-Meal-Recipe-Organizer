import express from "express";
import * as recipeController from "../controllers/recipeController.js";

const router = express.Router();

router.get("/", recipeController.getRecipes);
router.get("/:id", recipeController.getSingleRecipe);
router.post("/", recipeController.createRecipe);
router.put("/:id", recipeController.editRecipe);
router.delete("/:id", recipeController.deleteRecipe);

export default router;
