import Recipe from "../models/Recipe.js";

export const getRecipes = async (req, res) => {
  try {
    const userID = req.user.id;
    const publicRecipes = await Recipe.find({ isPublic: true });
    const privateRecipes = await Recipe.find({
      createdBy: userID,
      isPublic: false,
    });
    const allRecipes = [...publicRecipes, ...privateRecipes].sort(
      (a, b) => b.createdAt - a.createdAt,
    );
    res.json(allRecipes);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const getPublicRecipes = async (req, res) => {
  try {
    const recipes = await Recipe.find({ isPublic: true }).sort({
      createdAt: -1,
    });
    res.json(recipes);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const getSingleRecipe = async (req, res) => {
  try {
    const userID = req.user.id;
    const recipeID = req.params.id;
    const recipe = await Recipe.findOne({ _id: recipeID });
    if (!recipe || (!recipe.isPublic && !recipe.createdBy.equals(userID))) {
      return res.status(404).json({ message: "Recipe not found" });
    }

    res.json(recipe);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const createRecipe = async (req, res) => {
  try {
    const userID = req.user.id;
    const {
      title,
      description,
      ingredients,
      prepTime,
      cookTime,
      servings,
      cuisine,
      instructions,
      isPublic,
    } = req.body;

    const recipe = await Recipe.create({
      title,
      description,
      ingredients,
      prepTime,
      cookTime,
      servings,
      cuisine,
      instructions,
      createdBy: userID,
      isPublic,
    });
    res.status(201).json({ success: true, data: recipe });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const editRecipe = async (req, res) => {
  try {
    const userID = req.user.id;
    const recipeID = req.params.id;
    const originalRecipe = await Recipe.findOne({ _id: recipeID });
    if (!originalRecipe || !originalRecipe.createdBy.equals(userID)) {
      return res.status(404).json({ message: "Recipe not found" });
    }


    const updatedRecipe = await Recipe.findByIdAndUpdate(recipeID, req.body, {
      returnDocument: "after",
      runValidators: true,
    });
    res.json({ success: true, data: updatedRecipe });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const deleteRecipe = async (req, res) => {
  try {
    const userID = req.user.id;
    const recipeID = req.params.id;
    const recipe = await Recipe.findOne({ _id: recipeID });
    if (!recipe || !recipe.createdBy.equals(userID)) {
      return res.status(404).json({ message: "Recipe not found" });
    }


    await Recipe.findByIdAndDelete(recipeID);
    res.json({ success: true, message: "Recipe Deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
