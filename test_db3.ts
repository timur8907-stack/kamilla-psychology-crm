import { db, services, kvStore } from '@psychology-crm/db';
async function run() {
  const allServices = await db.select().from(services);
  console.log('Services from DB:', JSON.stringify(allServices, null, 2));

  const settings = await db.select().from(kvStore).where(require('drizzle-orm').eq(kvStore.key, 'settings'));
  console.log('Settings:', JSON.stringify(settings, null, 2));
  process.exit(0);
}
run();
