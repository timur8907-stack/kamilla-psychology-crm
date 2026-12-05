import { client } from './packages/db/src/index.js';

async function run() {
  await client.exec(`
    UPDATE services SET type = 'therapy' WHERE type = 'individual';
    UPDATE services SET type = 'family_therapy' WHERE type = 'family';
    UPDATE services SET category = 'specialists' WHERE category = 'supervision';
  `);
  console.log('Fixed!');
}
run();
