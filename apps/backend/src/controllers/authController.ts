import { db, refreshTokens, users } from '@psychology-crm/db';
import { eq } from 'drizzle-orm';
import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
export const refreshToken = async (req: Request, res: Response) => {
  try {
    const token = req.cookies.refreshToken;
    if (!token) return res.status(401).json({ error: 'Refresh token required' });
    const decoded = jwt.verify(token, env.JWT_SECRET) as any;
    
    const activeToken = await db.query.refreshTokens.findFirst({
      where: eq(refreshTokens.token, token)
    });
    
    if (!activeToken || activeToken.expiresAt < new Date()) {
      return res.status(401).json({ error: 'Invalid or expired refresh token' });
    }
    
    const accessToken = jwt.sign(
      { clientId: decoded.clientId || decoded.userId, role: 'client' },
      env.JWT_SECRET,
      { expiresIn: '7d' }
    );
    
    res.cookie('clientToken', accessToken, { httpOnly: true, secure: true, sameSite: 'none', partitioned: true, path: '/', maxAge: 7 * 24 * 3600000 });
    res.json({ success: true });
  } catch (error) {
    res.status(401).json({ error: 'Invalid refresh token' });
  }
};

export const logout = async (req: Request, res: Response) => {
  try {
    const token = req.cookies.refreshToken;
    if (token) {
      await db.delete(refreshTokens).where(eq(refreshTokens.token, token));
    }
    res.clearCookie('refreshToken', { path: '/', sameSite: 'none', secure: true, partitioned: true });
    res.clearCookie('clientToken', { path: '/', sameSite: 'none', secure: true, partitioned: true });
    res.clearCookie('adminToken', { path: '/', sameSite: 'none', secure: true, partitioned: true });
    res.json({ success: true, message: 'Logged out' });
  } catch (error) {
    res.status(500).json({ error: 'Logout failed' });
  }
};
export const getMe = async (req: Request, res: Response) => {
  try {
    const token = req.cookies.clientToken || req.headers.authorization?.split(' ')[1];
    if (!token) return res.json({ user: null });
    
    const decoded = jwt.verify(token, env.JWT_SECRET) as any;
    if (!decoded || !decoded.clientId) return res.json({ user: null });
    
    const user = await db.query.users.findFirst({
      where: eq(users.id, decoded.clientId)
    });
    
    if (!user) return res.json({ user: null });
    
    res.json({ user: { id: user.id, email: user.email, isGuest: user.isGuest } });
  } catch (error) {
    res.json({ user: null });
  }
};
