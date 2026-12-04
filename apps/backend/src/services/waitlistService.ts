import { db } from '@psychology-crm/db';
import { services, waitlist, kvStore, users, } from '@psychology-crm/db';
import { eq, inArray } from 'drizzle-orm';
import crypto from 'crypto';
import { AdminSettings } from '@psychology-crm/shared';
import { formatInTimeZone } from 'date-fns-tz';
import { env } from '../config/env.js';
import { sendEmailNotification } from './cronService.js';

const TIMEZONE = 'Europe/Moscow';

export const addToWaitlistService = async (name: string, phone: string, email: string | undefined, serviceId: string) => {
  const serviceRows = await db.select().from(services).where(eq(services.id, serviceId));
  const serviceTitle = serviceRows.length > 0 ? serviceRows[0].title : "Терапия";

  await db.insert(waitlist).values({
    id: `wl-${crypto.randomUUID()}`,
    name,
    contact: phone,
    email,
    serviceName: serviceTitle,
    dateAdded: formatInTimeZone(new Date(), TIMEZONE, 'dd.MM.yyyy')
  });

  const settingsRow = await db.select().from(kvStore).where(eq(kvStore.key, 'settings'));
  const settings = (settingsRow[0]?.value as Partial<AdminSettings>) || {};
  return { serviceTitle, settings };
};

export const checkWaitlistAndNotify = async (serviceName: string, date: string, time: string) => {
  let waitlistMatches = await db.select().from(waitlist).where(eq(waitlist.serviceName, serviceName));

  waitlistMatches.sort((a, b) => {
    const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
    const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
    return timeA - timeB;
  });
  waitlistMatches = waitlistMatches.slice(0, 5);

  const settingsRow = await db.select().from(kvStore).where(eq(kvStore.key, 'settings'));
  const settings = (settingsRow[0]?.value as Partial<AdminSettings>) || {};

  if (waitlistMatches.length > 0) {
    const notifiedIds: string[] = [];
    for (const w of waitlistMatches) {
      let contactEmail = w.email;
      if (!contactEmail) {
        const userRows = await db.select().from(users).where(eq(users.phone, w.contact));
        if (userRows.length > 0) contactEmail = userRows[0].email;
      }
      if (contactEmail) {
        const context = {
          clientName: w.name,
          serviceName,
          date,
          time,
          magicLink: `${env.FRONTEND_URL}/?service=${encodeURIComponent(serviceName)}`
        };
        const template = settings.waitlistEmailTemplate || "Здравствуйте, {{clientName}}! Освободилось окно на услугу <b>{{serviceName}}</b>: {{date}} в {{time}}. <br/><a href=\"{{magicLink}}\">Записаться сейчас</a>";
        sendEmailNotification(contactEmail, template, context, "Свободное окно в расписании").catch(() => {});
        notifiedIds.push(w.id);
      }
    }
    
    if (notifiedIds.length > 0) {
      await db.delete(waitlist).where(inArray(waitlist.id, notifiedIds));
    }
  }
  return { waitlistMatches, settings };
};
