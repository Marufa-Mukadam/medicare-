import { io } from "../app";
import { NextFunction, Request, Response } from "express";
import { getChatsOfAppointment } from "../service/chat.service";
import { role } from "../types/express/auth.type";
import HTTPError from "../utility/error";
export const tempChatRouteAdmin = (req: Request, res: Response) => {
  const { appointmentId, userId, doctorId, message, role } = req.body;

  io.to(appointmentId).emit("receive_message", {
    userId,
    doctorId,
    message,
    role,
    time:
      new Date(Date.now()).getHours().toString().padStart(2, "0") +
      ":" +
      new Date(Date.now()).getMinutes().toString().padStart(2, "0"),
  });

  res.send({ status: "Message sent via socket" });
};

export const getUserChat = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const user = req.user;
    if (!user) {
      throw new HTTPError("Unauthorized", 401);
    }

    const { appointmentId } = req.params;

    const fetchedChats = await getChatsOfAppointment(
      user.email,
      appointmentId,
      role.U1
    );
    return res.status(200).json({
      success: fetchedChats.success,
      message: fetchedChats.message,
      chats: fetchedChats.chats,
    });
  } catch (err) {
    next(err);
  }
};
