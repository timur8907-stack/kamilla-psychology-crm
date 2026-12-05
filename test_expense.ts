import { db } from '@psychology-crm/db';
import { expenses } from '@psychology-crm/db';

async function main() {
  const all = await db.select().from(expenses);
  console.log(all);
}
main();
