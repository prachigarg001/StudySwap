import { openDatabase, seedDatabase } from './db.js';

const db = openDatabase();
try {
  seedDatabase(db);
  console.log('StudySwap database schema is ready and the three starter sessions are seeded.');
} finally {
  db.close();
}
