import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchWrapper, authHeaders } from '@/src/shared/api/config';

export const useIntegrationsSettings = () => {
  return useQuery({
    queryKey: ['admin-integrations'],
    queryFn: async () => {
      const res = await fetchWrapper('/api/settings', {
        headers: authHeaders()
      });
      if (!res.ok) throw new Error('Failed to fetch settings');
      const data = await res.json();
      return data.data;
    }
  });
};

export const useUpdateIntegrationsSettings = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (settings: { geminiApiKey?: string, telegramBotToken?: string, telegramChatId?: string, emailConfig?: any }) => {
      const res = await fetchWrapper('/api/settings', {
        method: 'POST',
        headers: { ...authHeaders(), 'Content-Type': 'application/json' },
        body: JSON.stringify(settings)
      });
      if (!res.ok) throw new Error('Failed to update settings');
      const data = await res.json();
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-integrations'] });
    }
  });
};
