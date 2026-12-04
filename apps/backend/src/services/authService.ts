import { db } from '@psychology-crm/db';
import { users, otpCodes } from '@psychology-crm/db';
import { eq } from 'drizzle-orm';
import crypto from 'crypto';
import {  UserRole  } from "@psychology-crm/shared";

export class AuthService {
  static async createOTP(email: string, code: string, expiresAt: number) {
    const normalizedEmail = email.toLowerCase();
    const expirationDate = new Date(expiresAt);
    await db.insert(otpCodes)
      .values({ email: normalizedEmail, code, expiresAt: expirationDate })
      .onConflictDoUpdate({
        target: otpCodes.email,
        set: { code, expiresAt: expirationDate }
      });
  }

  static async verifyOTP(email: string, code: string) {
    const normalizedEmail = email.toLowerCase();
    const otpRows = await db.select().from(otpCodes).where(eq(otpCodes.email, normalizedEmail));
    
    if (otpRows.length === 0) {
      return { success: false };
    }
    
    const otpData = otpRows[0];
    if (Date.now() > otpData.expiresAt.getTime() || otpData.code !== code) {
      return { success: false };
    }
    
    await db.delete(otpCodes).where(eq(otpCodes.email, normalizedEmail));
    
    const existingUser = await db.select().from(users).where(eq(users.email, normalizedEmail));
    let client;
    
    if (existingUser.length > 0) {
      client = existingUser[0];
    } else {
      const uid = 'client-' + crypto.randomUUID();
      const newUser = await db.insert(users).values({
        uid,
        email: normalizedEmail,
        name: 'Новый клиент',
        phone: '',
        role: UserRole.CLIENT,
      }).returning();
      client = newUser[0];
    }
    
    return { success: true, client };
  }
}
