import express from "express";
import { authenticateUser } from "../middleware/userAuth";
import { uploadFiles } from "../controller/user.auth.controller";
import { uploadMiddleware } from "../../config/multerConfig";
import {
  addDoctorToReport,
  deleteReport,
  getUsersReport,
} from "../controller/reports.controller";
const route = express.Router();

route.get("/get-reports", authenticateUser, getUsersReport);
route.post(
  "/upload-report",
  authenticateUser,
  uploadMiddleware("reports"),
  uploadFiles
);
route.put("/update-report/:reportId", authenticateUser, addDoctorToReport);
route.delete("/delete-report/:reportId", authenticateUser, deleteReport);

export default route;
