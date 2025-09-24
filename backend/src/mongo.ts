// mongo.ts
import mongoose from "mongoose";

export const connectMongo = async () => {
  try {
    await mongoose.connect("mongodb://localhost:27017/mediCare", {
      dbName: "chatdb",
    });
    console.log(" MongoDB connected");
  } catch (error) {
    console.error("MongoDB connection error:", error);
    process.exit(1);
  }
};
