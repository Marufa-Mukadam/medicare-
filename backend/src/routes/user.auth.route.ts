import express from "express";
import passport from "passport";
import dotenv from "dotenv";
import {
  drActivateAccount,
  drLoginPassword,
  drlogout,
  drRefreshToken,
  errorTestHandler,
  forgotPasswordLink,
  generateCsrfToken,
  getAccessToken,
  googleLoginSuccessHandler,
  refreshToken,
  registerDr,
  registerUser,
  resetPasswordController,
  testRoute,

  userActivateAccount,
  userLoginPassword,
  Userlogout,
} from "../controller/user.auth.controller";
import { authenticateUser } from "../middleware/userAuth";

import { authenticateAdmin } from "../middleware/adminAuth";

dotenv.config();
const route = express.Router();
// at top of auth.controller.ts or a global type file

//signup using google
route.get(
  "/login/google",
  passport.authenticate("google", {
    scope: ["profile", "email"],
    session: false,
  })
);

route.get(
  "/oauth2/redirect/google",
  passport.authenticate(
    "google",
    //failure handler
    {
      failureRedirect: "http://localhost:5173/login",
      failureMessage: true,
      session: false,
    }
  ),
  //success handler
  googleLoginSuccessHandler
);

route.get("/accessToken", getAccessToken);

//signup using password
route.post("/signup", registerUser);
route.post("/activate-account", userActivateAccount);
route.post("/forgot-password-link", forgotPasswordLink);
route.post("/reset-password", resetPasswordController);
route.post("/login-password", userLoginPassword);
route.post("/refresh-token", refreshToken);
route.post("/logout", authenticateUser, Userlogout);



//upload multiple images

route.post("/dr-signup", registerDr);
route.post("/dr-activate-account", drActivateAccount);
// route.post("/forgot-password-link", forgotPasswordLink);
// route.post("/reset-password", resetPasswordController);

route.post("/dr-login-password", drLoginPassword);
route.post("/dr-refresh-token", drRefreshToken);
route.post("/dr-logout", authenticateAdmin, drlogout);



//learning routes
route.get("/generate-csrf-token", generateCsrfToken);
route.post("/form-submit", (_req, res) => {
  res.json({ message: "CSRF-protected POST successful" });
});
route.post("/error-test", authenticateUser, errorTestHandler);
route.post("/test", testRoute);
export default route;
