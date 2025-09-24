import dotenv from "dotenv";
import express from "express";
import passport from "passport";
import bodyParser from "body-parser";
import session from "express-session";
import cors, { CorsOptions } from "cors";
import authRoute from "./routes/user.auth.route";
import chatRoute from "./routes/chat.route";
import slotRoute from "./routes/slot.route";
import reports from "./routes/reports.route";
import reservationRoute from "./routes/reservation.route";

import { connectMongo } from "./mongo";
import { Request, Response } from "express";
import { Server } from "socket.io";
import http from "http";
import { initializePassport } from "./utility/googleStrategy";
import cookieParser from "cookie-parser";
import HTTPError from "./utility/error";
import helmet from "helmet";
import multer from "multer";
import { Chat } from "../models/chats";
import { initRabbitMQ, startReportConsumer } from "./utility/rabbitMq";

dotenv.config();
const app = express();
const PORT = process.env.PORT || 4000;
const allowedOrigins: string[] = [
  "http://localhost:3000",
  "http://localhost:5173",
  "https://marufa-medicare.netlify.app",
];

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: allowedOrigins,
    methods: ["GET", "POST"],
    credentials: true,
  },
});
connectMongo();

app.use(
  helmet({
    contentSecurityPolicy: true,
    frameguard: { action: "sameorigin" }, // Prevent clickjacking
    xssFilter: true, // Enable XSS protection
    noSniff: true, // Prevent MIME sniffing
    hsts: {
      // Enforce HTTPS
      maxAge: 16070400,
      includeSubDomains: true,
    },
  })
);

const corsOptions: CorsOptions = {
  origin: (origin: string | undefined, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true); // Allow the request
    } else {
      callback(new Error("Not allowed by CORS")); // Block the request
    }
  },
  credentials: true, // Allow cookies & authentication header
  optionsSuccessStatus: 200,
};

app.use(bodyParser.json({ limit: "5mb" }));
app.use(cors(corsOptions));

initializePassport();
app.use(cookieParser());

app.use(
  session({
    secret: process.env.SESSION_SECRET || "your-secret",
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: process.env.NODE_ENV === "prod", // true if HTTPS
      httpOnly: true,
      maxAge: 1000 * 60 * 60, // 1 hour
    },
  })
);

app.use(passport.initialize());

// app.use(
//   csurf({
//     cookie: false, // use session to store the token
//   })
// );
io.on("connection", (socket) => {
  console.log("A user connected");
  socket.on("join_room", (data) => {
    socket.join(data.appointmentId);
    console.log(`User joined room: ${JSON.stringify(data)}`);
  });
  socket.on("send_message", async (data) => {
    console.log("messafe", data);
    socket.to(data.appointmentId).emit("receive_message", data.message);
    const { appointmentId, userId, doctorId, message, role, time } = data;
    await Chat.create({
      appointmentId,
      userId,
      doctorId,
      message,
      role,
      time,
    });
  });
  socket.on("disconnect", () => {
    console.log("A user disconnected");
  });
});

app.use("/auth", authRoute);
app.use("/chats", chatRoute);
app.use("/slots", slotRoute);
app.use("/reservation", reservationRoute);
app.use("/report", reports);

app.post("/testchat", async (_req: Request, res: Response) => {
  const newMessage = await Chat.create({
    room: "appointment:1",
    appointmentId: 1,
    userId: 123,
    doctorId: 456,
    message: "Hello from user",
    isReceiver: false,
    time: "10:30",
  });
  res.status(200).json({ message: "Chat saved", data: newMessage });
});
app.use(
  (
    err: { status: number; message: string; stack: any },
    _req: express.Request,
    res: express.Response,
    _next: express.NextFunction
  ) => {
    if (err instanceof multer.MulterError) {
      if (err.code === "LIMIT_FILE_SIZE") {
        return res
          .status(413)
          .json({ error: "File size exceeds the 7MB limit" });
      }
      return res.status(400).json({ error: `Multer error: ${err.message}` });
    }
    if (err instanceof SyntaxError && "body" in err && err.status === 400) {
      // Malformed JSON
      return res.status(400).json({
        success: false,
        message: "Invalid JSON payload",
      });
    }

    if (err.status === 419) {
      res.clearCookie("refreshToken", {
        httpOnly: true,
        sameSite: "strict",
        secure: process.env.NODE_ENV === "prod",
        path: "/",
      });
    }
    // Handle CORS errors
    if (err.message === "Not allowed by CORS") {
      return res.status(403).json({
        success: false,
        message: "CORS policy does not allow access from this origin.",
      });
    }

    // For other errors, hide stack traces in production
    const isProd = process.env.NODE_ENV === "prod";
    if (err instanceof HTTPError) {
      return res.status(err.code).json({ error: { message: err.message } });
    } else {
      console.error(err.message); // Log the error for debugging
      return res.status(500).json({
        success: false,
        message: isProd ? "Internal Server Error" : err.message,
        ...(isProd ? {} : { stack: err.stack }), // Include stack trace only in dev
      });
    }
  }
);
server.listen(PORT, async () => {
  await initRabbitMQ();
  await startReportConsumer();
  console.log("Server is running on port 3000");
});

export { io };
