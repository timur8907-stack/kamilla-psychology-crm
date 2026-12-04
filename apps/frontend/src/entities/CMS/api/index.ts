import { fetchWrapper, authHeaders, clientAuthHeaders } from '@/src/shared/api/config';
import { CMSContent, AdminSettings } from '../../../shared/types';

export const getState = async () => {
  const res = await fetchWrapper('/api/state', { headers: authHeaders() });
  if (!res.ok) throw new Error('Failed to fetch state');
  return res.json();
};

export const updateContent = async (data: Partial<CMSContent>) => {
  const res = await fetchWrapper('/api/content', {
    method: 'PUT',
    headers: authHeaders(),
    body: JSON.stringify(data)
  });
  if (!res.ok) throw new Error(res.status === 401 ? 'Unauthorized' : 'Failed to update content');
  return res.json();
};

export const updateSettings = async (data: Partial<AdminSettings>) => {
  const res = await fetchWrapper('/api/settings', {
    method: 'PUT',
    headers: authHeaders(),
    body: JSON.stringify(data)
  });
  if (!res.ok) throw new Error(res.status === 401 ? 'Unauthorized' : 'Failed to update settings');
  return res.json();
};

export const getAnalytics = async (period?: string) => {
  const url = period ? `/api/analytics?period=${period}` : '/api/analytics';
  const res = await fetchWrapper(url, { headers: authHeaders() });
  if (!res.ok) throw new Error('Failed to fetch analytics');
  return res.json();
};

export const exportFinanceRegistry = async () => {
  const res = await fetchWrapper('/api/admin/finance/export', { headers: authHeaders() });
  if (!res.ok) throw new Error('Не удалось выгрузить финансовый реестр');
  const blob = await res.blob();
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `finance_registry_${new Date().toISOString().split('T')[0]}.csv`;
  document.body.appendChild(a);
  a.click();
  window.URL.revokeObjectURL(url);
  document.body.removeChild(a);
};

export const addExpense = async (data: { amount: number; category: string; date: string; description?: string }) => {
  const res = await fetchWrapper('/api/expenses', {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify(data)
  });
  if (!res.ok) throw new Error('Failed to add expense');
  return res.json();
};

export const getExpenses = async () => {
  const res = await fetchWrapper('/api/expenses', { headers: authHeaders() });
  if (!res.ok) throw new Error('Failed to fetch expenses');
  return res.json();
};

export const deleteExpense = async (id: string) => {
  const res = await fetchWrapper(`/api/expenses/${id}`, {
    method: 'DELETE',
    headers: authHeaders()
  });
  if (!res.ok) throw new Error('Failed to delete expense');
  return res.json();
};
