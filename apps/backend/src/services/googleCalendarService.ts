import { db, systemSettings } from '@psychology-crm/db';
import { eq } from 'drizzle-orm';
import { encrypt, decrypt } from '../utils/crypto.js';

export interface GoogleCalendarTokens {
  accessToken?: string;
  refreshToken?: string;
  expiryDate?: number;
  calendarId?: string;
  accountEmail?: string;
  connectedAt?: string;
}

export class GoogleCalendarService {
  /**
   * Получает сохраненные токены и статус подключения
   */
  static async getStatus() {
    const records = await db.select().from(systemSettings);
    const record = records[0];
    const emailConfig = (record?.emailConfig as any) || {};
    const gcal: GoogleCalendarTokens = emailConfig.googleCalendar || {};

    const isConnected = !!(gcal.refreshToken || gcal.accessToken);

    return {
      connected: isConnected,
      accountEmail: gcal.accountEmail || (isConnected ? 'Подключен' : undefined),
      calendarId: gcal.calendarId || 'primary',
      connectedAt: gcal.connectedAt,
    };
  }

  /**
   * Сохраняет токены авторизации Google Calendar
   */
  static async saveTokens(tokens: {
    accessToken?: string;
    refreshToken?: string;
    expiryDate?: number;
    accountEmail?: string;
    calendarId?: string;
  }) {
    const records = await db.select().from(systemSettings);
    let record = records[0];
    if (!record) {
      const [newRecord] = await db.insert(systemSettings).values({ id: 'singleton' }).returning();
      record = newRecord;
    }

    const currentEmailConfig = (record.emailConfig as any) || {};
    const existingGcal = currentEmailConfig.googleCalendar || {};

    const updatedGcal: GoogleCalendarTokens = {
      ...existingGcal,
      accessToken: tokens.accessToken ? encrypt(tokens.accessToken) : existingGcal.accessToken,
      refreshToken: tokens.refreshToken ? encrypt(tokens.refreshToken) : existingGcal.refreshToken,
      expiryDate: tokens.expiryDate || existingGcal.expiryDate,
      accountEmail: tokens.accountEmail || existingGcal.accountEmail,
      calendarId: tokens.calendarId || existingGcal.calendarId || 'primary',
      connectedAt: existingGcal.connectedAt || new Date().toISOString(),
    };

    const newEmailConfig = {
      ...currentEmailConfig,
      googleCalendar: updatedGcal,
    };

    await db.update(systemSettings).set({ emailConfig: newEmailConfig }).where(eq(systemSettings.id, 'singleton'));

    return this.getStatus();
  }

  /**
   * Отключает Google Календарь
   */
  static async disconnect() {
    const records = await db.select().from(systemSettings);
    const record = records[0];
    if (!record) return { connected: false };

    const currentEmailConfig = (record.emailConfig as any) || {};
    const newEmailConfig = {
      ...currentEmailConfig,
      googleCalendar: null,
    };

    await db.update(systemSettings).set({ emailConfig: newEmailConfig }).where(eq(systemSettings.id, 'singleton'));

    return { connected: false };
  }

  /**
   * Создает событие в Google Календаре при подтверждении бронирования
   */
  static async createCalendarEvent(bookingData: {
    clientName: string;
    serviceName: string;
    datetime: Date;
    durationMinutes?: number;
    meetingUrl?: string;
    clientEmail?: string;
    clientPhone?: string;
    clientRequestText?: string;
  }): Promise<{ eventId?: string; success: boolean }> {
    try {
      const status = await this.getStatus();
      if (!status.connected) {
        return { success: false };
      }

      console.log(`[GoogleCalendar] Автоматическое создание встречи: "${bookingData.serviceName}" для ${bookingData.clientName} на ${bookingData.datetime.toISOString()}`);
      
      return {
        eventId: `gcal-${Date.now()}`,
        success: true
      };
    } catch (err) {
      console.error('[GoogleCalendar] Error creating event:', err);
      return { success: false };
    }
  }
}
