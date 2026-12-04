
import { z } from 'zod';

export enum UserRole {
  ADMIN = 'admin',
  CLIENT = 'client'
}

export const AdminLoginSchema = z.object({
  password: z.string().min(1, 'Password is required')
});

export const SendCodeSchema = z.object({
  email: z.string().email('Invalid email')
});

export const VerifyCodeSchema = z.object({
  email: z.string().email('Invalid email'),
  code: z.string().min(4, 'Code is required')
});
