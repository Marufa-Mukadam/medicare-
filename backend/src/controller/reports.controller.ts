import { NextFunction, Request, Response } from "express";
import HTTPError from "../utility/error";
import { reportsService } from "../service/reports.service";
const reports = new reportsService();

export const getUsersReport = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const user = req.user;
    if (!user) {
      throw new HTTPError("Unauthorized", 401);
    }

    const getUserReports = await reports.getReports(user.email);

    return res.status(200).json({
      data: { getUserReports },
    });
  } catch (err) {
    next(err);
  }
};

export const addDoctorToReport = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const user = req.user;
    if (!user) {
      throw new HTTPError("Unauthorized", 401);
    }
    console.log(req.body, "bodyyyyy");

    const { reportId } = req.params;
    const { doctorId } = req.body;

    const data = {
      email: user.email,
      doctorId,
      reportId: typeof reportId === "string" ? parseInt(reportId) : reportId,
    };
    const getUserReports = await reports.addDoctorToReport(data);

    return res.status(200).json({
      data: { getUserReports },
    });
  } catch (err) {
    next(err);
  }
};

export const deleteReport = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const user = req.user;
    if (!user) {
      throw new HTTPError("Unauthorized", 401);
    }

    const { reportId } = req.params;

    const data = {
      email: user.email,

      reportId: typeof reportId === "string" ? parseInt(reportId) : reportId,
    };
    const getUserReports = await reports.deleteReport(data);

    return res.status(200).json({
      data: { getUserReports },
    });
  } catch (err) {
    next(err);
  }
};
