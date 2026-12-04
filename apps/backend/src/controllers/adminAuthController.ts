import bcrypt from 'bcrypt';
import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

export const adminLogin = async (req: Request<{}, {}, { password?: string }>, res: Response) => {
  const { password } = req.body;
  
  let adminPasswordHash = env.ADMIN_PASSWORD_HASH;
  
  if (!adminPasswordHash || !adminPasswordHash.startsWith('$2')) {
    if (env.NODE_ENV !== 'production') {
      // Fallback to 'admin123' hash for local development
      adminPasswordHash = '$2b$10$OHFZzegDOzPyUKwG3i5Cl.4GrrpdkOifTfcC1U5x/dyFjidItYaWm';
    } else {
      console.error('CRITICAL ERROR: ADMIN_PASSWORD_HASH is not set or invalid in production mode.');
      return res.status(500).json({ error: 'Internal server error: Admin configuration missing.' });
    }
  }

  let isValid = false;
  if (password) {
    isValid = await bcrypt.compare(password, adminPasswordHash!);
  }

  if (isValid) {
    const token = jwt.sign({ role: 'admin' }, env.JWT_SECRET, { expiresIn: '12h' });
    res.cookie('adminToken', token, { httpOnly: true, secure: true, sameSite: 'none', partitioned: true, path: '/', maxAge: 12 * 3600000 });
    res.json({ success: true, token });
  } else {
    res.status(401).json({ error: 'Invalid password' });
  }
};
