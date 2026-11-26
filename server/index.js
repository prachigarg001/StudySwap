import { createApp } from './app.js';
import { openDatabase } from './db.js';

const port = Number(process.env.PORT || 3001);
const db = openDatabase();
const app = createApp(db, { serveFrontend: process.env.NODE_ENV === 'production' });
const server = app.listen(port, '127.0.0.1', () => {
  console.log(`StudySwap API listening on http://127.0.0.1:${port}`);
});

function shutDown() {
  server.close(() => {
    db.close();
    process.exit(0);
  });
}

process.on('SIGINT', shutDown);
process.on('SIGTERM', shutDown);
