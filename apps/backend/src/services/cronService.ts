
import cron from 'node-cron';
import { db } from '@psychology-crm/db';
import { bookings, refreshTokens } from '@psychology-crm/db';
import { and, eq, lt, sql } from 'drizzle-orm';
import { BookingStatus, } from "@psychology-crm/shared";
import { EmailService } from './emailService.js';



// Run daily at 3:00 AM to clean up expired refresh tokens
cron.schedule('0 3 * * *', async () => {

  try {
    const now = new Date();
    const deletedTokens = await db.delete(refreshTokens)
      .where(lt(refreshTokens.expiresAt, now))
      .returning({ token: refreshTokens.token });
      

  } catch (err) {
    console.error('[Cron] Error running garbage collection:', err);
  }
});

export async function sendEmailNotification(to: string, template: string, context: Record<string, string>, customSubject?: string) {
  let html = template;
  for (const [key, value] of Object.entries(context)) {
    html = html.replace(new RegExp(`\\{\\{${key}\\}\\}`, 'g'), value);
  }
  
  // If template doesn't contain HTML tags, convert newlines to <br/>
  let formattedContent = html;
  if (!/<[a-z][\s\S]*>/i.test(formattedContent)) {
    formattedContent = formattedContent.replace(/\r\n|\n|\r/g, '<br/>');
  }

  const fullHtml = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #e5e7eb; border-radius: 12px; background-color: #ffffff;">
      <div style="color: #1f2937; line-height: 1.6; font-size: 15px; word-break: break-word;">${formattedContent}</div>
    </div>
  `;

  await EmailService.sendEmail(to, customSubject || "Уведомление", fullHtml);
}

export function initCronJobs() {
  // Cancel PENDING bookings older than 30 minutes every 5 minutes
  cron.schedule('*/5 * * * *', async () => {
    try {
      const thirtyMinutesAgo = new Date(Date.now() - 30 * 60 * 1000);
      
      const staleBookings = await db.select().from(bookings).where(
        and(
          eq(bookings.status, BookingStatus.PENDING),
          lt(bookings.createdAt, thirtyMinutesAgo)
        )
      );

      if (staleBookings.length > 0) {
        await db.transaction(async (tx) => {
          for (const b of staleBookings) {
            await tx.update(bookings).set({ status: BookingStatus.CANCELLED }).where(eq(bookings.id, b.id));
            if (b.promoCode) {
              await tx.execute(
                sql`UPDATE promocodes SET times_used = GREATEST(0, COALESCE(times_used, 1) - 1) WHERE LOWER(code) = LOWER(${b.promoCode})`
              );
            }
          }
        });
      }
    } catch (err) {
      console.error('[Cron] Error cancelling stale pending bookings:', err);
    }
  });

  // Run daily at 3:00 AM to clean up expired refresh tokens
  cron.schedule('0 3 * * *', async () => {

    try {
      const now = new Date();
      const deletedTokens = await db.delete(refreshTokens)
        .where(lt(refreshTokens.expiresAt, now))
        .returning({ token: refreshTokens.token });
        

    } catch (err) {
      console.error('[Cron] Error running garbage collection:', err);
    }
  });
}
