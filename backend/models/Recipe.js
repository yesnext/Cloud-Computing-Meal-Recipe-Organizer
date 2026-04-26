import mongoose from "mongoose";

const ingredientSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    quantity: {
      type: Number,
      required: true,
    },
    unit: {
      type: String,
      enum: [
        "Teaspoon",
        "Tablespoon",
        "Cup",
        "Gram",
        "Kilogram",
        "Milliliter",
        "Liter",
        "Piece",
      ],
      required: true,
    },
  },
  { _id: false },
);

const recipeSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    ingredients: {
      type: [ingredientSchema],
      default: [],
    },
    prepTime: {
      type: Number, // in minutes
      required: true,
    },
    cookTime: {
      type: Number, // in minutes
      required: true,
    },
    servings: {
      type: Number,
      required: true,
    },
    cuisine: {
      type: String,
      enum: [
        "Italian",
        "Seafood",
        "Middle Eastern",
        "Asian",
        "American",
        "Mexican",
        "Indian",
        "Mediterranean",
        "Other",
      ],
      required: true,
    },
    instructions: {
      type: [String],
      default: [],
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    isPublic: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true },
);

export default mongoose.model("Recipe", recipeSchema);
