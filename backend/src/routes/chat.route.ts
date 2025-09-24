import express from "express";
import dotenv from "dotenv";
import { getUserChat, tempChatRouteAdmin } from "../controller/chat.controller";
import { authenticateUser } from "../middleware/userAuth";
dotenv.config();
const route = express.Router();

route.post("/admin-temp-chat-route", tempChatRouteAdmin);
route.get(
  "/user/get-chat-of-appointment/:appointmentId",
  authenticateUser,
  getUserChat
);

export default route;
