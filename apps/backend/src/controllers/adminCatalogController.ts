import { Request, Response } from 'express';
import { env } from '../config/env.js';

import { CMSContent, CourseItem, ServiceItem } from "@psychology-crm/shared";
import { catchAsync } from '../middlewares/errorHandler.js';
import { AdminCatalogService } from '../services/adminCatalogService.js';
import { AdminStateService } from '../services/adminStateService.js';

const JWT_SECRET = env.JWT_SECRET;
export const updateContent = catchAsync(async (req: Request<{}, {}, Partial<CMSContent>>, res: Response) => {
  await AdminStateService.updateContent(req.body);
  res.json({ success: true });
});

export const updateServices = catchAsync(async (req: Request<{}, {}, ServiceItem[]>, res: Response) => {
  await AdminCatalogService.updateServices(req.body);
  res.json({ success: true });
});

export const updateCourses = catchAsync(async (req: Request<{}, {}, CourseItem[]>, res: Response) => {
  await AdminCatalogService.updateCourses(req.body);
  res.json({ success: true });
});
