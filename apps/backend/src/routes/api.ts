import { ErrorMonitoringService } from '../services/errorMonitoringService.js';
import { getSettings, updateSettings as updateIntegrationsSettings, testEmail } from '../controllers/settingsController.js';
import express from 'express';
import { handleWebhook } from '../controllers/telegramController.js';
import { submitFeedback, getUserFeedbacks, toggleFeedbackPublic } from "../controllers/feedbackController.js";
import { authenticate, authenticateClient } from '../middlewares/authMiddleware.js';
import { validate } from '../middlewares/validateMiddleware.js';
import {
  AdminLoginSchema, SendCodeSchema, VerifyCodeSchema, UpdateContentSchema, UpdateServicesSchema, UpdateCoursesSchema,
  UpdateSettingsSchema, ValidatePriceSchema, BookingCreateSchema as CreateBookingSchema, RescheduleBookingSchema,
  AddToWaitlistSchema, UpdateBookingSchema, CompleteClientCourseSchema, MergeClientProfilesSchema, UpdateClientProfileSchema, CreateClientSchema, GrantClientCourseSchema, AddClientCertificateSchema, SearchQuerySchema, PaginationQuerySchema, AdminBookingCreateSchema,
  CreateExpenseSchema
} from '@psychology-crm/shared';

import { getSlots, createBooking, getBookingCalendar } from '../controllers/bookingController.js';
import { rescheduleBooking, addToWaitlist, updateBooking } from '../controllers/bookingManagementController.js';
import { validatePrice, paymentWebhook } from '../controllers/bookingPaymentController.js';

import {
  getClientDashboard, getClientMe, completeClientCourse, mergeClientProfiles, createClient, grantClientCourse, addClientCertificate, updateClientProfile, updateClientCustomPrices, cancelClientBooking, rescheduleClientBooking, addClientFile, deleteClientFile, buyPackage
} from '../controllers/clientController.js';

import { adminLogin } from '../controllers/adminAuthController.js';
import { sendCode, verifyCode, clientPasswordLogin, forgotPassword, clientChangePassword } from '../controllers/clientAuthController.js';
import { refreshToken, logout, getMe } from '../controllers/authController.js';

import { otpRequestLimiter, otpVerifyLimiter, adminLoginLimiter, bookingLimiter } from '../middlewares/rateLimitMiddleware.js';

import { getState, checkAdmin } from '../controllers/adminStateController.js';
import { getClients, deleteClient, exportClients, addClientBalance, cancelPackage, } from '../controllers/adminClientController.js';
import { getBookings, createAdminBooking, deleteAdminBooking, getWaitlist, createBlockedTime, deleteBlockedTime, getBlockedTime } from '../controllers/adminBookingController.js';
import { updateContent, updateServices, updateCourses } from '../controllers/adminCatalogController.js';
import { updateSettings } from '../controllers/adminSettingsController.js';
import { exportFinance, getAnalytics, getExpenses, deleteExpense, addExpense } from '../controllers/adminFinanceController.js';

import {
  downloadCertificate, buyCourse
} from '../controllers/lmsController.js';

import {
  getPromocodes, createPromocode, updatePromocode, deletePromocode
} from '../controllers/promocodeController.js';

import uploadRoutes from './uploadRoutes.js';
import path from 'path';

const router = express.Router();

router.use('/upload', uploadRoutes);
// Serve uploaded files statically
router.use('/uploads', express.static(path.resolve(process.cwd(), 'uploads')));

// Public routes
router.get('/state', getState);
router.post('/telegram/webhook', handleWebhook);
router.get('/admin/check', checkAdmin);
router.get('/slots', getSlots);
router.post('/bookings/validate-price', validate(ValidatePriceSchema), validatePrice);
router.post('/bookings', bookingLimiter, validate(CreateBookingSchema), createBooking);
router.get('/bookings/:id/calendar.ics', getBookingCalendar);
router.get('/bookings/:id/calendar', getBookingCalendar);
router.get('/client/bookings/:id/calendar', getBookingCalendar);
router.patch('/bookings/:id/reschedule', validate(RescheduleBookingSchema), rescheduleBooking);
router.post('/waitlist', validate(AddToWaitlistSchema), addToWaitlist);
import { validateProdamusSignature } from '../middlewares/prodamusMiddleware.js';
router.post('/payment/webhook', validateProdamusSignature, paymentWebhook);

// Auth
router.post('/admin/login', adminLoginLimiter, validate(AdminLoginSchema), adminLogin);
router.post('/auth/client-login', clientPasswordLogin);
router.post('/auth/forgot-password', forgotPassword);
router.post('/auth/send-code', otpRequestLimiter, validate(SendCodeSchema), sendCode);
router.post('/auth/verify-code', otpVerifyLimiter, validate(VerifyCodeSchema), verifyCode);
router.post('/auth/refresh', refreshToken);
router.post('/auth/logout', logout);
router.get('/auth/me', getMe);

// Client Protected
router.get('/client/dashboard', authenticateClient, getClientDashboard);
router.get('/client/me', authenticateClient, getClientMe);
router.post('/client/change-password', authenticateClient, clientChangePassword);
router.patch('/client/bookings/:id/cancel', authenticateClient, cancelClientBooking);
router.patch('/client/bookings/:id/reschedule', authenticateClient, validate(RescheduleBookingSchema), rescheduleClientBooking);
router.post('/client/complete-course', authenticateClient, validate(CompleteClientCourseSchema), completeClientCourse);
router.get('/client/certificates/:id/download', authenticateClient, downloadCertificate);
router.post('/courses/buy', buyCourse);
router.post('/packages/buy', authenticateClient, buyPackage);

// Admin Protected
router.get('/admin/clients', authenticate, validate({ query: SearchQuerySchema }), getClients);
router.post('/admin/clients', authenticate, validate(CreateClientSchema), createClient);
router.get('/admin/clients/export', authenticate, exportClients);
router.delete('/admin/clients/:id', authenticate, deleteClient);
router.post('/admin/bookings', authenticate, validate(AdminBookingCreateSchema), createAdminBooking);
router.delete('/admin/bookings/:id', authenticate, deleteAdminBooking);
router.get('/admin/bookings', authenticate, validate({ query: PaginationQuerySchema }), getBookings);
router.post('/admin/packages/:id/cancel', authenticate, cancelPackage);
router.post('/admin/clients/:id/balances', authenticate, addClientBalance);
router.get('/admin/waitlist', authenticate, validate({ query: PaginationQuerySchema }), getWaitlist);
router.put('/content', authenticate, validate(UpdateContentSchema), updateContent);
router.put('/services', authenticate, validate(UpdateServicesSchema), updateServices);
router.put('/courses', authenticate, validate(UpdateCoursesSchema), updateCourses);
router.put('/settings', authenticate, validate(UpdateSettingsSchema), updateSettings);
router.get('/analytics', authenticate, getAnalytics);
router.get('/admin/finance/export', authenticate, exportFinance);
router.post('/expenses', authenticate, validate(CreateExpenseSchema), addExpense);
router.get('/expenses', authenticate, getExpenses);
router.delete('/expenses/:id', authenticate, deleteExpense);
router.patch('/bookings/:id', authenticate, validate(UpdateBookingSchema), updateBooking);
router.post('/blocked-time', authenticate, createBlockedTime);
router.delete('/blocked-time/:id', authenticate, deleteBlockedTime);
router.get('/blocked-time', authenticate, getBlockedTime);
router.post('/clients/merge', authenticate, validate(MergeClientProfilesSchema), mergeClientProfiles);
router.patch('/clients/:id', authenticate, validate(UpdateClientProfileSchema), updateClientProfile);
router.post('/clients/:id/courses', authenticate, validate(GrantClientCourseSchema), grantClientCourse);
router.post('/admin/clients/:id/certificates', authenticate, validate(AddClientCertificateSchema), addClientCertificate);
router.post('/admin/clients/:id/files', authenticate, addClientFile);
router.delete('/admin/clients/:id/files/:fileId', authenticate, deleteClientFile);
router.patch('/clients/:id/custom-prices', authenticate, updateClientCustomPrices);

router.get('/promocodes', authenticate, getPromocodes);
router.post('/promocodes', authenticate, createPromocode);
router.put('/promocodes/:id', authenticate, updatePromocode);
router.delete('/promocodes/:id', authenticate, deletePromocode);

import { getGoogleCalendarStatus, connectGoogleCalendar, disconnectGoogleCalendar } from '../controllers/googleCalendarController.js';

router.get('/integrations/google-calendar', authenticate, getGoogleCalendarStatus);
router.post('/integrations/google-calendar/connect', authenticate, connectGoogleCalendar);
router.post('/integrations/google-calendar/disconnect', authenticate, disconnectGoogleCalendar);

router.get('/settings', authenticate, getSettings);
router.post('/settings', authenticate, updateIntegrationsSettings);
router.post('/settings/email/test', authenticate, testEmail);

router.post('/log-error', (req, res) => {
  const { message, stack } = req.body;
  
  ErrorMonitoringService.reportError(new Error(`Frontend Error: ${message}\n${stack}`)).catch(console.error);
  res.json({ status: 'success' });
});

// Feedback Routes
router.post('/feedback/:bookingId', submitFeedback);
router.get('/admin/feedback/user/:userId', authenticate, getUserFeedbacks);
router.patch('/admin/feedback/:id/publish', authenticate, toggleFeedbackPublic);

export default router;
