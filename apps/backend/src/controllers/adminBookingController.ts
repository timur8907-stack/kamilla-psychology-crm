import { Request, Response } from 'express';
import { env } from '../config/env.js';

import { catchAsync } from '../middlewares/errorHandler.js';
import {  AdminBookingService  } from '../services/booking/index.js';
import { AdminScheduleService } from '../services/adminScheduleService.js';

const JWT_SECRET = env.JWT_SECRET;
export const createAdminBooking = catchAsync(async (req: Request, res: Response) => {
  const result = await AdminBookingService.createAdminBooking(req.body);
  
  res.json({ success: true, booking: result });
});

export const deleteAdminBooking = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const result = await AdminBookingService.deleteBooking(id);
  
  res.json(result);
});

export const getBookings = catchAsync(async (req: Request<any, any, any, { page: number; pageSize: number }>, res: Response) => {
  const { page, pageSize } = req.query;
  const result = await AdminBookingService.getBookings(page, pageSize);
  res.json(result);
});

export const getWaitlist = catchAsync(async (req: Request<any, any, any, { page: number; pageSize: number }>, res: Response) => {
  const { page, pageSize } = req.query;
  const result = await AdminBookingService.getWaitlist(page, pageSize);
  res.json(result);
});
export const createBlockedTime = catchAsync(async (req: Request<{}, {}, any>, res: Response) => {
  const blocked = await AdminScheduleService.createBlockedTime(req.body);
  res.json({ success: true, blocked });
});

export const deleteBlockedTime = catchAsync(async (req: Request<{ id: string }>, res: Response) => {
  await AdminScheduleService.deleteBlockedTime(req.params.id);
  res.json({ success: true });
});

export const getBlockedTime = catchAsync(async (req: Request, res: Response) => {
  const blockedTimes = await AdminScheduleService.getBlockedTime();
  res.json(blockedTimes);
});
