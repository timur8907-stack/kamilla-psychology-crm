import { db, users } from '@psychology-crm/db';
import bcrypt from 'bcrypt';
import crypto from 'crypto';
import { eq } from 'drizzle-orm';
import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { AdminStateService } from '../services/adminStateService.js';
import { AuthService } from '../services/authService.js';
import { EmailService } from '../services/emailService.js';
export const sendCode = async (req: Request<{}, {}, { email?: string }>, res: Response) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ error: 'Email is required' });
    
    // 1. Генерируем случайный 6-значный цифровой код.
    const code = crypto.randomInt(100000, 1000000).toString();
    // 2. Сохраняем в otp_codes с expiresAt = текущее время + 10 минут
    const expiresAt = Date.now() + 10 * 60 * 1000;
    
    await AuthService.createOTP(email, code, expiresAt);
    
    const adminState = await AdminStateService.getState(false);
    const settings = adminState.settings;
    const template = settings?.otpEmailTemplate || 'Здравствуйте! Ваш код для входа на платформу: <b>{{otpCode}}</b>';
    const html = template.replace(new RegExp(`\\{\\{otpCode\\}\\}`, 'g'), code);
    
    const sent = await EmailService.sendEmail(email, "Код подтверждения для входа", html);

    if (!sent) {
      console.log('[Auth] OTP email not sent (likely missing SMTP configuration).');
    }
    
    res.json({ success: true, message: 'Code sent to email' });
  } catch (error) {
    console.error("sendCode error:", error);
    res.status(500).json({ error: 'Failed to send code' });
  }
};

export const verifyCode = async (req: Request<{}, {}, { email?: string; code?: string }>, res: Response) => {
  try {
    const { email, code } = req.body;
    if (!email || !code) return res.status(400).json({ error: 'Email and code are required' });
    
    const result = await AuthService.verifyOTP(email, code);
    
    if (!result.success || !result.client) {
      return res.status(401).json({ error: 'Invalid or expired code' });
    }
    
    const token = jwt.sign(
      { clientId: result.client.id, role: 'client' },
      env.JWT_SECRET,
      { expiresIn: '7d' }
    );
    
    res.cookie('clientToken', token, { httpOnly: true, secure: true, sameSite: 'none', partitioned: true, path: '/', maxAge: 7 * 24 * 3600000 });
    res.json({ success: true, token });
  } catch (error) {
    res.status(500).json({ error: 'Verification failed' });
  }
};
export const clientPasswordLogin = async (req: Request<{}, {}, { email?: string; password?: string }>, res: Response) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Пожалуйста, введите Email и пароль' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const userRows = await db.select().from(users).where(eq(users.email, normalizedEmail));

    if (userRows.length === 0) {
      return res.status(401).json({ error: 'Пользователь с таким Email не найден. Запишитесь на услугу или запросите код на email.' });
    }

    const user = userRows[0];
    const notes = (user.notes as any) || {};
    let isPasswordValid = false;

    if (notes.passwordHash) {
      isPasswordValid = await bcrypt.compare(password, notes.passwordHash);
    } else if (notes.initialPassword && notes.initialPassword === password) {
      isPasswordValid = true;
      // Upgrade to bcrypt hash
      const newHash = await bcrypt.hash(password, 10);
      await db.update(users).set({ notes: { ...notes, passwordHash: newHash } }).where(eq(users.id, user.id));
    }

    if (!isPasswordValid) {
      return res.status(401).json({ error: 'Неверный пароль. Воспользуйтесь ссылкой «Забыли пароль?» или запросите код.' });
    }

    const token = jwt.sign(
      { clientId: user.id, role: 'client' },
      env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.cookie('clientToken', token, { httpOnly: true, secure: true, sameSite: 'none', partitioned: true, path: '/', maxAge: 7 * 24 * 3600000 });
    res.json({
      success: true,
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
      }
    });
  } catch (error) {
    console.error('clientPasswordLogin error:', error);
    res.status(500).json({ error: 'Ошибка авторизации' });
  }
};

export const forgotPassword = async (req: Request<{}, {}, { email?: string }>, res: Response) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ error: 'Укажите ваш Email' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const userRows = await db.select().from(users).where(eq(users.email, normalizedEmail));

    if (userRows.length === 0) {
      // For security, respond success even if not found to prevent user enumeration, but with a helpful hint
      return res.json({ success: true, message: 'Если аккаунт зарегистрирован, новый пароль отправлен на указанную почту.' });
    }

    const user = userRows[0];
    const newTempPassword = `Kamilla-${Math.floor(1000 + Math.random() * 9000)}`;
    const newHash = await bcrypt.hash(newTempPassword, 10);

    const notes = (user.notes as any) || {};
    await db.update(users).set({
      notes: {
        ...notes,
        passwordHash: newHash,
        initialPassword: newTempPassword,
        passwordResetAt: new Date().toISOString()
      }
    }).where(eq(users.id, user.id));

    // Send email with new password
    const html = `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; color: #333; line-height: 1.6;">
        <h2 style="color: #2F3640;">Восстановление доступа в личный кабинет</h2>
        <p>Здравствуйте, <b>${user.name || 'клиент'}</b>!</p>
        <p>Вы запросили сброс пароля на платформе психолога Камиллы Мевлютовой.</p>
        <div style="background: #F4F6F8; border-radius: 12px; padding: 20px; margin: 20px 0; border: 1px solid #E1E8ED;">
          <p style="margin: 0 0 8px 0; font-size: 14px; color: #555;">Ваш новый временный пароль для входа:</p>
          <p style="margin: 0; font-size: 22px; font-weight: bold; color: #5D5FEF; font-family: monospace; letter-spacing: 1px;">${newTempPassword}</p>
        </div>
        <p style="font-size: 13px; color: #666;">После входа вы можете в любой момент изменить пароль на свой собственный в настройках личного кабинета.</p>
      </div>
    `;

    await EmailService.sendEmail(normalizedEmail, 'Восстановление пароля в личный кабинет', html);

    res.json({ success: true, message: 'Новый пароль отправлен на вашу почту.' });
  } catch (error) {
    console.error('forgotPassword error:', error);
    res.status(500).json({ error: 'Не удалось отправить пароль' });
  }
};

export const clientChangePassword = async (req: Request, res: Response) => {
  try {
    const clientId = (req as any).clientId;
    const { oldPassword, newPassword } = req.body;

    if (!clientId) {
      return res.status(401).json({ error: 'Необходима авторизация' });
    }

    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({ error: 'Новый пароль должен содержать не менее 6 символов' });
    }

    const userRows = await db.select().from(users).where(eq(users.id, clientId));
    if (userRows.length === 0) {
      return res.status(404).json({ error: 'Пользователь не найден' });
    }

    const user = userRows[0];
    const notes = (user.notes as any) || {};

    // If oldPassword is provided, verify it
    if (oldPassword && notes.passwordHash) {
      const isOldValid = await bcrypt.compare(oldPassword, notes.passwordHash);
      if (!isOldValid) {
        return res.status(400).json({ error: 'Текущий пароль указан неверно' });
      }
    }

    const newHash = await bcrypt.hash(newPassword, 10);
    await db.update(users).set({
      notes: {
        ...notes,
        passwordHash: newHash,
        initialPassword: undefined,
        passwordChangedAt: new Date().toISOString()
      }
    }).where(eq(users.id, user.id));

    res.json({ success: true, message: 'Пароль успешно обновлен' });
  } catch (error) {
    console.error('clientChangePassword error:', error);
    res.status(500).json({ error: 'Ошибка обновления пароля' });
  }
};
