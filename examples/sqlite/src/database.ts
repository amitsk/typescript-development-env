import { mkdirSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';

export function databasePath(env: NodeJS.ProcessEnv = process.env): string {
  const value = env.SQLITE_PATH?.trim();
  if (!value) throw new Error('Set SQLITE_PATH in .env before opening the database');
  return resolve(value);
}

export function openDatabase(path: string): DatabaseSync {
  mkdirSync(dirname(path), { recursive: true });
  return new DatabaseSync(path);
}

const defaultMigrations = fileURLToPath(new URL('../migrations/', import.meta.url));

export function migrate(db: DatabaseSync, directory = defaultMigrations): number {
  db.exec('CREATE TABLE IF NOT EXISTS schema_migrations (name TEXT PRIMARY KEY) STRICT');
  const applied = db.prepare('SELECT name FROM schema_migrations WHERE name = ?');
  const record = db.prepare('INSERT INTO schema_migrations (name) VALUES (?)');
  let count = 0;

  for (const name of readdirSync(directory)
    .filter((file) => file.endsWith('.sql'))
    .sort()) {
    if (applied.get(name)) continue;
    const sql = readFileSync(join(directory, name), 'utf8');
    db.exec('BEGIN IMMEDIATE');
    try {
      db.exec(sql);
      record.run(name);
      db.exec('COMMIT');
      count += 1;
    } catch (error) {
      db.exec('ROLLBACK');
      throw error;
    }
  }
  return count;
}

export interface User {
  id: number;
  name: string;
  email: string;
}

// Database rows are runtime values. Check them before exposing a typed object.
function toUser(row: Record<string, unknown>): User {
  if (typeof row.id !== 'number' || typeof row.name !== 'string' || typeof row.email !== 'string') {
    throw new Error('Unexpected users table shape; check the migrations');
  }
  return { id: row.id, name: row.name, email: row.email };
}

export function findUser(db: DatabaseSync, email: string): User | undefined {
  const row = db.prepare('SELECT id, name, email FROM users WHERE email = ?').get(email);
  return row ? toUser(row) : undefined;
}

export function createUser(db: DatabaseSync, name: string, email: string): User {
  // Parameters are bound separately; user input is never interpolated into SQL.
  const result = db.prepare('INSERT INTO users (name, email) VALUES (?, ?)').run(name, email);
  return { id: Number(result.lastInsertRowid), name, email };
}

export function listUsers(db: DatabaseSync): User[] {
  return db.prepare('SELECT id, name, email FROM users ORDER BY id').all().map(toUser);
}
