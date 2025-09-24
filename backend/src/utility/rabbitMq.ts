import amqplib from "amqplib";
import prisma from "../prisma";
import { fileUploadToCloudinary } from "./uploadFilesToS3";

let connection: Awaited<ReturnType<typeof amqplib.connect>>;
let channel: Awaited<ReturnType<typeof connection.createChannel>>;

export const initRabbitMQ = async () => {
  connection = await amqplib.connect("amqp://127.0.0.1:5672");
  channel = await connection.createChannel();
  await channel.assertQueue("reportUploads", { durable: true });
  console.log("✅ RabbitMQ connected");
};

export const getChannel = () => {
  if (!channel) throw new Error("RabbitMQ channel not initialized");
  return channel;
};

export const closeRabbitMQ = async () => {
  await channel?.close();
  await connection?.close();
  console.log(" RabbitMQ connection closed");
};

export const publishReport = async (payload: any) => {
  if (!channel) throw new Error("RabbitMQ channel not initialized");

  channel.sendToQueue(
    "reportUploads",
    Buffer.from(JSON.stringify(payload)),
    { persistent: true } // make message survive broker restart
  );

  console.log("📤 Sent message to reportUploads queue:", payload);
};

export const startReportConsumer = async () => {
  const channel = getChannel();
  channel.consume("reportUploads", async (msg) => {
    if (!msg) return;

    try {
      const payload = JSON.parse(msg.content.toString()) as {
        userId: number;
        doctorId: number;
        reportName: string;
        files: string[];
      };

      // Upload each file to Cloudinary
      const urls: string[] = [];
      for (const file of payload.files) {
        const imageurl = await fileUploadToCloudinary(file);
        if (imageurl) urls.push(imageurl);
      }

      // Insert into DB
      for (const url of urls) {
        await prisma.reports.create({
          data: {
            userId: payload.userId,
            imageLink: url,
            reportStatus: {
              create: {
                status: "pending", // your default status
                doctorId: payload.doctorId,
              },
            },
          },
        });
      }

      console.log("Report processed for user:", payload.userId);
      channel.ack(msg); // mark message as processed
    } catch (err) {
      console.error("Error processing report:", err);
      channel.nack(msg, false, true); // requeue message
    }
  });

  console.log("📥 Report consumer started");
};
