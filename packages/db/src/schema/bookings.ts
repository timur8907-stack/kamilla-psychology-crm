import { integer, pgTable, serial, text, timestamp, boolean, index, uniqueIndex } from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';
import { BookingStatus } from "@psychology-crm/shared";
import { users } from './users.js';
import { services } from './services.js';

export const bookings = pgTable('bookings', {
  id: text('id').primaryKey(),
  userId: integer('user_id').references(() => users.id),
  serviceId: text('service_id').references(() => services.id),
  clientName: text('client_name').notNull(),
  serviceName: text('service_name').notNull(),
  date: text('date').notNull(),
  time: text('time').notNull(),
  datetime: timestamp('datetime', { withTimezone: true }),
  packageId: text('package_id'),
  status: text('status').default(BookingStatus.PENDING).notNull(),
  reminderSent: boolean('reminder_sent').default(false),
  reminder24Sent: boolean('reminder24_sent').default(false),
  reminder1hSent: boolean('reminder1h_sent').default(false),
  sequence: integer('sequence').default(0).notNull(),
  rescheduleCount: integer('reschedule_count').default(0).notNull(),
  meetingUrl: text('meeting_url'),
  feedbackRequested: boolean('feedback_requested').default(false),
  clientRequestText: text('client_request_text'),
  clientRequestFileUrl: text('client_request_file_url'),
  createdAt: timestamp('created_at').defaultNow(),
  academicHoursAdded: boolean('academic_hours_added').default(false).notNull(),
  promoCode: text('promo_code'),
}, (table) => [
  uniqueIndex('unique_booking_slot_idx').on(table.date, table.time).where(sql`${table.status} != 'cancelled'`),
  index('bookings_user_id_idx').on(table.userId)
]);

export const waitlist = pgTable('waitlist', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  contact: text('contact').notNull(),
  email: text('email'),
  serviceName: text('service_name').notNull(),
  dateAdded: text('date_added').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

export const blockedTime = pgTable('blocked_time', {
  id: text('id').primaryKey(),
  type: text('type').default('single').notNull(),
  date: text('date').notNull(),
  endDate: text('end_date'),
  dayOfWeek: integer('day_of_week'),
  startTime: text('start_time').notNull(),
  endTime: text('end_time').notNull(),
  reason: text('reason'),
});

export const feedbacks = pgTable('feedbacks', {
  id: serial('id').primaryKey(),
  bookingId: text('booking_id').references(() => bookings.id).notNull(),
  rating: integer('rating').notNull(),
  comment: text('comment'),
  isPublic: boolean('is_public').default(false).notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});
