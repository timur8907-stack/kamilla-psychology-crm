import { db } from '@psychology-crm/db';
import { services, courses, promocodes, kvStore } from '@psychology-crm/db';
import fs from 'fs';
import path from 'path';

async function seed() {

  const dataPath = path.join(process.cwd(), 'data.json');
  if (!fs.existsSync(dataPath)) {

    return;
  }
  
  const rawData = fs.readFileSync(dataPath, 'utf-8');
  const data = JSON.parse(rawData);


  if (data.settings) {
    await db.insert(kvStore).values({
      key: 'settings',
      value: data.settings,
    }).onConflictDoUpdate({ target: kvStore.key, set: { value: data.settings } });
  }

  if (data.cmsContent) {
    await db.insert(kvStore).values({
      key: 'cmsContent',
      value: data.cmsContent,
    }).onConflictDoUpdate({ target: kvStore.key, set: { value: data.cmsContent } });
  }




  if (data.services && data.services.length > 0) {
    for (const s of data.services) {
      await db.insert(services).values({
        id: s.id,
        title: s.title,
        type: s.type,
        durationMinutes: s.durationMinutes,
        price: s.price,
        currency: s.currency,
        description: s.description,
        forWhom: s.forWhom,
        active: s.active,
        badge: s.badge || null,
      }).onConflictDoNothing();
    }
  }


  if (data.courses && data.courses.length > 0) {
    for (const c of data.courses) {
      await db.insert(courses).values({
        id: c.id,
        title: c.title,
        subtitle: c.subtitle,
        type: c.type,
        category: c.category,
        targetAudience: c.targetAudience,
        format: c.format,
        price: c.price,
        duration: c.duration,
        description: c.description,
        cloudLink: c.cloudLink,
        academicHours: c.academicHours,
        features: c.features,
      }).onConflictDoNothing();
    }
  }


  await db.insert(promocodes).values({
    code: 'sale10',
    discountPercent: 10,
  }).onConflictDoNothing();


  process.exit(0);
}

seed().catch(console.error);
