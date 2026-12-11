import { databasePath, migrate, openDatabase } from './database.js';

const db = openDatabase(databasePath());
try {
  console.log(`Applied ${migrate(db)} migration(s)`);
} finally {
  db.close();
}
