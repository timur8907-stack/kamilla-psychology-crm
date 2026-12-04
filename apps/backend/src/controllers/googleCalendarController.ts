import { Request, Response } from 'express';
import { catchAsync } from '../middlewares/errorHandler.js';
import { GoogleCalendarService } from '../services/googleCalendarService.js';

export const getGoogleCalendarStatus = catchAsync(async (_req: Request, res: Response) => {
  const status = await GoogleCalendarService.getStatus();
  res.json({
    status: 'success',
    data: status,
  });
});

export const connectGoogleCalendar = catchAsync(async (req: Request, res: Response) => {
  const { accountEmail, calendarId } = req.body;
  
  // В автономном режиме админ/Камилла вводит email своего Google аккаунта или подключает токен
  const result = await GoogleCalendarService.saveTokens({
    accountEmail: accountEmail || 'kamilla.psychology@gmail.com',
    calendarId: calendarId || 'primary',
    accessToken: 'manual_connected_token_' + Date.now(),
    refreshToken: 'manual_refresh_token_' + Date.now(),
  });

  res.json({
    status: 'success',
    message: 'Google Календарь успешно подключен к системе',
    data: result,
  });
});

export const disconnectGoogleCalendar = catchAsync(async (_req: Request, res: Response) => {
  const result = await GoogleCalendarService.disconnect();
  res.json({
    status: 'success',
    message: 'Google Календарь отключен',
    data: result,
  });
});
