import { relations } from 'drizzle-orm';
import { users, clientCertificates, clientFiles } from './users.js';
import { services, servicePackages } from './services.js';
import { courses, enrollments } from './courses.js';
import { bookings, feedbacks } from './bookings.js';
import { clientBalances, balanceTransactions } from './finances.js';

export const servicesRelations = relations(services, ({ many }) => ({
  packages: many(servicePackages),
}));

export const servicePackagesRelations = relations(servicePackages, ({ one }) => ({
  service: one(services, {
    fields: [servicePackages.serviceId],
    references: [services.id],
  }),
}));

export const usersRelations = relations(users, ({ many }) => ({
  bookings: many(bookings),
  enrollments: many(enrollments),
  certificates: many(clientCertificates),
  balances: many(clientBalances),
  balanceTransactions: many(balanceTransactions),
  clientFiles: many(clientFiles),
}));

export const coursesRelations = relations(courses, ({ many }) => ({
  enrollments: many(enrollments),
}));

export const enrollmentsRelations = relations(enrollments, ({ one }) => ({
  user: one(users, {
    fields: [enrollments.userId],
    references: [users.id],
  }),
  course: one(courses, {
    fields: [enrollments.courseId],
    references: [courses.id],
  }),
}));

export const bookingsRelations = relations(bookings, ({ one, many }) => ({
  feedbacks: many(feedbacks),
  user: one(users, {
    fields: [bookings.userId],
    references: [users.id],
  }),
}));

export const feedbacksRelations = relations(feedbacks, ({ one }) => ({
  booking: one(bookings, {
    fields: [feedbacks.bookingId],
    references: [bookings.id],
  }),
}));

export const clientFilesRelations = relations(clientFiles, ({ one }) => ({
  user: one(users, {
    fields: [clientFiles.userId],
    references: [users.id],
  }),
}));
