import { fetchWrapper, authHeaders, clientAuthHeaders } from '@/src/shared/api/config';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { updateContent, updateSettings, getAnalytics, addExpense, getExpenses, deleteExpense } from '../api';
import { CMSContent, AdminSettings } from '../../../shared/types';

const fetchAppState = async () => {
  const res = await fetchWrapper('/api/state');
  if (!res.ok) throw new Error('Failed to fetch state');
  return res.json();
};

export const useCmsContent = () => {
  return useQuery({
    queryKey: ['appState'],
    queryFn: fetchAppState,
    select: (data) => (data.cmsContent as CMSContent),
  });
};

export const useSettings = () => {
  return useQuery({
    queryKey: ['appState'],
    queryFn: fetchAppState,
    select: (data) => (data.settings as AdminSettings),
  });
};

export const useUpdateCmsContent = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<CMSContent>) => updateContent(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appState'] });
    },
  });
};

export const useUpdateSettings = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<AdminSettings>) => updateSettings(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appState'] });
    },
  });
};


export const useAdminAnalytics = (period?: string) => {
  return useQuery({
    queryKey: ['adminAnalytics', period],
    queryFn: () => getAnalytics(period),
    staleTime: 1000 * 60 * 5,
  });
};

export const useAddExpense = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { amount: number; category: string; date: string; description?: string }) => addExpense(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminAnalytics'] });
    },
  });
};

export const useExpenses = () => {
  return useQuery({
    queryKey: ['adminExpenses'],
    queryFn: () => getExpenses(),
  });
};

export const useDeleteExpense = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteExpense(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminExpenses'] });
      queryClient.invalidateQueries({ queryKey: ['adminAnalytics'] });
    },
  });
};
