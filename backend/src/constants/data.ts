import jwt from "jsonwebtoken";

export const tokenExpiryTime: {
  accessTokenTime: jwt.SignOptions["expiresIn"];
  refreshTokenTime: jwt.SignOptions["expiresIn"];
} = {
  accessTokenTime: "10m",
  refreshTokenTime: "7d",
};

export const emailHost = "smtpout.secureserver.net";
export const emailPort = 587;
export const emailSecure = true;
export const emailService: string = "gmail";

export const saltRounds = 12;

Object.freeze(tokenExpiryTime);
