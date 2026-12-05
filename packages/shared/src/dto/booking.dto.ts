import { z } from 'zod';

export const ScheduleRuleSchema = z.object({
  date: z.union([z.date(), z.string()]),
  time: z.string()
});

export const BookingCreateSchema = z.object({
  serviceId: z.string(),
  purchaseType: z.string(),
  slots: z.array(ScheduleRuleSchema).min(1, 'At least one slot is required'),
  name: z.string().min(1, 'Name is required'),
  surname: z.string().min(1, 'Surname is required'),
  phone: z.string().regex(/^\+?[1-9]\d{1,14}$/, 'Invalid phone number'),
  email: z.string().email('Invalid email address'),
  telegram: z.string().optional(),
  comment: z.string().optional(),
  promo: z.string().optional(),
  clientRequestText: z.string().optional(),
  clientRequestFileUrl: z.string().optional()
});

export const AdminScheduleRuleSchema = z.object({
  ruleType: z.string(),
  serviceCategory: z.string(),
  dayOfWeek: z.number().optional(),
  weekOfMonth: z.array(z.number()).optional(),
  specificDate: z.string().optional(),
  startTime: z.string(),
  endTime: z.string(),
  timezone: z.string()
});

export type BookingCreateType = z.infer<typeof BookingCreateSchema>;
export type ScheduleRuleType = z.infer<typeof ScheduleRuleSchema>;
export type AdminScheduleRuleType = z.infer<typeof AdminScheduleRuleSchema>;
