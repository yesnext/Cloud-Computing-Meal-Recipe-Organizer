import dotenv from "dotenv";
import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import Stripe from "stripe";
import recipeRoutes from "./routes/recipeRoutes.js";
import userRoutes from "./routes/userRoutes.js";

dotenv.config();
const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/recipes", recipeRoutes);
app.use("/api/users", userRoutes);

app.get("/", (req, res) => {
  res.send("Backend is Running");
});

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("Connected to Mongo");
    app.listen(process.env.PORT || 5000, () => {
      console.log(`Backend running on ${process.env.PORT || 5000}`);
    });
  })
  .catch((err) => {
    if (
      err.message?.includes(
        "The `uri` parameter to `openUri()` must be a string",
      )
    ) {
      console.error("The MONGO_URI field in .env is invalid or incorrect");
    } else {
      console.error("Cannot connect to MongoDB:", err.message);
    }
  });

try {
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
  console.log("Stripe Running");
} catch (err) {
  console.log("Running without Stripe:");
  if (
    err.message?.includes("Neither apiKey nor config.authenticator provide")
  ) {
    console.error("STRIPE_SECRET_KEY is Missing from .env");
  } else {
    console.error(err.message);
  }
}
