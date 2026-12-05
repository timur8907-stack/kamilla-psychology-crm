import { db, clientBalances, balanceTransactions, users, payments, kvStore } from '@psychology-crm/db';
import { eq } from 'drizzle-orm';
import crypto from 'crypto';
import { env } from '../../config/env.js';
import { EmailService } from '../emailService.js';
import { sendTelegramNotification, sendTelegramToClient } from '../telegramService.js';
import { emitAdminUpdate } from '../realtimeService.js';

export async function processPackagePayment(bodyObj: any, order_id: string) {
  const parts = order_id.split('_');
  if (parts.length < 3) return false;

  const userId = parseInt(parts[1], 10);
  const balanceId = parts[2];

  let amountPaid = 0;
  if (bodyObj.payment_sum) amountPaid = parseFloat(bodyObj.payment_sum);
  else if (bodyObj.sum) amountPaid = parseFloat(bodyObj.sum);
  else if (bodyObj.amount) amountPaid = parseFloat(bodyObj.amount);

  let balanceUpdated = false;
  let serviceName = 'Пакет сессий';
  let totalSessions = 5;

  await db.transaction(async (tx) => {
    const balanceRows = await tx.select().from(clientBalances).where(eq(clientBalances.id, balanceId)).for('update');
    if (balanceRows.length === 0) {
      console.warn(`Package balance ${balanceId} not found in DB`);
      return;
    }

    const balance = balanceRows[0];
    serviceName = balance.serviceName;
    totalSessions = balance.totalSessions;

    // Idempotency check
    if (balance.remainingSessions > 0) return;

    await tx.update(clientBalances).set({ remainingSessions: balance.totalSessions }).where(eq(clientBalances.id, balanceId));
    balanceUpdated = true;

    await tx.insert(balanceTransactions).values({
      id: `bt-${crypto.randomUUID()}`,
      userId: userId,
      balanceId: balanceId,
      serviceId: balance.serviceId,
      serviceName: balance.serviceName,
      amount: balance.totalSessions,
      type: 'package_purchase',
      description: `Покупка пакета (${balance.totalSessions} сессий)`,
      createdAt: new Date()
    });

    await tx.insert(payments).values({
      id: `pay-${crypto.randomUUID()}`,
      orderId: order_id,
      userId: userId,
      balanceId: balanceId,
      amountPaid: Math.round(amountPaid),
      discountAmount: 0,
      promoCode: balance.promoCode || null,
      paymentMethod: 'prodamus',
      status: 'success',
      description: `Покупка пакета (${balance.totalSessions} сессий): ${balance.serviceName}`,
      createdAt: new Date()
    }).catch(e => console.warn('Payment insert error (package):', e));

    const userRows = await tx.select().from(users).where(eq(users.id, userId)).for('update');
    if (userRows.length > 0) {
      const user = userRows[0];
      await tx.update(users)
        .set({ ltv: (user.ltv || 0) + amountPaid, sessionsCount: (user.sessionsCount || 0) + balance.totalSessions })
        .where(eq(users.id, userId));
    }
  });

  if (balanceUpdated) {
    emitAdminUpdate('PAYMENT_RECEIVED', `Оплата пакета (${serviceName}): ${amountPaid} ₽`);
    emitAdminUpdate('CLIENT_UPDATE', `Пополнен баланс клиента #${userId}`);

    try {
      const userRows = await db.select().from(users).where(eq(users.id, userId));
      const user = userRows[0];
      const settingsRow = await db.select().from(kvStore).where(eq(kvStore.key, 'settings'));
      const settings = (settingsRow[0]?.value as any) || {};

      if (settings.notifyOnNewBooking) {
        const adminMsg = `<b>Оплата пакета сессий!</b>\nКлиент: ${user?.name || 'Клиент'}\nУслуга: ${serviceName}\nКоличество сессий: ${totalSessions}\nСумма: ${amountPaid} ₽`;
        await sendTelegramNotification(adminMsg, settings);
      }

      if (user?.telegramChatId) {
        const clientTgMsg = `✅ Ваша оплата получена!\nПакет <b>${serviceName}</b> на ${totalSessions} сессий успешно зачислен на ваш баланс.\n\nЗаписаться на консультацию можно в любое время в Личном кабинете по кнопке «Записаться по абонементу».`;
        await sendTelegramToClient(user.telegramChatId, clientTgMsg, settings);
      }

      if (user?.email) {
        const platformUrl = env.FRONTEND_URL || 'https://psychology-crm.web.app';
        const emailHtml = `
          <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; color: #333;">
            <h2 style="color: #2F3640;">Здравствуйте, ${user.name || 'Клиент'}!</h2>
            <p>Оплата успешно получена. Пакет <strong>${serviceName}</strong> (${totalSessions} сессий) зачислен на ваш баланс.</p>
            <div style="background: #ECFDF5; border: 1px solid #A7F3D0; border-radius: 12px; padding: 16px; margin: 20px 0;">
              <h4 style="margin: 0 0 8px 0; color: #065F46; font-size: 15px;">Доступно сессий: ${totalSessions}</h4>
              <p style="margin: 0; font-size: 14px; color: #047857;">Вы можете выбрать удобную дату и время для каждой консультации в своем личном кабинете без повторной оплаты.</p>
            </div>
            <a href="${platformUrl}/profile/balance" style="display: inline-block; background-color: #2D3748; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: bold;">Перейти в личный кабинет</a>
          </div>
        `;
        await EmailService.sendEmail(user.email, `Пакет сессий зачислен: ${serviceName}`, emailHtml).catch(console.error);
      }
    } catch (notifErr) {
      console.error('Error sending package payment notifications:', notifErr);
    }
  }

  return true;
}
