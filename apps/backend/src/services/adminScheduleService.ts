import { db, blockedTime } from '@psychology-crm/db';
import { eq } from 'drizzle-orm';
import { formatInTimeZone } from 'date-fns-tz';
import crypto from 'crypto';

export class AdminScheduleService {
  static async createCustomSlot(date: string, time: string) {
    const formattedDate = formatInTimeZone(date, 'Europe/Moscow', 'dd.MM.yyyy');
    const newSlot = {
      id: `cs-${crypto.randomUUID()}`,
      date: formattedDate,
      time
    };
    return newSlot;
  }

  static async deleteCustomSlot(id: string) {
    // Left empty for compatibility
  }

  static async createBlockedTime(payload: any) {
    const { type, date, endDate, dayOfWeek, startTime, endTime, reason } = payload;
    let formattedDate = '';
    if (date) {
      formattedDate = formatInTimeZone(date, 'Europe/Moscow', 'dd.MM.yyyy');
    }
    let formattedEndDate = null;
    if (endDate) {
      formattedEndDate = formatInTimeZone(endDate, 'Europe/Moscow', 'dd.MM.yyyy');
    }
    
    const newBlock = {
      id: `bt-${crypto.randomUUID()}`,
      type: type || 'single',
      date: formattedDate,
      endDate: formattedEndDate,
      dayOfWeek: dayOfWeek != null ? dayOfWeek : null,
      startTime: startTime || '00:00',
      endTime: endTime || '23:59',
      reason: reason || null
    };
    
    await db.insert(blockedTime).values(newBlock);
    return newBlock;
  }

  static async deleteBlockedTime(id: string) {
    await db.delete(blockedTime).where(eq(blockedTime.id, id));
  }

  static async getBlockedTime() {
    return await db.select().from(blockedTime);
  }
}
