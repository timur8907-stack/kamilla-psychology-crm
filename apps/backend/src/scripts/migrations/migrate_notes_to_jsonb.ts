import { db } from '@psychology-crm/db';
import { sql } from 'drizzle-orm';

async function migrate() {
  try {

    
    // Check if new_notes already exists in case of re-run
    await db.execute(sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS new_notes jsonb;`);
    
    // Update the new column. 
    // If it's valid JSON, cast it. Otherwise, put it in {"text": "..."}.
    await db.execute(sql`
      UPDATE users SET new_notes = 
        CASE 
          WHEN notes IS NULL OR notes = '' THEN '{}'::jsonb
          WHEN notes LIKE '{%' THEN notes::jsonb
          ELSE jsonb_build_object('text', notes)
        END;
    `);

    // Drop the old column
    await db.execute(sql`ALTER TABLE users DROP COLUMN notes;`);

    // Rename the new column to 'notes'
    await db.execute(sql`ALTER TABLE users RENAME COLUMN new_notes TO notes;`);


  } catch (error) {
    console.error('Migration failed:', error);
  }
  process.exit(0);
}

migrate();
