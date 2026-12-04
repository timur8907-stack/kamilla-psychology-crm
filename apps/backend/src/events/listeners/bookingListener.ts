import { eventBus, EventName } from '../eventBus.js';
import { createZoomMeeting } from '../../services/zoomService.js';
import { sendTelegramNotification, escapeHtml } from '../../services/telegramService.js';
import { emitAdminUpdate } from '../../services/realtimeService.js';
import { db, bookings } from '@psychology-crm/db';
import { eq } from 'drizzle-orm';
import { AdminSettings } from '@psychology-crm/shared';

export function registerBookingListeners() {
  eventBus.on(EventName.BOOKING_CREATED_FREE, async (data: any) => {
    if (data.zoomParams) {
      try {
        const meetingUrl = await createZoomMeeting(data.zoomParams.title, data.zoomParams.dt, data.zoomParams.duration);
        await db.update(bookings).set({ meetingUrl }).where(eq(bookings.id, data.zoomParams.bookingId));
      } catch (e) {
        console.error("Zoom meeting creation failed:", e);
      }
    }
    
    const np = data.notificationParams;
    const settings = np.settings as AdminSettings;
    const notifications = [];
    
    if (settings.notifyOnNewBooking) {
      let reqText = '';
      if (np.clientRequestText || np.clientRequestFileUrl) {
        reqText = `\n\n<b>Запрос клиента:</b>\n`;
        if (np.clientRequestText) reqText += `${escapeHtml(np.clientRequestText)}\n`;
        if (np.clientRequestFileUrl) reqText += `Файлы: ${escapeHtml(np.clientRequestFileUrl)}\n`;
      }
      const promoText = np.promoCode ? ` (промокод: ${escapeHtml(np.promoCode)})` : '';
      const msg = `<b>Новое подтвержденное бронирование (100% скидка / 0 ₽)!</b>${promoText}\nКлиент: ${escapeHtml(np.name)}\nУслуга: ${escapeHtml(np.service.title)}\nТелефон: ${escapeHtml(np.phone)}\nСумма: 0 ₽${reqText}`;
      notifications.push(sendTelegramNotification(msg, settings));
    }
    
    await Promise.allSettled(notifications);
    emitAdminUpdate('NEW_BOOKING', 'Создано новое бесплатное бронирование');
  });

  eventBus.on(EventName.BOOKING_CREATED_BALANCE, async (data: any) => {
    if (data.zoomParams) {
      try {
        const meetingUrl = await createZoomMeeting(data.zoomParams.title, data.zoomParams.dt, data.zoomParams.duration);
        await db.update(bookings).set({ meetingUrl }).where(eq(bookings.id, data.zoomParams.bookingId));
      } catch (e) {
        console.error("Zoom meeting creation failed:", e);
      }
    }
    
    emitAdminUpdate('NEW_BOOKING', 'Создано новое бронирование');
  });

  eventBus.on(EventName.BOOKING_CREATED_PENDING, async (data: any) => {
    const np = data.notificationParams;
    const settings = np.settings as AdminSettings;
    const notifications = [];
    
    if (settings.notifyOnNewBooking) {
      let reqText = '';
      if (np.clientRequestText || np.clientRequestFileUrl) {
        reqText = `\n\n<b>Запрос клиента:</b>\n`;
        if (np.clientRequestText) reqText += `${escapeHtml(np.clientRequestText)}\n`;
        if (np.clientRequestFileUrl) reqText += `Файлы: ${escapeHtml(np.clientRequestFileUrl)}\n`;
      }
      const promoText = np.promoCode ? ` (промокод: ${escapeHtml(np.promoCode)})` : '';
      const msg = `<b>Новая неоплаченная заявка!</b>${promoText}\nКлиент: ${escapeHtml(np.name)}\nУслуга: ${escapeHtml(np.service.title)}\nТелефон: ${escapeHtml(np.phone)}\nСумма к оплате: ${np.finalPrice} ₽${reqText}`;
      notifications.push(sendTelegramNotification(msg, settings));
    }
    
    await Promise.allSettled(notifications);
    emitAdminUpdate('NEW_BOOKING', 'Создана заявка на бронирование (ожидает оплаты)');
  });
}
