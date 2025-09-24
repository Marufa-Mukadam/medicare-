import passport from "passport";
//@ts-ignore
import GoogleStrategy from "passport-google-oidc";
import prisma from "../prisma";

export const initializePassport = () => {
  passport.use(
    new GoogleStrategy(
      {
        clientID: process.env.CLIENT_ID,
        clientSecret: process.env.CLIENT_SECRET,
        callbackURL: process.env.CALLBACK_URL,
      },
      async function (issuer: any, profile: any, cb: any) {
        try {
          const user = await prisma.federatedCredentials.findFirst({
            where: {
              issuer: issuer,
              providerId: profile.id,
            },
            include: {
              user: true, // Include the user associated with the federated credentials
            },
          });
          if (!user) {
            const existingUser = await prisma.user.findUnique({
              where: { email: profile.emails[0].value },
            });

            if (existingUser) {
              //  Email exists but not through Google
              return cb(
                new Error(
                  "Email already registered. Please login using email & password."
                ),
                null
              );
            }
            // The Google account has not logged in to this app before.  Create a
            // new user record and link it to the Google account.
            const newUser = await prisma.user.create({
              data: {
                name: profile.displayName,
                email: profile.emails[0].value,
                federatedCredentials: {
                  create: {
                    issuer: issuer,
                    providerId: profile.id,
                  },
                },
              },
            });
            return cb(null, newUser);
          } else {
            // The Google account has previously logged in to the app.  Get the
            // user record linked to the Google account and log the user in.
            const existingUser = await prisma.user.findUnique({
              where: {
                id: user.user.id,
              },
            });
            console.log("existingUser", existingUser);
            if (!existingUser) {
              return cb(null, false);
            }
            return cb(null, existingUser);
          }
        } catch (err: any) {
          return cb(err);
        }
      }
    )
  );
};
