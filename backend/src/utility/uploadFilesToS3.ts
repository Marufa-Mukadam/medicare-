import cloudinary from "../../config/awsConfig"; // export const fileUploadToS3 = async (
//   filePath: string,
//   fileName: string,
//   mimeType: string
// ) => {
//   const fileStream = fs.createReadStream(filePath);
//   const uploadParams = {
//     Bucket: process.env.AWS_S3_BUCKET_NAME!,
//     Key: fileName,
//     Body: fileStream,
//     ContentType: mimeType,
//   };
//   const command = new PutObjectCommand(uploadParams);
//   await s3.send(command);

//   return `https://${process.env.AWS_S3_BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${fileName}`;
// };

export const fileUploadToCloudinary = async (filePath: string) => {
  try {
    const result = await cloudinary.uploader.upload(filePath, {
      folder: "mediCare",
      use_filename: true,
      unique_filename: true,
    });

    if (!result.secure_url) {
      console.error("url not received");
    }

    return result.secure_url;
  } catch (error) {
    console.error("Upload error:", error);
  }
};
