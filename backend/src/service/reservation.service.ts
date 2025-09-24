import prisma from "../prisma";
import HTTPError from "../utility/error";
import { IReserveSlot } from "../types/express/slots.type";

export class slotReservationService {
  bookSlot = async (data: IReserveSlot) => {
    const { slotId, email } = data;

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      throw new HTTPError("User not found", 404);
    }

    //maintaining transaction to ensure atomicity and locking the slot
    const result = await prisma.$transaction(async (tx) => {
      // Lock slot
      const [lockedSlot] = await tx.$queryRawUnsafe<
        {
          id: number;
          capacity: number;
          doctorId: number;
          availableFrom: Date;
        }[]
      >(`SELECT * FROM "TimeSlots" WHERE "id" = $1 FOR UPDATE`, slotId);

      if (!lockedSlot) throw new HTTPError("Slot not found", 404);

      //check if the slot exists and has capacity
      if (lockedSlot.capacity <= 0)
        throw new HTTPError("Slot has no remaining capacity", 400);

      const existingReservation = await tx.reservation.findFirst({
        where: {
          userId: user.id,
          timeSlot: {
            doctorId: lockedSlot.doctorId,
            availableFrom: {
              gte: new Date(
                new Date(lockedSlot.availableFrom).setHours(0, 0, 0, 0)
              ),
              lte: new Date(
                new Date(lockedSlot.availableFrom).setHours(23, 59, 59, 999)
              ),
            },
          },
        },
      });

      if (existingReservation) {
        throw new HTTPError(
          "You have already booked a slot for this doctor on the same date",
          409
        );
      }

      const reservation = await tx.reservation.create({
        data: {
          userId: user.id,
          slotId: slotId,
        },
      });

      const updatedSlot = await tx.timeSlots.update({
        where: { id: slotId },
        data: {
          capacity: {
            decrement: 1,
          },
        },
      });

      return { lockedSlot, reservation, updatedSlot };
    });

    return {
      success: true,
      message: "Slot booked successfully",
      data: result.lockedSlot,
    };
  };

  getBookedSlotOfUser = async (email: string) => {
    const now = new Date();
    const user = await prisma.user.findUnique({
      where: { email },
    });
    if (!user) {
      throw new HTTPError("User not found", 404);
    }
    const upcomingAppointments = await prisma.timeSlots.findMany({
      where: {
        availableFrom: {
          gt: now,
        },
        reservations: {
          some: {
            userId: user.id,
          },
        },
      },
      select: {
        availableFrom: true,
        availableTo: true,
        doctor: {
          select: {
            id: true,
            name: true,
            email: true,
            speciality: true,
          },
        },
        reservations: {
          select: {
            userId: true,
            id: true,
          },
        },
      },
      orderBy: {
        availableFrom: "asc",
      },
    });

    const pastAppointments = await prisma.timeSlots.findMany({
      where: {
        availableFrom: {
          lt: now,
        },
        reservations: {
          some: {
            userId: user.id,
          },
        },
      },
      select: {
        availableFrom: true,
        availableTo: true,

        doctor: {
          select: {
            id: true,
            name: true,
            email: true,
            speciality: true,
          },
        },
        reservations: {
          select: {
            id: true,
            userId: true,
          },
        },
      },
      orderBy: {
        availableFrom: "asc",
      },
    });

    const upcomingAppointmentsFormatted = upcomingAppointments.map(
      (appointment) => ({
        appointmentId: appointment.reservations[0].id,
        doctorId: appointment.doctor.id,
        userId: appointment.reservations[0].userId,

        doctorName: appointment.doctor.name,
        doctorEmail: appointment.doctor.email,
        availableFrom: appointment.availableFrom,
        availableTo: appointment.availableTo,
        speciality: appointment.doctor.speciality.tags,
      })
    );
    const pastAppointmentsFormatted = pastAppointments.map((appointment) => ({
      appointmentId: appointment.reservations[0].id,
      doctorId: appointment.doctor.id,
      userId: appointment.reservations[0].userId,
      doctorName: appointment.doctor.name,
      doctorEmail: appointment.doctor.email,
      availableFrom: appointment.availableFrom,
      availableTo: appointment.availableTo,
      speciality: appointment.doctor.speciality.tags,
    }));

    return {
      success: true,
      message: "Slot created successfully",
      upcomingAppointments: upcomingAppointmentsFormatted,
      pastAppointments: pastAppointmentsFormatted,
    };
  };

  cancellBookedSlot = async (data: IReserveSlot) => {
    const { slotId, email } = data;
    const user = await prisma.user.findUnique({
      where: { email },
    });
    if (!user) {
      throw new HTTPError("User not found", 404);
    }

    // Use prisma transaction to ensure atomicity
    await prisma.$transaction(async (prisma) => {
      const reservation = await prisma.reservation.findFirst({
        where: {
          userId: user.id,
          slotId,
        },
      });

      if (!reservation) {
        throw new HTTPError("No reservation found for this slot", 404);
      }

      // Delete the reservation
      await prisma.reservation.delete({
        where: { id: reservation.id },
      });

      // Increment the slot capacity
      await prisma.timeSlots.update({
        where: { id: slotId },
        data: {
          capacity: {
            increment: 1,
          },
        },
      });
    });

    return {
      success: true,
      message: "Slot cancelled successfully",
    };
  };
}
