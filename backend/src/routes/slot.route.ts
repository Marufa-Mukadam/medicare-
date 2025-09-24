import express from "express";
import dotenv from "dotenv";
import { authenticateAdmin } from "../middleware/adminAuth";
import {
  createSlot,
  getAvailableDrSlots,
  getSlotsController,
} from "../controller/slots.controller";
import { authenticateUser } from "../middleware/userAuth";

dotenv.config();
const route = express.Router();

//dr route

route.post("/create-slot", authenticateAdmin, createSlot);
route.get("/get-slot", authenticateAdmin, getSlotsController);

//user routes

//fetch doctor to show in the slot booking page
route.get("/get-availabledr-slots", authenticateUser, getAvailableDrSlots);

export default route;
