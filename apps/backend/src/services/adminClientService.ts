import { db, users, bookings, enrollments, clientBalances, clientCertificates, expenses, services, refreshTokens, clientCustomPrices, balanceTransactions, feedbacks, clientFiles } from '@psychology-crm/db';
import { eq, desc, sql, inArray } from 'drizzle-orm';
import { } from "@psychology-crm/shared";
import crypto from 'crypto';

export class AdminClientService {
  static async getClientFiles(userId: number) {
    return await db.select().from(clientFiles).where(eq(clientFiles.userId, userId)).orderBy(desc(clientFiles.createdAt));
  }

  static async addClientFile(userId: number, name: string, url: string, size: number, type: string) {
    const [file] = await db.insert(clientFiles).values({
      id: crypto.randomUUID(),
      userId,
      name,
      url,
      size,
      type
    }).returning();
    return file;
  }

  static async deleteClientFile(fileId: string) {
    await db.delete(clientFiles).where(eq(clientFiles.id, fileId));
    return { success: true };
  }
  static async getClients(page: number, pageSize: number, search?: string) {
    let query = db.select({
      id: users.id,
      name: users.name,
      phone: users.phone,
      email: users.email,
      telegramUsername: users.telegramUsername,
      createdAt: users.createdAt,
      sessionsCount: sql<number>`(SELECT COUNT(*) FROM ${bookings} WHERE ${bookings}."user_id" = ${users}."id" AND ${bookings}."status" IN ('PAID', 'COMPLETED'))`,
      ltv: sql<number>`COALESCE((SELECT SUM(${services.price}) FROM ${bookings} INNER JOIN ${services} ON ${bookings}."service_name" = ${services}."title" WHERE ${bookings}."user_id" = ${users}."id" AND ${bookings}."status" IN ('PAID', 'COMPLETED')), 0)`
    }).from(users);

    if (search) {
      query = query.where(sql`LOWER(${users.name}) LIKE LOWER(${'%' + search + '%'}) OR LOWER(${users.email}) LIKE LOWER(${'%' + search + '%'}) OR ${users.phone} LIKE ${'%' + search + '%'}`) as any;
    }

    const data = await query.orderBy(desc(users.createdAt)).limit(pageSize).offset((page - 1) * pageSize);
    const countRes = await db.select({ count: sql<number>`count(*)` }).from(users);
    const total = Number(countRes[0].count);

    const fullData = await Promise.all(data.map(async (client) => {
      const activePackages = await db.select().from(clientBalances).where(eq(clientBalances.userId, client.id));
      const clientBookings = await db.select().from(bookings).where(eq(bookings.userId, client.id)).orderBy(desc(bookings.createdAt)).limit(10);
      const certificates = await db.select().from(clientCertificates).where(eq(clientCertificates.userId, client.id)).orderBy(desc(clientCertificates.id));
      const files = await db.select().from(clientFiles).where(eq(clientFiles.userId, client.id)).orderBy(desc(clientFiles.createdAt));
      return {
        ...client,
        activePackages,
        bookings: clientBookings,
        certificates,
        files
      };
    }));

    return {
      data: fullData,
      total,
      page,
      pageSize
    };
  }

  static async deleteClient(id: number) {
    const userBookings = await db.select({ id: bookings.id }).from(bookings).where(eq(bookings.userId, id));
    const bookingIds = userBookings.map(b => b.id);
    if (bookingIds.length > 0) {
      await db.delete(feedbacks).where(inArray(feedbacks.bookingId, bookingIds));
    }

    await db.delete(refreshTokens).where(eq(refreshTokens.userId, id));
    await db.delete(clientCustomPrices).where(eq(clientCustomPrices.userId, id));
    await db.delete(balanceTransactions).where(eq(balanceTransactions.userId, id));
    
    await db.delete(bookings).where(eq(bookings.userId, id));
    await db.delete(enrollments).where(eq(enrollments.userId, id));
    await db.delete(clientBalances).where(eq(clientBalances.userId, id));
    await db.delete(clientCertificates).where(eq(clientCertificates.userId, id));
    await db.delete(clientFiles).where(eq(clientFiles.userId, id));
    await db.delete(users).where(eq(users.id, id));
    return { success: true };
  }

  static async addClientBalance(userId: number, serviceName: string, count: number) {
    const serviceRows = await db.select().from(services).where(eq(services.title, serviceName)).limit(1);
    const serviceId = serviceRows.length > 0 ? serviceRows[0].id : null;

    const existing = await db.select().from(clientBalances)
      .where(sql`${clientBalances.userId} = ${userId} AND ${clientBalances.serviceName} = ${serviceName}`)
      .limit(1);

    if (existing.length > 0) {
      await db.update(clientBalances)
        .set({ 
          totalSessions: existing[0].totalSessions + count,
          remainingSessions: existing[0].remainingSessions + count
        })
        .where(eq(clientBalances.id, existing[0].id));
    } else {
      await db.insert(clientBalances).values({
        id: crypto.randomUUID(),
        userId,
        serviceId,
        serviceName,
        totalSessions: count,
        remainingSessions: count,
      });
    }
  }

  static async cancelPackage(packageId: string, amountRefunded: number) {
    await db.delete(clientBalances).where(eq(clientBalances.id, packageId));
    if (amountRefunded > 0) {
      await db.insert(expenses).values({
        id: crypto.randomUUID(),
        amount: amountRefunded,
        category: 'Возврат',
        date: new Date(),
        description: `Возврат средств за пакет услуг`
      });
    }
  }

  static async addAdminClientCertificate(data: any) {
    return await db.insert(clientCertificates).values(data);
  }
}
