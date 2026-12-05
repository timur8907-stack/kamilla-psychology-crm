import { client } from './packages/db/dist/index.js';

async function run() {
  await client.query(`
    UPDATE services SET type = 'therapy' WHERE type = 'individual';
    UPDATE services SET type = 'family_therapy' WHERE type = 'family';
    UPDATE services SET category = 'specialists' WHERE category = 'supervision';
  `);
  console.log('Fixed!');
}
run();
