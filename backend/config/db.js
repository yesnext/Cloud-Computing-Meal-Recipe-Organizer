import { connect } from "mongoose";

const connectMongo = async () => {
  try {
    await connect(process.env.MONGO_URI);
    console.log("Mongo connected");
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

export default connectMongo;
