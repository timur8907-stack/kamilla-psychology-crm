import { pgTable, text, jsonb } from 'drizzle-orm/pg-core';

export const kvStore = pgTable('kv_store', {
  key: text('key').primaryKey(),
  value: jsonb('value').notNull(),
});

export const systemSettings = pgTable('system_settings', {
  id: text('id').primaryKey(),
  geminiApiKey: text('gemini_api_key'),
  telegramBotToken: text('telegram_bot_token'),
  telegramChatId: text('telegram_chat_id'),
  emailConfig: jsonb('email_config').$type<{
    host?: string;
    port?: number;
    user?: string;
    password?: string;
    senderName?: string;
    senderEmail?: string;
  }>(),
});
