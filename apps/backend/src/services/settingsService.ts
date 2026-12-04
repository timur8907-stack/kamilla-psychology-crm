import { db } from '@psychology-crm/db';
import { systemSettings } from '@psychology-crm/db';
import { encrypt, decrypt } from '../utils/crypto.js';
import { eq } from 'drizzle-orm';

export class SettingsService {
  static async getSettings() {
    const records = await db.select().from(systemSettings);
    let record = records[0];
    
    if (!record) {
      const [newRecord] = await db.insert(systemSettings).values({ id: 'singleton' }).returning();
      record = newRecord;
    }
    
    // Decrypt and return (but mask for frontend)
    let emailConfigMasked = null;
    if (record.emailConfig) {
      emailConfigMasked = { ...record.emailConfig, password: record.emailConfig.password ? '[УСТАНОВЛЕН]' : '' };
    }

    return {
      geminiApiKey: record.geminiApiKey ? '[УСТАНОВЛЕН]' : '',
      telegramBotToken: record.telegramBotToken ? '[УСТАНОВЛЕН]' : '',
      telegramChatId: record.telegramChatId ? '[УСТАНОВЛЕН]' : '',
      emailConfig: emailConfigMasked
    };
  }

  static async getRawSettings() {
    const records = await db.select().from(systemSettings);
    const record = records[0];
    if (!record) return null;
    
    let emailConfigRaw = null;
    if (record.emailConfig) {
       emailConfigRaw = {
         ...record.emailConfig,
         password: record.emailConfig.password ? decrypt(record.emailConfig.password) : undefined
       };
    }

    return {
      geminiApiKey: decrypt(record.geminiApiKey || ''),
      telegramBotToken: decrypt(record.telegramBotToken || ''),
      telegramChatId: decrypt(record.telegramChatId || ''),
      emailConfig: emailConfigRaw
    };
  }

  static async updateSettings(data: { geminiApiKey?: string, telegramBotToken?: string, telegramChatId?: string, emailConfig?: any }) {
    const records = await db.select().from(systemSettings);
    let record = records[0];
    if (!record) {
      const [newRecord] = await db.insert(systemSettings).values({ id: 'singleton' }).returning();
      record = newRecord;
    }

    const updates: Partial<typeof record> = {};
    if (data.geminiApiKey && data.geminiApiKey !== '[УСТАНОВЛЕН]') updates.geminiApiKey = encrypt(data.geminiApiKey);
    if (data.telegramBotToken && data.telegramBotToken !== '[УСТАНОВЛЕН]') updates.telegramBotToken = encrypt(data.telegramBotToken);
    if (data.telegramChatId && data.telegramChatId !== '[УСТАНОВЛЕН]') updates.telegramChatId = encrypt(data.telegramChatId);
    
    if (data.emailConfig) {
      const newEmailConfig = { ...data.emailConfig };
      if (newEmailConfig.password === '[УСТАНОВЛЕН]') {
         newEmailConfig.password = record.emailConfig?.password;
      } else if (newEmailConfig.password) {
         newEmailConfig.password = encrypt(newEmailConfig.password);
      }
      updates.emailConfig = newEmailConfig;
    }

    if (Object.keys(updates).length > 0) {
      await db.update(systemSettings).set(updates).where(eq(systemSettings.id, 'singleton'));
    }
    
    return this.getSettings();
  }
}
