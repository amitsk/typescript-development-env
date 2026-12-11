import { createUser, databasePath, findUser, listUsers, openDatabase } from './database.js';

const db = openDatabase(databasePath());
try {
  if (!findUser(db, 'alice@example.com')) {
    createUser(db, 'Alice', 'alice@example.com');
  }
  console.log(JSON.stringify(listUsers(db), null, 2));
} finally {
  db.close();
}
