import { AdminSettings } from '@psychology-crm/shared';
import { z } from 'zod';
import { addToWaitlistService } from '../services/waitlistService.js';
import { Request, Response } from 'express';
import {  rescheduleBookingDb, updateBookingStatusAndCheckWaitlist, validateReschedule  } from '../services/booking/index.js';
import { escapeHtml, sendTelegramNotification } from '../services/telegramService.js';

export const rescheduleBooking = async (req: Request<{ id: string }, {}, { newDate: string; newTime: string }>, res: Response) => {
  try {
    const { id } = req.params;
    const { newDate, newTime } = req.body;
    
    const result = await validateReschedule(id, newDate, newTime);
    if (!result.valid) {
      return res.status(400).json({ error: ('error' in result ? result.error : 'Unknown error') });
    }
    
    await rescheduleBookingDb(id, result.formattedNewDate!, newTime, result.datetime!);
    
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to reschedule booking' });
  }
};

export const addToWaitlist = async (req: Request, res: Response) => {
  try {
    const { name, phone, email, serviceId } = req.body;
    
    const { serviceTitle, settings } = await addToWaitlistService(name, phone, email, serviceId);
    const msg = `<b>Новая заявка в лист ожидания!</b>\nКлиент: ${escapeHtml(name)}\nУслуга: ${escapeHtml(serviceTitle)}\nКонтакт: ${escapeHtml(phone)}`;
    await sendTelegramNotification(msg, settings as AdminSettings);
    
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to add to waitlist' });
  }
};

export const updateBooking = async (req: Request<{ id: string }, {}, { status: string, addAcademicHours?: boolean }>, res: Response) => {
  try {
    const { id } = req.params;
    const { status, addAcademicHours } = req.body;
    
    const waitlistInfo = await updateBookingStatusAndCheckWaitlist(id, status, addAcademicHours);
    
    if (waitlistInfo && 'waitlistMatches' in waitlistInfo && waitlistInfo.settings?.notifyOnNewBooking) {
      const { waitlistMatches, settings, booking } = waitlistInfo;
      let msg = `<b>Освободилось окно!</b>\nОтменена запись на ${booking.date} в ${booking.time} (${escapeHtml(booking.serviceName)}).\n\n<b>Подходящие кандидаты из листа ожидания:</b>\n`;
      waitlistMatches.slice(0, 5).forEach((w: { name: string; contact: string }, idx: number) => {
        msg += `${idx + 1}. ${escapeHtml(w.name)} - ${escapeHtml(w.contact)}\n`;
      });
      await sendTelegramNotification(msg, settings as AdminSettings);
    }
    
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update booking' });
  }
};
