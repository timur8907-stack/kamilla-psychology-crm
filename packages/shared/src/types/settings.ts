
import { z } from 'zod';
import { CourseItem } from './course.js';

export interface AdminSettings {
  prodamusUrl?: string;
  prodamusSecretKey?: string;
  prodamusShopUrl: string;
  telegramBotToken?: string;
  telegramWebhookSecret?: string;
  telegramBotUsername?: string;
  telegramAdminChatId?: string;
  zoomAccountId?: string;
  zoomClientId?: string;
  zoomClientSecret?: string;
  notifyOnNewBooking: boolean;
  autoBlockSlots: boolean;
  subscriptionPrice: number;
  acquiringRate: number;
  taxRate: number;
  taxRatePercent?: number;
  taxRegime?: string;
  courses?: CourseItem[];
  emailTemplate?: string;
  feedbackEmailTemplate?: string;
  successBookingEmailTemplate?: string;
  otpEmailTemplate?: string;
  waitlistEmailTemplate?: string;
  reminder24hEmailTemplate?: string;
  reminder1hEmailTemplate?: string;
  reminder24hTelegramTemplate?: string;
  reminder1hTelegramTemplate?: string;
  rescheduleWindowHours?: number;
  certificateTargetHours?: number;
}

export const DEFAULT_ADMIN_SETTINGS_TEMPLATES = {
  emailTemplate: 'Здравствуйте, {{clientName}}!<br/><br/>Вы успешно записаны на сессию "<b>{{serviceName}}</b>": {{date}} в {{time}}.<br/><br/>Ссылка для подключения к встрече: <a href="{{zoomLink}}">{{zoomLink}}</a>',
  successBookingEmailTemplate: 'Вы успешно записаны на услугу <b>{{serviceName}}</b>. Ждем вас {{date}} в {{time}}.<br/><br/>{{accountInfo}}{{packageInfo}}',
  otpEmailTemplate: 'Здравствуйте! Ваш код для входа на платформу: <b>{{otpCode}}</b>',
  feedbackEmailTemplate: 'Здравствуйте, {{clientName}}! <br/><br/>Пожалуйста, оцените прошедшую сессию "<b>{{serviceName}}</b>". Ваше мнение очень важно для нас.<br/><br/><a href="{{feedbackLink}}">Оставить отзыв</a>',
  waitlistEmailTemplate: 'Здравствуйте, {{clientName}}! Освободилось окно на услугу <b>{{serviceName}}</b>: {{date}} в {{time}}. <br/><a href="{{magicLink}}">Записаться сейчас</a>',
  reminder24hEmailTemplate: 'Здравствуйте, {{clientName}}!\n\nНапоминаем, что ваша сессия "{{serviceName}}" состоится завтра в {{time}}.\nСсылка на подключение: {{zoomLink}}',
  reminder1hEmailTemplate: 'Здравствуйте, {{clientName}}!\n\nВаша сессия "{{serviceName}}" начнется через 1 час (в {{time}}).\nСсылка на подключение: {{zoomLink}}',
  reminder24hTelegramTemplate: 'Здравствуйте, {{clientName}}! Напоминаем о предстоящей сессии "{{serviceName}}" завтра, {{date}} в {{time}}. Ссылка: {{zoomLink}}',
  reminder1hTelegramTemplate: 'Здравствуйте, {{clientName}}! Напоминаем о предстоящей сессии "{{serviceName}}" через 1 час (в {{time}}). Ссылка: {{zoomLink}}',
  rescheduleWindowHours: 24,
  certificateTargetHours: 20,
  notifyOnNewBooking: true
} as const;

export const UpdateSettingsSchema = z.record(z.string(), z.any()).and(
  z.object({
    rescheduleWindowHours: z.number().min(0).max(168).optional(),
    certificateTargetHours: z.number().min(1).max(500).optional(),
    notifyOnNewBooking: z.boolean().optional(),
    emailTemplate: z.string().optional(),
    successBookingEmailTemplate: z.string().optional(),
    otpEmailTemplate: z.string().optional(),
    feedbackEmailTemplate: z.string().optional(),
    waitlistEmailTemplate: z.string().optional(),
    reminder24hEmailTemplate: z.string().optional(),
    reminder1hEmailTemplate: z.string().optional(),
    reminder24hTelegramTemplate: z.string().optional(),
    reminder1hTelegramTemplate: z.string().optional()
  }).passthrough()
);
