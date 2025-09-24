import prisma from "../prisma";
import { getSlots, ICreateSlot } from "../types/express/slots.type";
import HTTPError from "../utility/error";
import { SlotValidator } from "../utility/checkappointmentOverlapping";

export class slotsService {
  createSlot = async (data: ICreateSlot) => {
    const { capacity, availableFrom, availableTo, email } = data;
    const doctor = await prisma.doctor.findUnique({ where: { email } });
    if (!doctor) {
      throw new HTTPError("Doctor not found", 404);
    }
    const isSlotOverlap = await SlotValidator.hasOverlappingSlotInDB(
      availableFrom,
      availableTo,
      email
    );
    if (isSlotOverlap) {
      throw new HTTPError("Slot overlapped", 409);
    }
    const slot = await prisma.timeSlots.create({
      data: {
        availableFrom: availableFrom,
        availableTo: availableTo,
        doctorId: doctor.id,
        capacity,
      },
    });
    if (!slot) {
      throw new HTTPError("Failed to create slot", 500);
    }
    return {
      success: true,
      message: "Slot created successfully",
    };
  };

  getSlots = async (email: string) => {
    const doctor = await prisma.doctor.findUnique({
      where: { email },
    });
    if (!doctor) {
      throw new HTTPError("Doctor not found", 404);
    }
    const timeSlots = await prisma.timeSlots.findMany({
      where: {
        doctorId: doctor.id,
      },
      orderBy: {
        availableFrom: "asc",
      },
    });
    return {
      success: true,
      message: "Slot fetched successfully",
      data: timeSlots,
    };
  };

  getDrSlots = async (data: getSlots) => {
    const { email, searchByName, filterBySpeciality } = data;
    const filter: any = {};
    if (searchByName) {
      filter.name = { contains: searchByName, mode: "insensitive" };
    }
    if (filterBySpeciality) {
      filter.speciality = {
        tags: {
          equals: filterBySpeciality,
          mode: "insensitive",
        },
      };
    }
    const user = await prisma.user.findUnique({
      where: { email },
    });
    if (!user) {
      throw new HTTPError("User not found", 404);
    }
    const fetchDrSlotsDetails = await prisma.doctor.findMany({
      where: filter,

      include: {
        speciality: {
          select: {
            tags: true,
          },
        },
        timeSlots: {
          select: {
            id:true,
            availableFrom: true,
            availableTo: true,
            capacity: true,
          },
        },
      },
    });

    const filteredData = fetchDrSlotsDetails.map((doctor) => {
      const { refreshToken, password, speciality, timeSlots, ...filteredData } =
        doctor;
      return { ...filteredData, speciality: speciality.tags, timeSlots };
    });

    return {
      success: true,
      message: "Slot fetched successfully",
      data: filteredData,
    };
  };
}
