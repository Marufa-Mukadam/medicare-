import prisma from "../prisma";
import HTTPError from "../utility/error";

export class reportsService {
  getReports = async (email: string) => {
    const user = await prisma.user.findFirst({
      where: {
        email,
      },
    });
    if (!user) {
      throw new HTTPError("user not found", 404);
    }

    const getReports = await prisma.reports.findMany({
      where: {
        userId: user.id,
      },
      include: {
        reportStatus: {
          include: {
            doctor: {
              select: {
                name: true,
                speciality:true
              },
            },
          },
        },
      },
    });

    return {
      success: true,
      message: "reports fetched successfully",
      reports: getReports,
    };
  };
  addDoctorToReport = async (data: {
    email: string;
    reportId: number;
    doctorId: number;
  }) => {
    const { email, reportId, doctorId } = data;
    const user = await prisma.user.findFirst({
      where: {
        email,
      },
    });
    if (!user) {
      throw new HTTPError("user not found", 404);
    }
    const doctorExist = await prisma.reports.findFirst({
      where: {
        id: reportId,
        reportStatus: {
          some: {
            doctorId,
          },
        },
      },
    });
    if (doctorExist) {
      throw new HTTPError(
        "This doctor is already assigned to check this report",
        409
      );
    }
    await prisma.reports.update({
      where: {
        id: reportId,
      },
      data: {
        reportStatus: {
          create: {
            doctorId,
            status: "pending",
          },
        },
      },
    });

    return {
      success: true,
      message: "reports updated successfully",
    };
  };

  deleteReport = async (data: { email: string; reportId: number }) => {
    const { email, reportId } = data;
    const user = await prisma.user.findFirst({
      where: {
        email,
      },
    });
    if (!user) {
      throw new HTTPError("user not found", 404);
    }

    const deleteReport = await prisma.reports.delete({
      where: {
        id: reportId,
      },
    });

    if (!deleteReport) {
      throw new HTTPError(" Errror occured while deleting record", 500);
    }
    return {
      success: true,
      message: "reports deleted successfully",
    };
  };
}
