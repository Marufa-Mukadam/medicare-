import multer from "multer";
import path from "path";
import { Request, Response, NextFunction } from "express";

const paths = path.join(__dirname, "../src/uploads");

const storage = multer.diskStorage({
  destination: function (_req, _file, cb) {
    cb(null, paths);
  },
  filename: function (_req, file, cb) {
    const sanitizedFileName = path
      .basename(file.originalname, path.extname(file.originalname)) // Remove extension
      .replace(/[^a-zA-Z0-9._-]/g, "")
      .slice(0, 50);
    const fileExtension = path.extname(file.originalname) || ".jpg";

    cb(null, `${sanitizedFileName}${fileExtension}`);
  },
});

const upload = multer({ storage, limits: { fileSize: 7 * 1024 * 1024 } });

export const uploadMiddleware = (fieldName: string) => {
  return (_req: Request, res: Response, next: NextFunction) => {
    upload.array(fieldName)(_req, res, (err: any) => {
      if (err) {
        return next(err);
      }
      next();
    });
  };
};
