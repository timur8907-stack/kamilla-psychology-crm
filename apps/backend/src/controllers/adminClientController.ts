import crypto from 'crypto';
import { formatInTimeZone } from 'date-fns-tz';
import { Request, Response } from 'express';
import { env } from '../config/env.js';

import { catchAsync } from '../middlewares/errorHandler.js';
import { AdminClientService } from '../services/adminClientService.js';

const JWT_SECRET = env.JWT_SECRET;
export const deleteClient = catchAsync(async (req: Request, res: Response) => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) {
    return res.status(400).json({ error: 'Invalid ID' });
  }
  const result = await AdminClientService.deleteClient(id);
  res.json(result);
});


export const exportClients = catchAsync(async (req: Request, res: Response) => {
  const result = await AdminClientService.getClients(1, 10000, '');
  
  if (!result || !result.data) {
    return res.status(400).json({ error: 'No clients found' });
  }

  // Define CSV headers
  let csvContent = 'ID,Name,Phone,Email,Sessions,LTV,Telegram Username,Created At\n';
  
  for (const c of result.data) {
    const row = [
      c.id,
      `"${c.name}"`,
      `"${c.phone || ''}"`,
      `"${c.email || ''}"`,
      c.sessionsCount || 0,
      c.ltv || 0,
      `"${c.telegramUsername || ''}"`,
      `"${c.createdAt || ''}"`
    ].join(',');
    csvContent += row + '\n';
  }

  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="clients.csv"');
  res.send(csvContent);
});

export const getClients = catchAsync(async (req: Request<any, any, any, { page: number; pageSize: number; search?: string }>, res: Response) => {
  const { page, pageSize, search } = req.query;
  const result = await AdminClientService.getClients(page, pageSize, search);
  res.json(result);
});

export const addClientBalance = catchAsync(async (req: Request<{ id: string }, {}, { serviceName: string; count: number }>, res: Response) => {
  const { id } = req.params;
  const { serviceName, count } = req.body;
  await AdminClientService.addClientBalance(parseInt(id, 10), serviceName, count);
  res.json({ success: true });
});

export const cancelPackage = catchAsync(async (req: Request<{ id: string }, {}, { amountRefunded: number }>, res: Response) => {
  const { id } = req.params;
  const { amountRefunded } = req.body;
  await AdminClientService.cancelPackage(id, amountRefunded);
  res.json({ success: true });
});
export const issueCertificate = async (req: Request, res: Response) => {
  try {
    const clientId = parseInt(req.params.id, 10);
    const { courseNames, academicHours, fileUrl } = req.body;
    
    if (!courseNames || !academicHours || !fileUrl) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const newCertId = `CERT-${crypto.randomUUID().substring(0, 6).toUpperCase()}`;
    await AdminClientService.addAdminClientCertificate({
      id: newCertId,
      userId: clientId,
      courseNames,
      date: formatInTimeZone(new Date(), 'Europe/Moscow', 'dd.MM.yyyy'),
      academicHours,
      fileUrl
    });

    res.json({ success: true, id: newCertId });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to issue certificate' });
  }
};
