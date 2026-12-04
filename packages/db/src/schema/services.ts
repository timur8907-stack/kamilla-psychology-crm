import { integer, pgTable, text, boolean, jsonb, uniqueIndex } from 'drizzle-orm/pg-core';
import { users } from './users.js';

export type ScheduleRule = {
  id: string;
  rrule: string;
  startTime: string;
  endTime: string;
  slotDuration: number;
  slotInterval: number;
  timezone: string;
  exdates?: string[];
};

export const services = pgTable('services', {
  id: text('id').primaryKey(),
  title: text('title').notNull(),
  type: text('type').notNull(),
  category: text('category').default('therapy').notNull(),
  format: text('format').default('individual').notNull(),
  maxCapacity: integer('max_capacity'),
  preSessionInfo: text('pre_session_info').default('none').notNull(),
  preSessionPrompt: text('pre_session_prompt'),
  durationMinutes: integer('duration_minutes').notNull(),
  bufferMinutes: integer('buffer_minutes').default(0).notNull(),
  price: integer('price').notNull(),
  currency: text('currency').default('RUB').notNull(),
  description: text('description').notNull(),
  forWhom: text('for_whom').notNull(),
  active: boolean('active').default(true).notNull(),
  badge: text('badge'),
  scheduleRules: jsonb('schedule_rules').$type<ScheduleRule[]>().default([]).notNull(),
  academicHours: integer('academic_hours').default(0).notNull(),
});

export const servicePackages = pgTable('service_packages', {
  id: text('id').primaryKey(),
  serviceId: text('service_id').references(() => services.id).notNull(),
  title: text('title'),
  packageSize: integer('package_size').notNull(),
  discountPercent: integer('discount_percent').notNull(),
  validityDays: integer('validity_days'),
});

export const clientCustomPrices = pgTable('client_custom_prices', {
  id: text('id').primaryKey(),
  userId: integer('user_id').references(() => users.id).notNull(),
  serviceId: text('service_id').references(() => services.id).notNull(),
  customPrice: integer('custom_price').notNull(),
}, (table) => [
  uniqueIndex('unique_client_service_price_idx').on(table.userId, table.serviceId)
]);
