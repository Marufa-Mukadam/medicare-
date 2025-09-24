export interface IFileUpload {
  user: { email: string };
  files: Express.Multer.File[];
  reportName: string;
  drId: number;
}
