import fs from 'node:fs';
import path from 'node:path';
import Database from 'better-sqlite3';
import { fileURLToPath } from 'node:url';

const serverDirectory = path.dirname(fileURLToPath(import.meta.url));
const projectDirectory = path.resolve(serverDirectory, '..');

export function getDatabasePath() {
  return process.env.DATABASE_PATH || path.join(projectDirectory, 'database', 'studyswap.sqlite');
}

export function openDatabase(databasePath = getDatabasePath()) {
  fs.mkdirSync(path.dirname(databasePath), { recursive: true });
  const db = new Database(databasePath);
  db.pragma('foreign_keys = ON');
  db.pragma('busy_timeout = 5000');
  db.exec(fs.readFileSync(path.join(projectDirectory, 'database', 'schema.sql'), 'utf8'));
  return db;
}

export function seedDatabase(db) {
  const seedSql = fs.readFileSync(path.join(projectDirectory, 'database', 'seed.sql'), 'utf8');
  db.exec(seedSql);
}
