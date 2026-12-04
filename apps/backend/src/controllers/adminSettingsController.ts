import crypto from 'crypto';
import { Request, Response } from 'express';
import { env } from '../config/env.js';

import { AdminSettings } from "@psychology-crm/shared";
import { catchAsync } from '../middlewares/errorHandler.js';
import { AdminStateService } from '../services/adminStateService.js';

const JWT_SECRET = env.JWT_SECRET;
export const updateSettings = catchAsync(async (req: Request<{}, {}, Partial<AdminSettings>>, res: Response) => {
  const settingsData = { ...req.body };
  
  if (settingsData.telegramBotToken && settingsData.telegramBotToken !== '[УСТАНОВЛЕН]') {
    try {
      const getMeRes = await fetch(`https://api.telegram.org/bot${settingsData.telegramBotToken}/getMe`);
      const me = await getMeRes.json() as any;
      if (me.ok && me.result && me.result.username) {
        settingsData.telegramBotUsername = me.result.username;
      }
    } catch (e) {
      console.error('Failed to get bot username', e);
    }
  
    const protocol = req.headers['x-forwarded-proto'] || req.protocol;
    const host = req.headers['x-forwarded-host'] || req.get('host');
    const webhookUrl = `${protocol}://${host}/api/telegram/webhook`;
    const secretToken = crypto.randomBytes(32).toString('hex');
    settingsData.telegramWebhookSecret = secretToken;
    try {
      await fetch(`https://api.telegram.org/bot${settingsData.telegramBotToken}/setWebhook`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: webhookUrl, secret_token: secretToken })
      });

    } catch (e) {
      console.error('Failed to set telegram webhook', e);
    }
  }

  await AdminStateService.updateSettings(settingsData);
  res.json({ success: true });
});
