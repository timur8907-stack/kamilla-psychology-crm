import { integer, pgTable, serial, text, timestamp, varchar, jsonb, index } from 'drizzle-orm/pg-core';
import { users } from './users.js';
import { services } from './services.js';
import { courses } from './courses.js';
import { bookings } from './bookings.js';

export const promocodes = pgTable('promocodes', {
  code: text('code').primaryKey(),
  discountPercent: integer('discount_percent').notNull(),
  maxDiscountAmount: integer('max_discount_amount'),
  applicableServices: jsonb('applicable_services').$type<string[]>(),
  expiresAt: timestamp('expires_at'),
  usageLimit: integer('usage_limit'),
  timesUsed: integer('times_used').default(0),
});

export const clientBalances = pgTable('client_balances', {
  id: text('id').primaryKey(),
  userId: integer('user_id').references(() => users.id).notNull(),
  serviceId: text('service_id').references(() => services.id),
  serviceName: text('service_name').notNull(),
  totalSessions: integer('total_sessions').notNull(),
  remainingSessions: integer('remaining_sessions').notNull(),
  promoCode: text('promo_code'),
}, (table) => [
  index('client_balances_user_id_idx').on(table.userId)
]);

export const balanceTransactions = pgTable('balance_transactions', {
  id: text('id').primaryKey(),
  userId: integer('user_id').references(() => users.id).notNull(),
  balanceId: text('balance_id').references(() => clientBalances.id),
  serviceId: text('service_id').references(() => services.id),
  serviceName: text('service_name').notNull(),
  amount: integer('amount').notNull(),
  type: text('type').notNull(),
  description: text('description'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const paymentAuditLogs = pgTable('payment_audit_logs', {
  id: serial('id').primaryKey(),
  orderId: text('order_id'),
  status: text('status'),
  payload: jsonb('payload').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

export const payments = pgTable('payments', {
  id: text('id').primaryKey(),
  orderId: text('order_id').unique(),
  userId: integer('user_id').references(() => users.id),
  bookingId: text('booking_id').references(() => bookings.id),
  courseId: text('course_id').references(() => courses.id),
  balanceId: text('balance_id').references(() => clientBalances.id),
  amountPaid: integer('amount_paid').notNull(),
  discountAmount: integer('discount_amount').default(0),
  promoCode: text('promo_code'),
  paymentMethod: text('payment_method').default('prodamus').notNull(),
  status: text('status').default('success').notNull(),
  description: text('description'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
}, (table) => [
  index('payments_user_id_idx').on(table.userId),
  index('payments_created_at_idx').on(table.createdAt),
]);

export const expenses = pgTable('expenses', {
  id: text('id').primaryKey(),
  amount: integer('amount').notNull(),
  category: varchar('category', { length: 255 }).notNull(),
  date: timestamp('date').defaultNow().notNull(),
  description: text('description'),
});
