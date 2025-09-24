import "express";

declare global {
  namespace Express {
    interface User {
      role: "user" | "doctor";
      email: string;
    }

    interface Request {
      user?: User;
      doctor?: User;
    }
  }
}
