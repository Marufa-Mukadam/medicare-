import { Chat } from "../../models/chats";
import prisma from "../prisma";
import { role } from "../types/express/auth.type";
import HTTPError from "../utility/error";

export const getChatsOfAppointment = async (
  email: string,
  appointmentId: string,
  role: role
) => {
  const modelType = process.env[role] as keyof typeof prisma;
  const user = await (prisma[modelType] as any).findUnique({
    where: {
      email,
    },
  });
  if (!user) {
    throw new HTTPError(`User with email ${email} not found`, 404);
  }

  const reservation = await prisma.reservation.findFirst({
    where: {
      OR: [
        {
          id: parseInt(appointmentId),
          userId: user.id,
        },
        {
          id: parseInt(appointmentId),
          timeSlot: {
            doctorId: user.id,
          },
        },
      ],
    },
  });
  if (!reservation) {
    throw new HTTPError(`Reservation with id ${appointmentId} not found`, 404);
  }

  const getChats = await Chat.find({
    appointmentId: parseInt(appointmentId),
  });

  return {
    success: true,
    message: "chats fetched successfully",
    chats: getChats,
  };
};
