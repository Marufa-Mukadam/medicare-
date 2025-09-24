import prisma from "../prisma";
import jwt, { JwtPayload } from "jsonwebtoken";

import { ILoginData, ISignupData, role } from "../types/express/auth.type";
import HTTPError from "../utility/error";
import bcrypt from "bcrypt";
import { TokenManagement } from "../utility/token";
import { tokenExpiryTime } from "../constants/data";
import { mailService } from "../utility/emailServices";

import { ISlots } from "../types/express/slots.type";
import { SlotValidator } from "../utility/checkappointmentOverlapping";
import { publishReport } from "../utility/rabbitMq";
import { IFileUpload } from "../types/express/file.type";

export class AuthenticationService {
  drActivateAccount = async (token: string) => {
    const decodedToken = TokenManagement.verifyToken(
      token,
      true,
      process.env.JWT_ACC_ACTIVATE!
    );
    if (!decodedToken) {
      throw new HTTPError("Invalid token", 400);
    }
    const { email, name, pass, availability, speciality } = decodedToken;

    const doctor = await prisma.doctor.create({
      data: {
        email: email,
        password: pass,
        name: name,
        speciality: {
          connectOrCreate: {
            where: { tags: speciality.toLowerCase() },
            create: { tags: speciality.toLowerCase() },
          },
        },
        timeSlots: {
          createMany: {
            data: availability.map((time: ISlots) => ({
              availableFrom: time.availableFrom,
              availableTo: time.availableTo,
              capacity: time.capacity,
            })),
          },
        },
      },
    });
    if (!doctor) {
      throw new HTTPError("Failed to create user", 500);
    }

    return {
      success: true,
      message: "Account created successfully",
    };
  };

  //Send a verification link to the provided email address to confirm its validity and existence.
  register = async (data: ISignupData) => {
    const { email, name, pass, role } = data;
    let availability = null;
    let speciality = null;
    if (data.role === "D2") {
      // Use provided capacity or default to 0
      availability = data.availability;
      speciality = data.speciality;
      await SlotValidator.isSlotOverlappingDuringRegistration(availability); //check if any slot is overlapping with other , sorted the slots is ascending and then checked
    }

    //dynamically get the model key from environment variable and check if the user already exists
    const modelKey = process.env[role] as keyof typeof prisma;
    const existingUser = await (prisma[modelKey] as any).findUnique({
      where: {
        email: email,
      },
    });
    if (existingUser) {
      throw new HTTPError("User already exists", 409);
    }

    const tokenData =
      role === "U1"
        ? { email, name, pass }
        : { email, name, pass, availability, speciality };
    const token = await TokenManagement.generateToken(
      tokenData,
      process.env.JWT_ACC_ACTIVATE!,
      "10m" // expiry time of link
    );

    const dynamicRoute =
      role === "U1"
        ? "authenticate/activateUser"
        : "authenticate/activateDoctor";

    // Send the activation email
    mailService(email, "Account activation", token, `${dynamicRoute}`);

    return {
      success: true,
      message: "Account created successfully",
    };
  };

  userActivateAccount = async (token: string) => {
    const decodedToken = TokenManagement.verifyToken(
      token,
      true,
      process.env.JWT_ACC_ACTIVATE!
    );
    if (!decodedToken) {
      throw new HTTPError("Invalid token", 400);
    }
    const { email, name, pass } = decodedToken;

    // Logic to create a user in the database
    const user = await prisma.user.create({
      data: {
        email: email,
        password: pass,
        name: name,
      },
    });
    if (!user) {
      throw new HTTPError("Failed to create user", 500);
    }

    return {
      success: true,
      message: "Account created successfully",
    };
  };

  forgotPasswordResetLink = async (email: string) => {
    const existingUser = await prisma.user.findUnique({
      where: {
        email: email,
      },
    });
    if (!existingUser) {
      throw new HTTPError("User does not exists", 404);
    }
    if (existingUser.password === null) {
      throw new HTTPError("Please use your google account to sign in", 422);
    }

    const token = jwt.sign({ email }, process.env.JWT_ACC_ACTIVATE!, {
      expiresIn: "20m",
    });
    mailService(
      email,
      "Password Reset link",
      token,
      "authenticate/resetPassword"
    );

    return {
      success: true,
      message: "Account created successfully",
    };
  };

  resetPassword = async (data: {
    token: string;
    ip: string;
    newPassword: string;
  }) => {
    const { token, newPassword } = data;
    const decodedToken = TokenManagement.verifyToken(
      token,
      true,
      process.env.JWT_ACC_ACTIVATE!
    );
    if (!decodedToken) {
      throw new HTTPError("Invalid token", 400);
    }
    console.log("decoded", decodedToken);
    const { email } = decodedToken;
    // Logic to create a user in the database
    const user = await prisma.user.update({
      where: {
        email,
      },
      data: {
        password: newPassword,
      },
    });
    if (!user) {
      throw new HTTPError("Failed to update user", 500);
    }

    return {
      success: true,
      message: "Password updated successfully",
    };
  };

  login = async (data: ILoginData, role: role) => {
    const { email, password } = data;
    const modelType = process.env[role] as keyof typeof prisma;
    const user = await (prisma[modelType] as any).findUnique({
      where: {
        email,
      },
    });
    if (!user) {
      throw new HTTPError("User not found", 404);
    }
    // Logic to verify password

    if (!(await bcrypt.compare(password, user.password))) {
      throw new HTTPError("Invalid password", 401);
    }

    const token = await TokenManagement.generateToken(
      { email: user.email },
      process.env.JWT_TOKEN_SECRET!,
      tokenExpiryTime.accessTokenTime
    );

    const refreshToken = await TokenManagement.generateToken(
      { email: user.email },
      process.env.JWT_REFRESH_SECRET!,
      tokenExpiryTime.refreshTokenTime
    );

    await (prisma[modelType] as any).update({
      where: { id: user.id },
      data: { refreshToken: refreshToken }, // Store the refresh token in the database
    });

    return {
      role: role === "D2" ? "doctor" : "user",
      token,
      refreshToken,
    };
  };

  generateRefreshToken = async (
    bearerToken: string,

    refreshToken: string,
    role: role
  ) => {
    let token: JwtPayload | string | null | undefined = null;
    token = TokenManagement.verifyToken(
      bearerToken,
      false,
      process.env.JWT_TOKEN_SECRET!
    );

    if (token) {
      return { newToken: bearerToken }; // Return the existing token
    }

    const refreshTokenDecoded =
      TokenManagement.verifyRefreshToken(refreshToken);

    const modelKey = process.env[role] as keyof typeof prisma;
    const findUser = await (prisma[modelKey] as any).findUnique({
      where: { email: refreshTokenDecoded.email },
    });
    if (!findUser) {
      throw new HTTPError("User not found", 404);
    }

    //check if the user has a refresh token
    if (!findUser.refreshToken) {
      throw new HTTPError("User not logged in ", 401);
    }

    //verify the refresh token
    if (findUser.refreshToken !== refreshToken) {
      throw new HTTPError(
        "Invalid refresh token (refresh token not same)",
        401
      );
    }
    token = await TokenManagement.generateToken(
      { email: findUser.email },
      process.env.JWT_TOKEN_SECRET!,
      tokenExpiryTime.accessTokenTime
    );

    return {
      newToken: token, // Return the new token
    };
  };

  logout = async (user: { email: string }, role: role) => {
    const modelKey = process.env[role] as keyof typeof prisma;
    const findUser = await (prisma[modelKey] as any).findUnique({
      where: {
        email: user.email,
      },
    });
    if (!findUser) {
      throw new HTTPError("User not found", 404);
    }

    await (prisma[modelKey] as any).update({
      where: {
        email: user.email,
      },
      data: {
        refreshToken: null,
      },
    });

    return {
      message: "User logged out successfully",
      success: true,
    };
  };

  reportUploaded = async (data: IFileUpload) => {
    const { user, drId,reportName,files } = data;
    console.log(drId,"***********")
    const findUser = await prisma.user.findUnique({
      where: {
        email: user.email,
      },
    });

    if (!findUser) {
      throw new HTTPError("User not found", 404);
    }
    const findDr = await prisma.doctor.findUnique({
      where: {
        id: drId,
      },
    });
    if (!findDr) {
      throw new HTTPError("Doctor not found", 404);
    }
    // const url: string[] = [];
    // for (const file of files) {
    //   const imageurl = await fileUploadToCloudinary(file.path);
    //   if (imageurl) {
    //     url.push(imageurl);
    //   }
    // }
    // console.log("url",url)
    // await prisma.user.update({
    //   where: {
    //     email: user.email,
    //   },
    //   data: {
    //     report: {
    //       create: {
    //         imageLink: url,
    //         name: reportName,
    //         doctorId: findDr.id,
    //       },
    //     },
    //   },
    // });

    const payload = {
      userId: findUser.id,
      doctorId: findDr.id,
      reportName,
      files: files.map((f) => f.path), // file paths to process later
    };

    await publishReport(payload);
    return {
      success: true,
    };
  };

  generateTokenAfterGoogleLogin = async (refreshToken: string) => {
    const decodedData = TokenManagement.verifyRefreshToken(refreshToken);
    console.log(decodedData);
    const user = await prisma.user.findFirst({
      where: {
        email: decodedData.email,
      },
    });
    if (!user) {
      throw new HTTPError("User not found", 404);
    }
    const token = jwt.sign(
      { email: user.email },
      process.env.JWT_TOKEN_SECRET!,
      {
        expiresIn: tokenExpiryTime.accessTokenTime, // Token expiration time
      }
    );

    return {
      token,
    };
  };
}
