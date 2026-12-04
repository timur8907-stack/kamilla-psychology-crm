import { Request, Response } from 'express';
import { logger } from '../utils/logger.js';

export const validatePrice = async (req: Request, res: Response) => {
  res.json({ success: true, price: 0 });
};

export const createPayment = async (req: Request, res: Response) => {
  res.json({ success: true, paymentUrl: 'https://example.com' });
};

export const paymentWebhook = async (req: Request, res: Response) => {
  res.json({ code: 0 });
};
