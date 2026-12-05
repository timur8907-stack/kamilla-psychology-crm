import { bookings, db, kvStore, users } from '@psychology-crm/db';
import { AdminSettings, BookingStatus } from "@psychology-crm/shared";
import { fromZonedTime } from 'date-fns-tz';
import { and, eq } from 'drizzle-orm';
import { rescheduleBookingDb, updateBookingStatusAndCheckWaitlist, validateReschedule } from './bookingManagementService.js';
import { EmailService } from '../emailService.js';
import { emitAdminUpdate } from "../realtimeService.js";
import { sendTelegramNotification } from '../telegramService.js';

export async function cancelClientBookingService(id: string, clientId: number) {
  const existing = await db.select().from(bookings).where(and(eq(bookings.id, id), eq(bookings.userId, clientId)));
  if (existing.length === 0) {
    throw new Error('Booking not found or not owned by user');
  }
  
  const booking = existing[0];
  
  const TIMEZONE = 'Europe/Moscow';
  let bookingDateTime = booking.datetime;
  if (!bookingDateTime) {
    const [day, month, year] = booking.date.split('.');
    const [hour, minute] = booking.time.split(':');
    bookingDateTime = fromZonedTime(`${year}-${month}-${day}T${hour}:${minute}:00`, TIMEZONE);
  }
  const bookingDt = fromZonedTime(bookingDateTime, TIMEZONE);
  const now = fromZonedTime(new Date(), TIMEZONE);
  const diffHours = (bookingDt.getTime() - now.getTime()) / (1000 * 60 * 60);
  
  const settingsRow = await db.select().from(kvStore).where(eq(kvStore.key, 'settings'));
  const settings = (settingsRow[0]?.value as Partial<AdminSettings>) || {};
  const windowHours = settings.rescheduleWindowHours !== undefined ? settings.rescheduleWindowHours : 24;

  if (diffHours < windowHours) {
    throw new Error(`Отмена возможна не позднее чем за ${windowHours} ч. до начала сессии.`);
  }
  const waitlistInfo = await updateBookingStatusAndCheckWaitlist(id, BookingStatus.CANCELLED);
  
  if (waitlistInfo && 'waitlistMatches' in waitlistInfo && waitlistInfo.settings?.notifyOnNewBooking) {
    const { waitlistMatches, settings, booking: wBooking } = waitlistInfo;
    let msg = `<b>Освободилось окно!</b>\nОтменена запись на ${wBooking.date} в ${wBooking.time} (${wBooking.serviceName}).\n\n<b>Подходящие кандидаты из листа ожидания:</b>\n`;
    waitlistMatches.slice(0, 5).forEach((w: any, idx: number) => {
      msg += `${idx + 1}. ${w.name} - ${w.contact}\n`;
    });
    await sendTelegramNotification(msg, settings as AdminSettings);
  }
  return true;
}

export async function rescheduleClientBookingService(id: string, clientId: number, newDate: string, newTime: string) {
  const existing = await db.select().from(bookings).where(and(eq(bookings.id, id), eq(bookings.userId, clientId)));
  if (existing.length === 0) {
    throw new Error('Бронирование не найдено');
  }
  const booking = existing[0];
  const result = await validateReschedule(id, newDate, newTime);
  if (!result.valid) {
    throw new Error((result as any).error);
  }
  
  await rescheduleBookingDb(id, result.formattedNewDate!, newTime, result.datetime!);
  emitAdminUpdate('BOOKING_UPDATE', 'Бронирование перенесено клиентом');
  
  try {
    const client = await db.query.users.findFirst({ where: eq(users.id, clientId) });
    if (client?.email) {
                  await EmailService.sendEmail(client.email, "Перенос записи", "Ваша запись была перенесена").catch(() => {});
    }
  } catch (e) {
    console.error("Failed to send reschedule email", e);
  }
}
