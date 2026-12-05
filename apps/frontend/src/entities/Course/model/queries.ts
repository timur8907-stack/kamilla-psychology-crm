import { fetchWrapper, authHeaders, clientAuthHeaders } from '@/src/shared/api/config';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { updateCourses } from '../api';
import { CourseItem } from './types';

const fetchAppState = async () => {
  const res = await fetchWrapper('/api/state');
  if (!res.ok) throw new Error('Failed to fetch state');
  return res.json();
};

export const useCourses = () => {
  return useQuery({
    queryKey: ['appState'],
    queryFn: fetchAppState,
    select: (data) => (data.courses as CourseItem[]) || [],
  });
};

export const useUpdateCourses = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CourseItem[]) => updateCourses(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appState'] });
    },
  });
};
