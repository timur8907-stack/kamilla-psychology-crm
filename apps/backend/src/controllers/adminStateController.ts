import { Request, Response } from 'express';
import { env } from '../config/env.js';

import jwt from 'jsonwebtoken';
import { catchAsync } from '../middlewares/errorHandler.js';
import { AdminStateService } from '../services/adminStateService.js';

const JWT_SECRET = env.JWT_SECRET;

export const checkAdmin = catchAsync(async (req: Request, res: Response) => {
  const token = req.cookies.adminToken || req.headers.authorization?.split(' ')[1];
  if (!token) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as any;
    if (decoded.role === 'admin') {
      res.json({ success: true, token });
    } else {
      res.status(403).json({ error: 'Forbidden' });
    }
  } catch (e) {
    res.status(401).json({ error: 'Unauthorized' });
  }
});

export const getState = catchAsync(async (req: Request, res: Response) => {
  const token = req.cookies.adminToken || req.cookies.clientToken || req.headers.authorization?.split(' ')[1];
  let isAdmin = false;

  if (token) {
    try {
      const decoded = jwt.verify(token, JWT_SECRET) as any;
      if (decoded.role === 'admin') isAdmin = true;
    } catch (e) {
      // invalid token, treat as guest
    }
  }

  const state = await AdminStateService.getState(isAdmin);
  res.json(state);
});
