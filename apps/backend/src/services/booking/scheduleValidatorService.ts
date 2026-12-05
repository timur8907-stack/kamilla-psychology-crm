import { AdminScheduleRuleType, timeToMinutes } from "@psychology-crm/shared";
import { bookings } from '@psychology-crm/db';
import { eq, and, ne, sql } from 'drizzle-orm';
import { BookingStatus } from "@psychology-crm/shared";
import crypto from 'crypto';

export function detectRuleCollisions(newRule: AdminScheduleRuleType, existingRules: AdminScheduleRuleType[]) {
  const newStart = timeToMinutes(newRule.startTime);
  const newEnd = timeToMinutes(newRule.endTime);
  
  for (const rule of existingRules) {
    const existingStart = timeToMinutes(rule.startTime);
    const existingEnd = timeToMinutes(rule.endTime);
    
    if (newStart < existingEnd && newEnd > existingStart) {
      if (newRule.serviceCategory !== rule.serviceCategory) {
        return { conflict: true, overlappingRule: rule };
      }
    }
  }
  return { conflict: false };
}

export async function validateSlotAvailability(
  tx: any, 
  dateStr: string, 
  time: string, 
  service?: any,
  excludeBookingId?: string
) {
  // 1. Prevent race conditions (phantom reads) for this specific slot across transactions
  const hash = crypto.createHash('sha256').update(dateStr + '-' + time).digest();
  const lockKey1 = hash.readInt32BE(0);
  const lockKey2 = hash.readInt32BE(4);
  await tx.execute(sql`SELECT pg_advisory_xact_lock(${lockKey1}, ${lockKey2})`);

  let query = and(
    eq(bookings.date, dateStr),
    eq(bookings.time, time),
    ne(bookings.status, BookingStatus.CANCELLED)
  );
  
  if (excludeBookingId) {
    query = and(query, ne(bookings.id, excludeBookingId));
  }

  const existing = await tx.select().from(bookings).where(query).for('update');

  let sharedMeetingUrl: string | undefined;

  if (existing.length > 0) {
    if (!service) {
      throw new Error('Выбранное время уже занято.');
    }
    const isGroup = service.format === 'group';
    if (!isGroup) {
       throw new Error('Slot already booked');
    } else {
       const hasOtherService = existing.some((b: any) => b.serviceName !== service.title);
       if (hasOtherService) {
          throw new Error('Slot already booked by another service');
       }
       if (service.maxCapacity && existing.length >= service.maxCapacity) {
          throw new Error('Услуга полностью забронирована (нет мест)');
       }
       const existingWithMeeting = existing.find((b: any) => b.meetingUrl);
       if (existingWithMeeting) {
          sharedMeetingUrl = existingWithMeeting.meetingUrl;
       }
    }
  }
  return { sharedMeetingUrl };
}
