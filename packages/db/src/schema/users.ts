import { integer, pgTable, serial, text, timestamp, boolean, jsonb, index } from 'drizzle-orm/pg-core';
import { UserRole } from "@psychology-crm/shared";

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  name: text('name').notNull(),
  phone: text('phone'),
  telegramChatId: text('telegram_chat_id'),
  telegramUsername: text('telegram_username'),
  role: text('role').default(UserRole.CLIENT).notNull(),
  isGuest: boolean('is_guest').default(false),
  sessionsCount: integer('sessions_count').default(0),
  ltv: integer('ltv').default(0),
  notes: jsonb('notes').$type<Record<string, any>>().default({}),
  tags: jsonb('tags').$type<string[]>().default([]),
  accumulatedHours: integer('accumulated_hours').default(0),
  createdAt: timestamp('created_at').defaultNow(),
}, (table) => {
  return {
    tagsIdx: index('users_tags_idx').using('gin', table.tags),
    emailIdx: index('users_email_idx').on(table.email)
  };
});

export const refreshTokens = pgTable('refresh_tokens', {
  token: text('token').primaryKey(),
  userId: integer('user_id').references(() => users.id).notNull(),
  expiresAt: timestamp('expires_at').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

export const otpCodes = pgTable('otp_codes', {
  email: text('email').primaryKey(),
  code: text('code').notNull(),
  expiresAt: timestamp('expires_at').notNull(),
});

export const clientFiles = pgTable('client_files', {
  id: text('id').primaryKey(),
  userId: integer('user_id').references(() => users.id).notNull(),
  name: text('name').notNull(),
  url: text('url').notNull(),
  size: integer('size').notNull(),
  type: text('type').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
}, (table) => [
  index('client_files_user_id_idx').on(table.userId)
]);

export const clientCertificates = pgTable('client_certificates', {
  id: text('id').primaryKey(),
  userId: integer('user_id').references(() => users.id).notNull(),
  courseNames: text('course_names').notNull(),
  date: text('date').notNull(),
  academicHours: integer('academic_hours').notNull(),
  fileUrl: text('file_url'),
}, (table) => [
  index('client_certificates_user_id_idx').on(table.userId)
]);
