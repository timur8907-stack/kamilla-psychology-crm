import { fetchWrapper, authHeaders, clientAuthHeaders } from '@/src/shared/api/config';
import { CourseItem } from '../model/types';

export const updateCourses = async (courses: CourseItem[]) => {
  const res = await fetchWrapper('/api/admin/courses', {
    method: 'POST',
    headers: { ...authHeaders(), 'Content-Type': 'application/json' },
    body: JSON.stringify(courses)
  });
  if (!res.ok) throw new Error('Failed to update courses');
  return res.json();
};

export const buyCourse = async (courseId: string, email?: string, name?: string, phone?: string, promo?: string) => {
  const res = await fetchWrapper('/api/courses/buy', {
    method: 'POST',
    headers: { ...clientAuthHeaders(), 'Content-Type': 'application/json' },
    body: JSON.stringify({ courseId, email, name, phone, promo })
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Failed to buy course');
  return data;
};
