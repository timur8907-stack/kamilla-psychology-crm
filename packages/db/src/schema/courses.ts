import { integer, pgTable, text, timestamp, boolean, jsonb, uniqueIndex, index } from 'drizzle-orm/pg-core';
import { users } from './users.js';

export const courses = pgTable('courses', {
  id: text('id').primaryKey(),
  title: text('title').notNull(),
  subtitle: text('subtitle').notNull(),
  type: text('type').notNull(),
  category: text('category').notNull(),
  targetAudience: text('target_audience').notNull(),
  format: text('format').notNull(),
  price: integer('price').notNull(),
  duration: text('duration').notNull(),
  description: text('description').notNull(),
  cloudLink: text('cloud_link').notNull(),
  academicHours: integer('academic_hours').notNull(),
  fileUrl: text('file_url'),
  features: jsonb('features').$type<string[]>(),
  accessDurationDays: integer('access_duration_days'),
});

export const enrollments = pgTable('enrollments', {
  id: text('id').primaryKey(),
  userId: integer('user_id').references(() => users.id).notNull(),
  courseId: text('course_id').references(() => courses.id).notNull(),
  progressPercent: integer('progress_percent').default(0).notNull(),
  completedAt: timestamp('completed_at'),
  enrolledAt: timestamp('enrolled_at').defaultNow().notNull(),
  expiresAt: timestamp('expires_at'),
  isActive: boolean('is_active').default(true).notNull(),
  promoCode: text('promo_code'),
}, (table) => [
  index('enrollments_user_id_idx').on(table.userId),
  index('enrollments_course_id_idx').on(table.courseId),
  uniqueIndex('enrollments_user_course_uidx').on(table.userId, table.courseId)
]);
