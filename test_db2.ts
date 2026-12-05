import { db, services, scheduleRules } from '@psychology-crm/db';
async function run() {
  const allServices = await db.select().from(services);
  console.log('Services:');
  for (const s of allServices) {
    const rules = await db.select().from(scheduleRules).where(require('drizzle-orm').eq(scheduleRules.serviceId, s.id));
    console.log(`- ${s.title} (${s.id})`);
    console.log(`  Rules DB:`, JSON.stringify(rules, null, 2));
    console.log(`  Rules Service JSON:`, JSON.stringify(s.scheduleRules, null, 2));
  }
  process.exit(0);
}
run();
