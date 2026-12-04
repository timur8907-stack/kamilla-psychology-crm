
import { z } from 'zod';

export const PaginationQuerySchema = z.object({
  page: z.string().optional().transform(val => (val ? parseInt(val, 10) : 1)),
  pageSize: z.string().optional().transform(val => (val ? parseInt(val, 10) : 20)),
});

export const SearchQuerySchema = PaginationQuerySchema.extend({
  search: z.string().optional()
});
