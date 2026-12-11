# SQLite Persistence Exercise

Follow [Chapter 11](../../11-databases.md) for the explanation. Requires Node 22.18+ or Node 24 and pnpm 10.34.10. No separate database installation is needed. Node 22 may display an experimental warning for `node:sqlite`.

From the guide repository root:

```bash
cd examples/sqlite
pnpm install --frozen-lockfile
cp .env.example .env
pnpm build
pnpm db:migrate
pnpm db:demo
pnpm db:demo
pnpm run ci
```

On a fresh database expect one applied migration and one Alice row on each demo run. Rerunning the migration command should apply zero migrations. Commands run from this folder, so the environment’s relative database path points to `examples/sqlite/data/tutorial.db`.

- `src/database.ts` opens the configured file, applies transactional migrations, and provides parameterized insert/select helpers. It verifies the runtime shape of queried rows before returning typed users.
- `src/migrate.ts` and `src/demo.ts` close the connection in `finally` blocks. Rebuild with `pnpm build` after changing TypeScript.
- `migrations/` contains numbered SQL files. Add a new file for schema changes; never edit a migration already applied to someone else’s database. Run one migration process at a time.
- `pnpm run ci` type-checks source and tests, runs five persistence tests on temporary databases, and builds the scripts. It does not require `.env` or touch the demo data.

SQLite writes synchronously here to keep the teaching example small. The demo’s “find then insert” is suitable for this single-process command, not a concurrent uniqueness strategy. The database constraint remains the final guard against duplicates. Choose a production migration tool, validation policy, and database concurrency model for a deployed service.

Do not commit `.env` or the database file. To start over, stop processes using it and delete only `data/tutorial.db`, then rerun migrations. See [troubleshooting](../../docs/troubleshooting.md).
