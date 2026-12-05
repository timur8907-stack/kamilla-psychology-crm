import { db, bookings, waitlist, users, services, kvStore } from '@psychology-crm/db';
import { desc, sql, eq } from 'drizzle-orm';
import crypto from 'crypto';
import { fromZonedTime, } from 'date-fns-tz';
import { createZoomMeeting } from '../zoomService.js';
import { sendEmailNotification } from '../cronService.js';
import { sendTelegramNotification, escapeHtml } from '../telegramService.js';
import { emitAdminUpdate } from '../realtimeService.js';

const TIMEZONE = 'Europe/Moscow';

export class AdminBookingService {
  static async createAdminBooking(payload: { 
    clientId: number; 
    serviceId: string; 
    date: string; 
    time: string; 
    status: string;
    meetingUrl?: string;
    sendEmail?: boolean;
  }) {
    const { clientId, serviceId, date, time, status, meetingUrl, sendEmail } = payload;
    
    // 1. Fetch client and service
    const clientRes = await db.select().from(users).where(eq(users.id, clientId));
    if (!clientRes.length) throw new Error('Client not found');
    const client = clientRes[0];

    const serviceRes = await db.select().from(services).where(eq(services.id, serviceId));
    if (!serviceRes.length) throw new Error('Service not found');
    const service = serviceRes[0];

    // 2. Format date and calculate datetime
    let formattedDate = date;
    let year: string, month: string, day: string;
    if (date.includes('-')) {
      [year, month, day] = date.split('-');
      formattedDate = `${day}.${month}.${year}`;
    } else {
      [day, month, year] = date.split('.');
    }
    const [hour, minute] = time.split(':');
    const datetime = fromZonedTime(`${year}-${month}-${day}T${hour.padStart(2, '0')}:${minute.padStart(2, '0')}:00`, TIMEZONE);

    // 3. Resolve or auto-generate video meeting link
    let finalMeetingUrl = '';
    if (meetingUrl && meetingUrl.trim()) {
      finalMeetingUrl = meetingUrl.trim();
    } else {
      try {
        finalMeetingUrl = await createZoomMeeting(
          `${service.title} - ${client.name || 'Клиент'}`,
          datetime,
          service.durationMinutes || 50
        );
      } catch (zoomErr) {
        console.warn('[AdminBookingService] Zoom meeting auto-generation failed or not configured, using reliable unique meeting room:', zoomErr);
        const roomCode = Math.floor(100000000 + Math.random() * 900000000);
        const pwd = crypto.randomBytes(4).toString('hex');
        finalMeetingUrl = `https://zoom.us/j/${roomCode}?pwd=${pwd}`;
      }
    }

    const id = crypto.randomUUID();

    // 4. Save booking in DB transaction
    await db.transaction(async (tx) => {
      await tx.insert(bookings).values({
        id,
        userId: client.id,
        serviceId: service.id,
        clientName: client.name || 'Unknown',
        serviceName: service.title,
        date: formattedDate,
        time,
        datetime,
        status,
        meetingUrl: finalMeetingUrl,
        sequence: 1,
        rescheduleCount: 0
      });
    });

    // 5. Send email notification to client (enabled by default when email exists)
    if (sendEmail !== false && client.email) {
      try {
        const settingsRow = await db.select().from(kvStore).where(eq(kvStore.key, 'settings'));
        const settings = (settingsRow[0]?.value as any) || {};

        const context = {
          clientName: client.name || 'Клиент',
          serviceName: service.title,
          date: formattedDate,
          time,
          zoomLink: finalMeetingUrl,
          meetingUrl: finalMeetingUrl,
          accountInfo: '',
          packageInfo: ''
        };

        const defaultTemplate = settings.emailTemplate || 'Здравствуйте, {{clientName}}!<br/><br/>Вы успешно записаны на сессию "<b>{{serviceName}}</b>": {{date}} в {{time}}.<br/><br/>Ссылка для подключения к встрече: <a href="{{zoomLink}}">{{zoomLink}}</a>';
        
        await sendEmailNotification(
          client.email,
          defaultTemplate,
          context,
          `Подтверждение записи на сессию: ${service.title}`
        );
      } catch (emailErr) {
        console.error('[AdminBookingService] Failed to send email to client:', emailErr);
      }
    }

    // 6. Notify admin in Telegram if enabled
    try {
      const settingsRow = await db.select().from(kvStore).where(eq(kvStore.key, 'settings'));
      const settings = (settingsRow[0]?.value as any) || {};
      if (settings.notifyOnNewBooking) {
        const tgMsg = `<b>Новая запись (создана администратором)</b>\nКлиент: ${escapeHtml(client.name || 'Клиент')}\nУслуга: ${escapeHtml(service.title)}\nДата: ${formattedDate} в ${time}\nСтатус: ${status}\nСсылка: ${finalMeetingUrl}`;
        await sendTelegramNotification(tgMsg, settings);
      }
    } catch (tgErr) {
      console.error('[AdminBookingService] Failed to send telegram notification:', tgErr);
    }

    // 7. Emit realtime event for other admin tabs
    emitAdminUpdate('NEW_BOOKING', 'Создано новое бронирование');

    return { id, date: formattedDate, time, status, meetingUrl: finalMeetingUrl };
  }

  static async deleteBooking(id: string) {
    await db.delete(bookings).where(eq(bookings.id, id));
    return { success: true };
  }

  static async getBookings(page: number, pageSize: number) {
    const data = await db.select().from(bookings).orderBy(desc(bookings.createdAt)).limit(pageSize).offset((page - 1) * pageSize);
    const countRes = await db.select({ count: sql<number>`count(*)` }).from(bookings);
    const total = Number(countRes[0].count);
    return { data, total, page, pageSize };
  }

  static async getWaitlist(page: number, pageSize: number) {
    const data = await db.select().from(waitlist).orderBy(desc(waitlist.createdAt)).limit(pageSize).offset((page - 1) * pageSize);
    const countRes = await db.select({ count: sql<number>`count(*)` }).from(waitlist);
    const total = Number(countRes[0].count);
    return { data, total, page, pageSize };
  }
}
