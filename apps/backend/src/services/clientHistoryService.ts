import { clientCertificates, courses, db, enrollments, kvStore, users } from '@psychology-crm/db';
import crypto from 'crypto';
import { and, eq } from 'drizzle-orm';
import { sendTelegramNotification } from './telegramService.js';

export async function requestCertificateService(clientId: number, deliveryMethod: string) {
  const clientRows = await db.select().from(users).where(eq(users.id, clientId));
  if (clientRows.length === 0) throw new Error('Client not found');
  const client = clientRows[0];
  if ((client.accumulatedHours || 0) < 20) {
    throw new Error('Not enough accumulated hours');
  }
  const settingsRow = await db.select().from(kvStore).where(eq(kvStore.key, 'settings'));
  const settings = (settingsRow[0]?.value as any) || {};
  const msg = `🔔 *Новый запрос на сертификат!*\n*Клиент:* ${client.name} ${client.phone || ''}\n*Накоплено:* ${client.accumulatedHours} часов\n*Способ доставки:* ${deliveryMethod}`;
  await sendTelegramNotification(msg, settings);
}

export async function grantClientCourseService(clientId: number, courseId: string) {
  const existing = await db.select().from(enrollments).where(and(eq(enrollments.userId, clientId), eq(enrollments.courseId, courseId)));
  
  const courseRows = await db.select().from(courses).where(eq(courses.id, courseId));
  let expiresAt: Date | null = null;
  if (courseRows.length > 0 && courseRows[0].accessDurationDays && courseRows[0].accessDurationDays > 0) {
    expiresAt = new Date(Date.now() + courseRows[0].accessDurationDays * 86400000);
  }

  if (existing.length === 0) {
    await db.insert(enrollments).values({
      id: crypto.randomUUID(),
      userId: clientId,
      courseId: courseId,
      enrolledAt: new Date(),
      expiresAt: expiresAt,
      isActive: true
    });
  } else {
    // Обновляем доступ, если он был выдан повторно
    await db.update(enrollments).set({
      expiresAt: expiresAt,
      isActive: true
    }).where(eq(enrollments.id, existing[0].id));
  }
}

export async function addClientCertificateService(clientId: number, data: { courseNames: string; academicHours: number; date?: string; fileUrl?: string }) {
  const { courseNames, academicHours, date, fileUrl } = data;
  const finalDate = date || new Date().toLocaleDateString('ru-RU');
  
  await db.insert(clientCertificates).values({
    id: crypto.randomUUID(),
    userId: clientId,
    courseNames,
    academicHours,
    date: finalDate,
    fileUrl
  });
}
