import { z } from 'zod';
import * as dotenv from 'dotenv';
dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.string().default('3001'),
  JWT_SECRET: z.string().default('psy-crm-jwt-secret-dev-2026'),
  TELEGRAM_BOT_TOKEN: z.string().optional(),
  TELEGRAM_CHAT_ID: z.string().optional(),
  ZOOM_ACCOUNT_ID: z.string().optional(),
  ZOOM_CLIENT_ID: z.string().optional(),
  ZOOM_CLIENT_SECRET: z.string().optional(),
  SMTP_HOST: z.string().optional(),
  SMTP_PORT: z.string().regex(/^\d+$/).default('587'),
  SMTP_USER: z.string().optional(),
  SMTP_PASS: z.string().optional(),
  SMTP_SECURE: z.string().default('false'),
  SMTP_FROM: z.string().optional(),
  FRONTEND_URL: z.string().default('http://localhost:3000'),
  PRODAMUS_SECRET_KEY: z.string().optional(),
  ADMIN_PASSWORD_HASH: z.string().default('$2b$10$ep/03jWzQ6k4wL/E4aZ5dOH9/Q7v9.eHwGg9iC1.uYFzI5bWp2d4C'),
  SERVE_STATIC: z.string().optional(),
});

let _env: z.infer<typeof envSchema>;

try {
  _env = envSchema.parse(process.env);
} catch (error) {
  if (error instanceof z.ZodError) {
    console.error('❌ Invalid environment variables:');
    console.error(error.flatten().fieldErrors);
  } else {
    console.error('❌ Error parsing environment variables:', error);
  }
  process.exit(1);
}

export const env = _env;
