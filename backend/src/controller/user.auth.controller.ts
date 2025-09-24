import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { ILoginData, ISignupData, role } from "../types/express/auth.type";
import HTTPError from "../utility/error";

import prisma from "../prisma";
import { tokenExpiryTime } from "../constants/data";
import { AuthenticationService } from "../service/auth.service";
import { PasswordHash } from "../utility/passwordHash";
import { Helpers } from "../utility/helperValidation";
import {
  VLogin,
  VRegistration,
  VRegistrationDr,
} from "../utility/validations/auth.validation";

const authenticate = new AuthenticationService();

export const generateCsrfToken = (req: Request, res: Response) => {
  try {
    const token = req.csrfToken();
    res.cookie("XSRF-TOKEN", token, {
      httpOnly: false, // Allow client-side access to the token
      secure: process.env.NODE_ENV === "prod", // true if HTTPS
      sameSite: "strict", // Adjust as needed
    });
    return res.status(200).json({
      message: "CSRF token generated successfully",
      token,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Error generating CSRF token",
      error,
    });
  }
};

export const errorTestHandler = async (
  _req: Request,
  _res: Response,
  next: NextFunction
) => {
  try {
    throw new Error("This is a test error for error handling");
  } catch (error) {
    next(error); // Pass the error to the global error handler
  }
};

export const googleLoginSuccessHandler = async (
  req: Request,
  res: Response
) => {
  // generate a JWT token
  type userType = {
    email: string;
    id: number;
  };
  const user: userType | undefined = req.user as userType | undefined; // Assuming req.user contains the user data

  if (!user) {
    return res.status(401).json({ message: "Authentication failed" });
  }
  console.log("user", user);

  const refreshToken = jwt.sign(
    { email: user.email },
    process.env.JWT_REFRESH_SECRET!,
    {
      expiresIn: tokenExpiryTime.refreshTokenTime,
    }
  );

  res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "prod", // true if HTTPS
    sameSite: "strict", // Adjust as needed
    path: "/",
  });

  await prisma.user.update({
    where: {
      email: user.email,
    },
    data: {
      refreshToken, // Update the user's refresh token
    },
  });

  res.redirect(`http://localhost:5173/oAuth/callback`);
};

export const getAccessToken = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const refreshToken = req.cookies.refreshToken;
    if (!refreshToken) {
      throw new HTTPError("Cookie not found", 401);
    }

    const generatedToken = await authenticate.generateTokenAfterGoogleLogin(
      refreshToken
    );

    if (!generatedToken) {
      throw new HTTPError("Failed to generate token", 401);
    }
    return res.status(200).json({ accessToken: generatedToken.token });
  } catch (err) {
    next(err);
  }
};
//signup using password
export const registerUser = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { email, pass, name } = req.body;
    const hashedPassword = await PasswordHash.bcryptPassword(pass);
    Helpers.validateWithZod(VRegistration, { email, pass, name });

    const data: ISignupData = {
      role: "U1",
      name,
      email,
      pass: hashedPassword,
    };
    await authenticate.register(data);

    return res.status(200).json({
      message: "Email has been sent successfully , kindly activate ur account.",
      success: true,
      // data: user,
    });
  } catch (error) {
    next(error);
  }
};

export const userActivateAccount = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) {
      throw new HTTPError("Unauthorized", 401);
    }
    const userCreated = await authenticate.userActivateAccount(token);

    // const { password, refreshToken, ...user } = userCreated; // Exclude password and refreshToken from the response
    return res.status(200).json({
      message: userCreated.message,
      success: userCreated.success,
      // data: user,
    });
  } catch (error) {
    next(error);
  }
};

//forgot password send link
export const forgotPasswordLink = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { email } = req.body;
    if (!email) {
      throw new HTTPError("email is required", 422);
    }
    const userCreated = await authenticate.forgotPasswordResetLink(email);
    if (!userCreated) {
      throw new HTTPError("User creation failed", 500);
    }
    return res.status(200).json({
      message: "Reset password link has been sent to your email id .",
      success: true,
      // data: user,
    });
  } catch (err) {
    next(err);
  }
};

//reset password
export const resetPasswordController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { newPassword } = req.body;
    const token = req.headers.authorization?.split(" ")[1];
    console.log(token, "splitted");
    if (!token) {
      throw new HTTPError("Unauthorized user", 401);
    }
    const hashedPassword = await PasswordHash.bcryptPassword(newPassword);
    const data = {
      newPassword: hashedPassword,
      token,
      ip: "123",
    };
    const resettedPassword = await authenticate.resetPassword(data);
    if (!resettedPassword) {
      throw new HTTPError("User creation failed", 500);
    }
    return res.status(200).json({
      message: resettedPassword.message,
      success: resettedPassword.success,
      // data: user,
    });
  } catch (error) {
    next(error);
  }
};

export const userLoginPassword = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { email, password } = req.body;
    const userRole: role = role.U1;

    const data: ILoginData = {
      email,
      password,
      // Assuming you want to include the IP address
    };
    Helpers.validateWithZod(VLogin, data);

    const userCreated = await authenticate.login(data, userRole);

    res.cookie("refreshToken", userCreated.refreshToken, {
      httpOnly: true,
      sameSite: "strict", // or 'Strict'
      secure: false,
      path: "/",
    });
    return res.status(200).json({
      message: "User logged in successfully",
      success: true,
      accessToken: userCreated.token,
      role: userCreated.role,
    });
  } catch (error) {
    next(error);
  }
};

export const refreshToken = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    if (!req.cookies?.refreshToken) {
      throw new HTTPError("No refresh token provided", 401);
    }

    //verify the access token
    const bearerToken = req.headers.authorization?.split(" ")[1];
    if (!bearerToken) {
      throw new HTTPError("No access token provided", 401);
    }

    const userRole: role = role.U1;

    const generatedRefreshToken = await authenticate.generateRefreshToken(
      bearerToken,
      req.cookies.refreshToken,
      userRole
    );

    return res.status(200).json({
      message: "User logged in successfully",
      success: true,
      accessToken: generatedRefreshToken.newToken,
    });
  } catch (error) {
    next(error);
  }
};

export const uploadFiles = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const user = req.user;
    const { reportName, drId } = req.body;
    if (!user) {
      throw new HTTPError("user not found", 404);
    }
    const files = req.files as Express.Multer.File[];

    console.log("fileeeeeee", files);

    if (!files || files.length === 0) {
      throw new HTTPError("File is required", 422);
    }
    const parsedId = parseInt(drId);
    const fileUploaded = await authenticate.reportUploaded({
      user,
      files,
      reportName,
      drId: parsedId,
    });
    console.log("fileUploaded", fileUploaded);
    if (!fileUploaded) {
      throw new HTTPError("File failed", 500);
    }
    return res.status(200).json({ message: "File Uploaded successfully" });
  } catch (error) {
    next(error); // Pass the error to the global error handler
  }
};

export const Userlogout = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const user = req.user;
    if (!user) {
      throw new HTTPError("Unauthorized", 401);
    }
    const userRole: role = role.U1;
    const logoutResponse = await authenticate.logout(user, userRole);

    res.clearCookie("refreshToken", {
      httpOnly: true,
      secure: false, // if using HTTPS
      sameSite: "strict", // or 'Lax' / 'None' based on your setup
      path: "/",
    });

    return res.status(200).json({
      success: logoutResponse.success,
      message: logoutResponse.message,
    });
  } catch (err) {
    next(err);
  }
};

export const testRoute = async (req: Request, res: Response) => {
  try {
    console.log(req.cookies);
    return res.status(200).json({ message: "done" });
  } catch (error) {
    return res.status(400).json({ message: "ooppsss" }); // Pass the error to the global error handler
  }
};

export const registerDr = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { name, email, pass, availability, speciality } = req.body;
    Helpers.validateWithZod(VRegistrationDr, {
      name,
      email,
      pass,
      availability,
      speciality,
    });

    const hashedPassword = await PasswordHash.bcryptPassword(pass);
    const data: ISignupData = {
      role: "D2",
      name,
      email,
      pass: hashedPassword,
      availability,
      speciality,
    };
    await authenticate.register(data);

    return res.status(200).json({
      message: "Email has been sent successfully , kindly activate ur account.",
      success: true,
      // data: user,
    });
  } catch (err) {
    next(err);
  }
};

export const drActivateAccount = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) {
      throw new HTTPError("Unauthorized ", 401);
    }
    const userCreated = await authenticate.drActivateAccount(token);

    return res.status(200).json({
      message: userCreated.message,
      success: userCreated.success,
    });
  } catch (error) {
    next(error);
  }
};

export const drLoginPassword = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { email, password } = req.body;
    const drRole: role = role.D2;
    const data: ILoginData = {
      email,
      password,
    };
    Helpers.validateWithZod(VLogin, data);
    const userCreated = await authenticate.login(data, drRole);

    res.cookie("refreshToken", userCreated.refreshToken, {
      httpOnly: true,
      sameSite: "strict", // or 'Strict'
      secure: false,
      path: "/",
    });
    return res.status(200).json({
      message: "Doctor logged in successfully",
      success: true,
      accessToken: userCreated.token,
      role: userCreated.role,
    });
  } catch (error) {
    next(error);
  }
};

export const drlogout = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const user = req.doctor;
    if (!user) {
      throw new HTTPError("Unauthorized", 401);
    }
    const doctorRole: role = role.D2;
    const logoutResponse = await authenticate.logout(user, doctorRole);

    res.clearCookie("refreshToken", {
      httpOnly: true,
      secure: false, // if using HTTPS
      sameSite: "strict", // or 'Lax' / 'None' based on your setup
      path: "/",
    });

    return res.status(200).json({
      success: logoutResponse.success,
      message: logoutResponse.message,
    });
  } catch (err) {
    next(err);
  }
};

export const drRefreshToken = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    if (!req.cookies?.refreshToken) {
      throw new HTTPError("No refresh token provided", 401);
    }
    //verify the access token
    const bearerToken = req.headers.authorization?.split(" ")[1];
    if (!bearerToken) {
      throw new HTTPError("No access token provided", 401);
    }
    const drRole: role = role.D2;
    const generatedRefreshToken = await authenticate.generateRefreshToken(
      bearerToken,
      req.cookies.refreshToken,
      drRole
    );

    return res.status(200).json({
      success: true,
      message: "User logged in successfully",
      accessToken: generatedRefreshToken.newToken,
    });
  } catch (error) {
    next(error);
  }
};
