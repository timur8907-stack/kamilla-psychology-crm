import { z } from "zod";
const schema = z.object({
  page: z.string().optional().transform(val => val ? parseInt(val, 10) : 1)
});
console.log(schema.parse({}));
