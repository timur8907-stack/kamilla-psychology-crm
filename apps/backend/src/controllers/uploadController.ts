import { Request, Response } from 'express';
import { S3Service } from '../services/s3Service.js';
import { catchAsync } from '../middlewares/errorHandler.js';

export const uploadFile = catchAsync(async (req: Request, res: Response) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file provided' });
  }

  const { buffer, mimetype, originalname } = req.file;

  const url = await S3Service.uploadFile(buffer, mimetype, originalname);

  res.json({ success: true, url });
});
