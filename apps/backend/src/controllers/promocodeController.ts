import { Request, Response } from 'express';
import { db } from '@psychology-crm/db';
import { promocodes } from '@psychology-crm/db';
import { eq } from 'drizzle-orm';
import { catchAsync } from '../middlewares/errorHandler.js';

export const getPromocodes = catchAsync(async (req: Request, res: Response) => {
  const allPromocodes = await db.select().from(promocodes);
  res.json(allPromocodes);
});

export const createPromocode = catchAsync(async (req: Request, res: Response) => {
  const { code, discountPercent, expiresAt, usageLimit, maxDiscountAmount, applicableServices } = req.body;
  const newPromocode = {
    code: code.toLowerCase(),
    discountPercent,
    expiresAt: expiresAt ? new Date(expiresAt) : null,
    usageLimit: usageLimit || null,
    maxDiscountAmount: maxDiscountAmount || null,
    applicableServices: applicableServices || null,
  };
  await db.insert(promocodes).values(newPromocode);
  res.json({ success: true, promocode: newPromocode });
});

export const updatePromocode = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params; // this is the code
  const { discountPercent, expiresAt, usageLimit, maxDiscountAmount, applicableServices } = req.body;
  
  await db.update(promocodes).set({
    discountPercent,
    expiresAt: expiresAt ? new Date(expiresAt) : null,
    usageLimit: usageLimit || null,
    maxDiscountAmount: maxDiscountAmount || null,
    applicableServices: applicableServices || null,
  }).where(eq(promocodes.code, id.toLowerCase()));
  
  res.json({ success: true });
});

export const deletePromocode = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  await db.delete(promocodes).where(eq(promocodes.code, id.toLowerCase()));
  res.json({ success: true });
});
