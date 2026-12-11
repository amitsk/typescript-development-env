import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import {
  createUser,
  databasePath,
  findUser,
  listUsers,
  migrate,
  openDatabase,
} from './database.js';

const directories: string[] = [];
function tempDirectory(): string {
  const directory = mkdtempSync(join(tmpdir(), 'tutorial-sqlite-'));
  directories.push(directory);
  return directory;
}

afterEach(() => {
  for (const directory of directories.splice(0))
    rmSync(directory, { recursive: true, force: true });
});

describe('SQLite persistence', () => {
  it('requires an explicit database location', () => {
    expect(() => databasePath({})).toThrow('Set SQLITE_PATH');
    expect(() => databasePath({ SQLITE_PATH: '  ' })).toThrow('Set SQLITE_PATH');
    expect(databasePath({ SQLITE_PATH: './data/example.db' })).toBe(resolve('./data/example.db'));
  });

  it('keeps users and the migration ledger after closing and reopening', () => {
    const path = join(tempDirectory(), 'nested', 'users.db');
    let db = openDatabase(path);
    try {
      expect(migrate(db)).toBe(1);
      createUser(db, 'Alice', 'alice@example.com');
    } finally {
      db.close();
    }
    db = openDatabase(path);
    try {
      expect(migrate(db)).toBe(0);
      expect(listUsers(db)).toEqual([{ id: 1, name: 'Alice', email: 'alice@example.com' }]);
      expect(findUser(db, 'absent@example.com')).toBeUndefined();
    } finally {
      db.close();
    }
  });

  it('rejects duplicate emails and blank names without damaging existing rows', () => {
    const db = openDatabase(join(tempDirectory(), 'users.db'));
    try {
      migrate(db);
      createUser(db, 'Alice', 'alice@example.com');
      expect(() => createUser(db, 'Other', 'alice@example.com')).toThrow(/UNIQUE/);
      expect(() => createUser(db, '  ', 'blank@example.com')).toThrow(/CHECK/);
      expect(listUsers(db)).toHaveLength(1);
    } finally {
      db.close();
    }
  });

  it('stores SQL-looking input as data', () => {
    const db = openDatabase(join(tempDirectory(), 'users.db'));
    try {
      migrate(db);
      const name = "Robert'); DROP TABLE users; --";
      createUser(db, name, 'robert@example.com');
      expect(findUser(db, 'robert@example.com')?.name).toBe(name);
      expect(listUsers(db)).toHaveLength(1);
    } finally {
      db.close();
    }
  });

  it('rolls back a failed migration and allows it to be fixed and retried', () => {
    const directory = tempDirectory();
    const db = openDatabase(join(tempDirectory(), 'users.db'));
    const file = join(directory, '001_example.sql');
    try {
      writeFileSync(file, 'CREATE TABLE example (id INTEGER); INVALID SQL;');
      expect(() => migrate(db, directory)).toThrow();
      expect(
        db.prepare("SELECT name FROM sqlite_master WHERE name = 'example'").get(),
      ).toBeUndefined();
      writeFileSync(file, 'CREATE TABLE example (id INTEGER) STRICT;');
      expect(migrate(db, directory)).toBe(1);
    } finally {
      db.close();
    }
  });
});
