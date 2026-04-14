require("dotenv").config();
import express, { json } from "express";
import { connect } from "mongoose";
import cors from "cors";

const app = express();

app.use(cors());
app.use(json());

app.get("/", (req, res) => {
  res.send("Backend is Running");
});

connect(process.env.MONGO_URI)
  .then(() => {
    console.log("Connected to Mongo");
    app.listen(process.env.PORT || 5000, () => {
      console.log(`Backend running on ${process.env.PORT || 5000}`);
    });
  })
  .catch((err) => console.log(err));
