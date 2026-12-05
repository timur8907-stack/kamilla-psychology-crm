import { db } from '@psychology-crm/db';
import { kvStore } from '@psychology-crm/db';
import { eq } from 'drizzle-orm';

async function run() {
  const row = await db.select().from(kvStore).where(eq(kvStore.key, 'cmsContent'));
  if (row.length) {
    const data = row[0].value as any;
    if (data.home && data.home.aboutBullets) {
      if (!data.about) data.about = {};
      data.about.aboutBullets = data.home.aboutBullets;
      delete data.home.aboutBullets;
      delete data.home.aboutShortText;
      delete data.home.aboutCtaText;
      
      await db.update(kvStore).set({ value: data }).where(eq(kvStore.key, 'cmsContent'));

    } else { 

    }
  } else {

  }
  process.exit(0);
}

run();
