# Runnable Browser Capstone

This is the reference for [Chapter 15](../../15-putting-it-together.md). Use Node 24 (or Node 22.18+) and pnpm 10.34.10. From the guide repository root:

```bash
cd examples/capstone
pnpm install --frozen-lockfile
pnpm run ci
pnpm dev
```

Open the printed URL, usually `http://localhost:5173`. Expect `2 + 3 = 5`. Stop the server with Ctrl+C. If the port is occupied, Vite prints a different URL; you can choose one with `pnpm dev --port 5174`.

`pnpm run ci` checks types, formatting/lint, calculator coverage, and the production build. `pnpm test` watches for changes; `pnpm test:run` exits after one run. Change a calculator function and run its tests to see how failures are reported.

This project has its own `pnpm-lock.yaml`; copy the whole folder when starting from this reference. Its checked dependencies are independent of the guide repository’s maintainer tools. Browser coverage is handled separately by [the production smoke test](../../tests/browser/calculator.spec.mjs). From the repository root, install the root dependencies and Chromium, then run `pnpm test:browser`; see [maintenance instructions](../../docs/maintaining.md).

The coverage floor applies to calculator logic, not DOM behavior. The smoke check loads the built page and checks its result and browser errors. See [troubleshooting](../../docs/troubleshooting.md) and [Windows/WSL setup](../../docs/windows-wsl.md).
