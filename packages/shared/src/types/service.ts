
import { z } from 'zod';
import { ScheduleRule } from './booking.js';

export interface ServicePackage {
  id?: string;
  serviceId?: string;
  title?: string | null;
  packageSize: number;
  discountPercent: number;
  validityDays?: number | null;
}

export interface ServiceItem {
  id: string;
  title: string;
  type: string;
  category: 'therapy' | 'specialists' | string;
  format?: 'individual' | 'group';
  maxCapacity?: number;
  preSessionInfo?: 'none' | 'optional' | 'required';
  preSessionPrompt?: string;
  durationMinutes: number;
  bufferMinutes?: number;
  price: number;
  currency: string;
  description: string;
  forWhom: string;
  active: boolean;
  badge?: string;
  academicHours?: number;
  scheduleRules?: ScheduleRule[];
  packages?: ServicePackage[];
}

export const UpdateServicesSchema = z.array(z.object({
  id: z.string().optional(),
  title: z.string(),
  type: z.string().optional(),
  category: z.string().optional(),
  format: z.string().nullable().optional(),
  maxCapacity: z.number().nullable().optional(),
  preSessionInfo: z.string().nullable().optional(),
  preSessionPrompt: z.string().nullable().optional(),
  durationMinutes: z.number().optional(),
  price: z.number(),
  currency: z.string().optional(),
  description: z.string().nullable().optional(),
  forWhom: z.string().nullable().optional(),
  active: z.boolean().optional(),
  bufferMinutes: z.number().optional(),
  badge: z.string().nullable().optional(),
  academicHours: z.number().nullable().optional(),
  scheduleRules: z.any().optional(),
  packages: z.array(z.object({
    id: z.string().optional(),
    serviceId: z.string().optional(),
    title: z.string().nullable().optional(),
    packageSize: z.number().optional(),
    sessionsCount: z.number().optional(),
    discountPercent: z.number().optional(),
    validityDays: z.number().nullable().optional()
  }).passthrough()).nullable().optional()
}).passthrough());
