import { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';
import { db } from '@psychology-crm/db';
import { kvStore } from '@psychology-crm/db';
import { eq } from 'drizzle-orm';
import { env } from '../config/env.js';

export const validateProdamusSignature = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const receivedSign = req.headers['sign'] || req.headers['x-signature'];
    if (!receivedSign || typeof receivedSign !== 'string') {
      return res.status(403).send('Invalid signature');
    }

    const rawBody = req.body.toString('utf8');
    let parsedBody;
    try {
      parsedBody = JSON.parse(rawBody);
    } catch (e) {
      parsedBody = Object.fromEntries(new URLSearchParams(rawBody));
    }

    const settingsRow = await db.select().from(kvStore).where(eq(kvStore.key, 'settings'));
    const settings = (settingsRow[0]?.value as any) || {};
    const prodamusSecret = settings.prodamusSecretKey || env.PRODAMUS_SECRET_KEY;

    if (!prodamusSecret) {
      return res.status(500).send('Secret key not configured');
    }

    const expectedSign = crypto.createHmac('sha256', prodamusSecret)
      .update(rawBody)
      .digest('hex');

    const receivedBuffer = Buffer.from(receivedSign);
    const expectedBuffer = Buffer.from(expectedSign);

    if (receivedBuffer.length !== expectedBuffer.length || !crypto.timingSafeEqual(receivedBuffer, expectedBuffer)) {
      return res.status(403).send('Signature mismatch');
    }

    // Attach parsed body to request for downstream handlers
    (req as any).parsedWebhookBody = parsedBody;
    next();
  } catch (err) {
    console.error('Prodamus Webhook Signature Validation Error:', err);
    res.status(500).send('Internal Server Error');
  }
};
