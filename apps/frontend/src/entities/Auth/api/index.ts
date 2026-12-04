import { fetchWrapper, authHeaders, clientAuthHeaders } from '@/src/shared/api/config';

export const clientPasswordLogin = async (email: string, password: string) => {
  const res = await fetchWrapper('/api/auth/client-login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Ошибка входа');
  return data;
};

export const clientForgotPassword = async (email: string) => {
  const res = await fetchWrapper('/api/auth/forgot-password', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email })
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Не удалось сбросить пароль');
  return data;
};

export const clientChangePassword = async (newPassword: string, oldPassword?: string) => {
  const res = await fetchWrapper('/api/client/change-password', {
    method: 'POST',
    headers: { ...clientAuthHeaders(), 'Content-Type': 'application/json' },
    body: JSON.stringify({ newPassword, oldPassword })
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Не удалось изменить пароль');
  return data;
};

export const clientSendCode = async (email: string) => {
  const res = await fetchWrapper('/api/auth/send-code', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email })
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to send code');
  return data;
};

export const clientVerifyCode = async (email: string, code: string) => {
  const res = await fetchWrapper('/api/auth/verify-code', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, code })
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Invalid code');
  return data;
};

export const adminLogin = async (password: string) => {
  const res = await fetchWrapper('/api/admin/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password })
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Login failed');
  return data;
};
