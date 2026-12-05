import { db, enrollments, courses, users, payments } from '@psychology-crm/db';
import { eq } from 'drizzle-orm';
import crypto from 'crypto';
import { env } from '../../config/env.js';
import { EmailService } from '../emailService.js';

export async function processCoursePayment(bodyObj: any, order_id: string) {
  const parts = order_id.split('_');
  if (parts.length < 3) return false;

  const userId = parseInt(parts[1], 10);
  const courseId = parts.slice(2, -1).join('_');

  const existingEnrollments = await db.select().from(enrollments).where(eq(enrollments.userId, userId));
  const alreadyEnrolled = existingEnrollments.some(e => e.courseId === courseId);

  let courseTitle = 'Обучающие материалы';
  let accessDurationDays: number | null = null;

  const courseRows = await db.select().from(courses).where(eq(courses.id, courseId));
  if (courseRows.length > 0) {
    courseTitle = courseRows[0].title;
    accessDurationDays = courseRows[0].accessDurationDays ?? null;
  }

  const userRows = await db.select().from(users).where(eq(users.id, userId));
  const userEmail = userRows.length > 0 ? userRows[0].email : null;
  const userName = userRows.length > 0 ? userRows[0].name : 'Студент';

  const expiresAt = accessDurationDays && accessDurationDays > 0
    ? new Date(Date.now() + accessDurationDays * 86400000)
    : null;

  if (!alreadyEnrolled) {
    await db.insert(enrollments).values({
      id: `enr-${crypto.randomUUID()}`,
      userId: userId,
      courseId: courseId,
      progressPercent: 0,
      enrolledAt: new Date(),
      expiresAt: expiresAt,
      isActive: true
    });
  } else {
    const existing = existingEnrollments.find(e => e.courseId === courseId);
    if (existing) {
      await db.update(enrollments).set({
        expiresAt: expiresAt,
        isActive: true
      }).where(eq(enrollments.id, existing.id));
    }
  }

  let courseAmountPaid = courseRows[0]?.price || 0;
  if (bodyObj.payment_sum) courseAmountPaid = parseFloat(bodyObj.payment_sum);
  else if (bodyObj.sum) courseAmountPaid = parseFloat(bodyObj.sum);
  else if (bodyObj.amount) courseAmountPaid = parseFloat(bodyObj.amount);

  const coursePaymentId = `pay-${crypto.randomUUID()}`;
  await db.insert(payments).values({
    id: coursePaymentId,
    orderId: order_id,
    userId: userId,
    courseId: courseId,
    amountPaid: Math.round(courseAmountPaid),
    discountAmount: Math.max(0, (courseRows[0]?.price || 0) - Math.round(courseAmountPaid)),
    paymentMethod: 'prodamus',
    status: 'success',
    description: `Оплата курса: ${courseTitle}`,
    createdAt: new Date()
  }).catch(e => console.warn('Payment insert error (course):', e));

  if (userRows.length > 0) {
    const currentLtv = userRows[0].ltv || 0;
    await db.update(users).set({ ltv: currentLtv + Math.round(courseAmountPaid) }).where(eq(users.id, userId));
  }

  if (userEmail) {
    const platformUrl = env.FRONTEND_URL || 'https://psychology-crm.web.app';
    const durationInfo = accessDurationDays && expiresAt
      ? `<p style="margin: 8px 0 0 0; color: #4b5563;">Срок действия доступа: <strong>${accessDurationDays} дней</strong> (до ${expiresAt.toLocaleDateString('ru-RU')}).</p>`
      : `<p style="margin: 8px 0 0 0; color: #4b5563;">Срок действия доступа: <strong>бессрочно</strong>.</p>`;

    const emailHtml = `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; color: #333;">
        <h2 style="color: #2F3640;">Здравствуйте, ${userName}!</h2>
        <p>Благодарим за приобретение обучающих материалов: <strong>${courseTitle}</strong>.</p>
        <p>Оплата успешно получена, и доступ к материалам открыт.</p>
        <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <p style="margin: 0;">Вы можете просматривать материалы в своем личном кабинете. Вход осуществляется по вашему email, пароль не требуется — мы отправим вам одноразовый код для входа.</p>
          ${durationInfo}
        </div>
        <a href="${platformUrl}/" style="display: inline-block; background-color: #5D5FEF; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold;">Перейти в личный кабинет</a>
      </div>
    `;

    await EmailService.sendEmail(userEmail, 'Доступ к обучающим материалам', emailHtml).catch(console.error);
  }
  return true;
}
