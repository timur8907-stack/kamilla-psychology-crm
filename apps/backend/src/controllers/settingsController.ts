import { Request, Response } from 'express';
import { catchAsync } from '../middlewares/errorHandler.js';
import { SettingsService } from '../services/settingsService.js';
import { EmailService } from '../services/emailService.js';

export const getSettings = catchAsync(async (req: Request, res: Response) => {
  const settings = await SettingsService.getSettings();
  res.json({
    status: 'success',
    data: settings
  });
});

export const updateSettings = catchAsync(async (req: Request, res: Response) => {
  const settings = await SettingsService.updateSettings(req.body);
  res.json({
    status: 'success',
    data: settings
  });
});

export const testEmail = catchAsync(async (req: Request, res: Response) => {
  const { to } = req.body;
  if (!to) {
    return res.status(400).json({ status: 'error', message: 'Email recipient (to) is required' });
  }

  const success = await EmailService.sendTestEmail(to);
  if (success) {
    res.json({ status: 'success', message: 'Test email sent successfully' });
  } else {
    res.status(500).json({ status: 'error', message: 'Failed to send test email. Check logs.' });
  }
});
