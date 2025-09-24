// models/Chat.ts
import mongoose from "mongoose";

const chatSchema = new mongoose.Schema(
  {
    appointmentId: { type: Number, required: true }, // PostgreSQL reference
    userId: { type: Number, required: true }, // PostgreSQL reference
    doctorId: { type: Number, required: true }, // PostgreSQL reference
    message: { type: String, required: true },
    time: { type: String }, // HH:mm
    role: { type: String, enum: ["user", "doctor"] },
  },
  {
    timestamps: true, // createdAt and updatedAt
  }
);

export const Chat = mongoose.model("Chat", chatSchema);
