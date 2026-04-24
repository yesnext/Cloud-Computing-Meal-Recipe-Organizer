import dotenv from "dotenv";
import express from "express";
import mongoose from "mongoose";
import cors from "cors";

dotenv.config();
const app = express();

app.use(cors());
app.use(express.json());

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
