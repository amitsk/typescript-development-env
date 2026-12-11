# Chapter 11: Database Libraries

[← Previous: Full-Stack with TanStack Start](./10-tanstack-start.md) | [Back to README](./README.md) | [Next: Logging →](./12-logging.md)

---

Storing users in a JavaScript array works great right up until your server restarts and everyone's account vanishes into thin air. Real apps need a database — and in TypeScript, you want your database queries to be just as type-safe as the rest of your code.

## Hands-On: Persist Users in SQLite

Complete the [browser capstone](./15-putting-it-together.md) first. This backend exercise uses a local SQLite file, so you do not need a cloud account, Docker, or PostgreSQL. It uses Node’s built-in `node:sqlite` module with Node 22.18+ or 24; Node 22 may print an experimental-feature warning. This synchronous API keeps the exercise small; evaluate concurrency and latency before using it in a busy service. See [Node’s SQLite reference](https://nodejs.org/api/sqlite.html).

### 1. Install and Configure

Use the [complete SQLite project](./examples/sqlite/README.md). If you have only been reading online, clone this tutorial first:

```bash
git clone https://github.com/amitsk/typescript-development-env.git
cd typescript-development-env
```

From the guide repository root, enter the example and run:

```bash
cd examples/sqlite
pnpm install --frozen-lockfile
cp .env.example .env
pnpm build
```

The `.env.example` contains `SQLITE_PATH=./data/tutorial.db`. The scripts load `.env` explicitly with Node’s `--env-file` option. The database module rejects a missing/blank path, creates its parent directory, and opens the file. Relative paths resolve from this project’s working directory. `.env` and `data/` are ignored by Git; `.env.example` is safe to commit.

### 2. Review and Apply the Migration

Open `migrations/001_create_users.sql`:

<!-- snippet: examples/sqlite/migrations/001_create_users.sql -->

```sql
CREATE TABLE users (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL CHECK (length(trim(name)) > 0),
  email TEXT NOT NULL UNIQUE
) STRICT;
```

Run the migration twice:

```bash
pnpm db:migrate
pnpm db:migrate
```

Expect `Applied 1 migration(s)` and then `Applied 0 migration(s)`. The [migration runner](./examples/sqlite/src/database.ts) sorts the SQL files, records applied filenames in `schema_migrations`, and wraps each migration and ledger entry in one transaction. If SQL fails, both changes roll back. Do not edit an already-applied migration; add the next numbered SQL file. This small runner assumes one migration process at a time and is not a replacement for a production migration tool.

### 3. Insert, Query, and Close

`src/demo.ts` uses parameterized helpers from `src/database.ts`. A `?` placeholder keeps SQL text separate from user-supplied values; adding TypeScript annotations alone would not do that.

<!-- snippet: examples/sqlite/src/demo.ts -->

```typescript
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
```

Run it twice, letting the process exit each time:

```bash
pnpm db:demo
pnpm db:demo
pnpm run ci
```

Both runs print one stored Alice record with ID 1 on a fresh database. The second run reads the existing row from disk. The example is repeatable without inserting a duplicate; the database also enforces email uniqueness if you call the insert helper directly. Email normalization and full request validation remain application concerns, as in Chapters 9 and 17. `finally` closes the database on both success and failure.

### Checkpoint

**Expected result:** One database file under `data/`, a repeatable migration command, the same stored user after reopening, and five passing persistence tests. The test suite creates temporary files and closes/deletes them after each case; it never uses your `.env` database.

**Explain it:** Why is the migration ledger committed in the same transaction as its schema change? What protects a parameterized query that a TypeScript `string` type does not?

**Try it:** Add `002_users_name_index.sql` with `CREATE INDEX users_name ON users(name);`, rebuild, and rerun `pnpm db:migrate`. Expect one new migration and no lost users.

**If stuck:** “no such table: users” means migrations have not run for this database file. A missing `.env` error means you need `cp .env.example .env` in `examples/sqlite`. An unknown `node:sqlite` module means the runtime is too old; check `node --version` in the same terminal. Rebuild after TypeScript edits. See [troubleshooting](./docs/troubleshooting.md).

<details>
<summary>Optional reference: PostgreSQL, ORMs, query builders, and DynamoDB</summary>

The remaining examples compare alternatives. They are independent sketches, not steps to run against the SQLite project above. They require the indicated driver, schema, environment, and database service.

## The Database Abstraction Spectrum

When talking to a SQL database from Node.js, you can work at three levels of abstraction:

```mermaid
flowchart LR
    Raw["Level 1: Raw SQL Driver (pg / mysql2 - Returns any)"] --> QB["Level 2: Query Builder (Kysely - Typed SQL)"]
    QB --> Drizzle["Level 3a: SQL-First ORM (Drizzle - TS Schema + SQL-like API)"]
    Drizzle --> Prisma["Level 3b: Schema-First ORM (Prisma - .prisma DSL + Generated Client)"]
```

If you write raw SQL strings with `pg`, `result.rows[0]` is typed as `any` — one typo in `SELCT * FORM usres` and your app crashes at runtime. Let's look at the type-safe alternatives.

---

## 1. Drizzle ORM — SQL-First & Lightweight

[Drizzle ORM](https://orm.drizzle.team) ([GitHub](https://github.com/drizzle-team/drizzle-orm)) lets you define your database schema in plain TypeScript and write queries that look just like SQL.

```bash
pnpm add drizzle-orm pg
pnpm add -D drizzle-kit @types/pg
```

Define your schema in `src/db/schema.ts`:

```typescript
import { pgTable, serial, varchar, timestamp } from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});
```

Connect and run type-safe CRUD queries:

```typescript
import { drizzle } from 'drizzle-orm/node-postgres';
import { eq } from 'drizzle-orm';
import { Pool } from 'pg';
import { users } from './schema.js';

const db = drizzle(new Pool({ connectionString: process.env.DATABASE_URL }));

// Inferred return type: { id: number; name: string; email: string; createdAt: Date }[]
const allUsers = await db.select().from(users);

const [newUser] = await db
  .insert(users)
  .values({ name: 'Charlie', email: 'charlie@example.com' })
  .returning();

if (!newUser) throw new Error('Insert returned no user');
await db.update(users).set({ name: 'Charles' }).where(eq(users.id, newUser.id));
```

These PostgreSQL snippets assume a running database and a `DATABASE_URL` available to the Node process. A `.env` file is not loaded merely because it exists. Install `dotenv` (`pnpm add dotenv`) and import `dotenv/config` in your database entry point, or load the environment explicitly when launching Node. Fail early if `DATABASE_URL` is missing.

### Migrations with Drizzle Kit

Create `drizzle.config.ts` at the project root:

```typescript
import 'dotenv/config';
import { defineConfig } from 'drizzle-kit';

const url = process.env.DATABASE_URL;
if (!url) throw new Error('DATABASE_URL is required');

export default defineConfig({
  dialect: 'postgresql',
  schema: './src/db/schema.ts',
  out: './drizzle',
  dbCredentials: { url },
});
```

```mermaid
flowchart LR
    Schema["1. Edit src/db/schema.ts"] --> Gen["2. drizzle-kit generate"]
    Gen --> SQL["3. Review SQL in drizzle/*.sql"]
    SQL --> Migrate["4. drizzle-kit migrate"]
    Migrate --> DB[("PostgreSQL / SQLite Database")]
```

Run `pnpm drizzle-kit generate` to create SQL migration files, `pnpm drizzle-kit migrate` to apply them, and `pnpm drizzle-kit studio` to browse your tables in a web UI. See [js-db-crud / FastifyV2](https://github.com/amitsk/js-db-crud/tree/main/FastifyV2) for a full Fastify + Drizzle example.

---

## 2. Prisma — Schema-First & Batteries Included

[Prisma](https://www.prisma.io) ([GitHub](https://github.com/prisma/prisma)) uses a declarative `.prisma` file to generate a tailored TypeScript client.

```bash
pnpm add @prisma/client@7 @prisma/adapter-pg@7 pg dotenv
pnpm add -D prisma@7 @types/pg
pnpm prisma init --datasource-provider postgresql --output ../src/generated/prisma
```

This example targets Prisma 7. Keep the generated `generator` and `datasource` blocks in `prisma/schema.prisma`, and add these models:

```prisma
model User {
  id        Int      @id @default(autoincrement())
  name      String
  email     String   @unique
  posts     Post[]
}

model Post {
  id        Int    @id @default(autoincrement())
  title     String
  author    User   @relation(fields: [authorId], references: [id])
  authorId  Int
}
```

Set `DATABASE_URL` in the generated `.env` file. Ensure the root `prisma.config.ts` loads it and points to your schema:

```typescript
import 'dotenv/config';
import { defineConfig, env } from 'prisma/config';

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations' },
  datasource: { url: env('DATABASE_URL') },
});
```

Run migrations against your **development** database, then generate the client explicitly (Prisma 7 no longer does this automatically during migration):

```bash
pnpm prisma migrate dev --name init
pnpm prisma generate
```

Create `src/prisma-example.ts`. Prisma 7 uses the generated client path and a database driver adapter. See [the Prisma 7 upgrade guide](https://www.prisma.io/docs/guides/upgrade-prisma-orm/v7).

```typescript
import 'dotenv/config';
import { PrismaClient } from './generated/prisma/client.js';
import { PrismaPg } from '@prisma/adapter-pg';

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error('DATABASE_URL is required');
const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

// Creates a user AND their first post in one transaction; return type includes posts!
const userWithPost = await prisma.user.create({
  data: {
    name: 'Bob',
    email: 'bob@example.com',
    posts: { create: { title: 'Hello World' } },
  },
  include: { posts: true },
});

await prisma.$disconnect(); // Standalone script; a server should close this on shutdown.
```

---

## 3. Kysely — The Type-Safe SQL Query Builder

[Kysely](https://kysely.dev) ([GitHub](https://github.com/kysely-org/kysely)) isn't an ORM — it's a pure SQL query builder with bulletproof TypeScript inference. Its inference depends on an accurately declared database interface. This query sketch assumes an initialized `Kysely<Database>` instance named `db`; follow the [Kysely setup guide](https://kysely.dev/docs/getting-started) for the driver and table types:

```typescript
const user = await db
  .selectFrom('users')
  .select(['id', 'name'])
  .where('email', '=', 'alice@example.com')
  .executeTakeFirst(); // Inferred as { id: number; name: string } | undefined
```

---

## 4. DynamoDB — Serverless NoSQL on AWS

Building on AWS Lambda ([Chapter 17](./17-aws-lambda.md))? Traditional SQL databases struggle when thousands of serverless functions open connections at once. **[Amazon DynamoDB](https://aws.amazon.com/dynamodb/)** is a serverless key-value/document store that scales effortlessly over HTTP.

```bash
pnpm add @aws-sdk/client-dynamodb @aws-sdk/lib-dynamodb
```

```typescript
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, PutCommand } from '@aws-sdk/lib-dynamodb';

export const ddb = DynamoDBDocumentClient.from(new DynamoDBClient({ region: 'us-east-1' }));

await ddb.send(
  new PutCommand({
    TableName: 'MyAppTable',
    Item: { PK: 'USER#alice', SK: 'PROFILE', name: 'Alice' },
  }),
);
```

See [fastify-ddb](https://github.com/amitsk/fastify-ddb) for a complete Fastify + DynamoDB starter.

---

## Recommendations

- **Choose Drizzle ORM** if you know basic SQL and want a fast, tiny, TypeScript-native ORM with zero codegen steps and small bundle sizes.
- **Choose Prisma** if you want the fastest possible onboarding for a team and love readable nested relation queries (`include: { posts: true }`).
- **Choose Kysely** if you love writing complex SQL (CTEs, window functions, multi-table joins) and want strict TypeScript checking without ORM magic.
- **Choose DynamoDB** when building serverless AWS Lambda services with predictable key-value access patterns.
- **Student tip:** SQLite can simplify local setup, but it requires different drivers, schema configuration, and migrations. The snippets above use PostgreSQL; changing the connection URL alone will not switch databases. Review generated migrations, and use a deployment migration workflow rather than `migrate dev` in production.

---

</details>

## What's Next?

Now that your app has a database, how do you know what it's doing in production without littering `console.log("HERE")` everywhere? Let's set up structured logging in [Chapter 12: Logging](./12-logging.md).

[← Previous: Full-Stack with TanStack Start](./10-tanstack-start.md) | [Back to README](./README.md) | [Next: Logging →](./12-logging.md)
