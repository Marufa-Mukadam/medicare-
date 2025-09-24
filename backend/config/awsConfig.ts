// import { S3Client } from "@aws-sdk/client-s3";
import { v2 as cloudinary } from "cloudinary";
// export const s3 = new S3Client({
//   region: process.env.AWS_REGION_DEV,
//   credentials: {
//     accessKeyId: process.env.AWS_ACCESS_KEY_DEV!,
//     secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY_DEV!,
//   },
// });

cloudinary.config({
  cloud_name: "dafv02wri",
  api_key: process.env.CLOUDINARY_KEY,
  api_secret: process.env.CLOUDINARY_SECRET,
});

export default cloudinary;
