# Chapter 7: Unit Testing with Vitest

[← Previous: Code Formatting](./06-code-formatting.md) | [Back to README](./README.md) | [Next: Building with Vite →](./08-vite.md)

---

Manual checks help while you learn, but become difficult to repeat as a project grows. Changing one line in `billing.ts` can accidentally break `checkout.ts`; automated tests make those checks repeatable.

**Unit tests** are automated checks that call your functions and verify the results in milliseconds. TypeScript checks your _types_; unit tests check your _logic_.

```mermaid
flowchart LR
    Arrange["1. Arrange (Set up inputs & mocks)"] --> Act["2. Act (Call target TypeScript function)"]
    Act --> Assert["3. Assert (Verify output with expect)"]
    Assert --> Cov["4. Coverage Check (Enforce >= 80% threshold)"]
```

---

## Why Vitest?

You'll see **[Jest](https://jestjs.io)** in many older repos, but Jest was built before TypeScript and ES Modules were standard, so configuring it today feels like assembling IKEA furniture without the manual.

**[Vitest](https://vitest.dev)** ([GitHub](https://github.com/vitest-dev/vitest)) is the modern default: it uses the same Jest-compatible API (`describe`, `it`, `expect`), runs significantly faster, and supports TypeScript and ES Modules out of the box with zero Babel nonsense.

---

## Setting Up Vitest

```bash
pnpm add -D vitest @vitest/coverage-v8
```

Create `vitest.config.ts`:

```typescript
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node', // for DOM tests, install jsdom and set environment: 'jsdom'
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
      include: ['src/**/*.ts'],
      exclude: ['src/**/*.test.ts'],
      thresholds: {
        lines: 80,
        functions: 80,
        branches: 80,
      },
    },
  },
});
```

Add scripts to `package.json`:

```json
{
  "scripts": {
    "test": "vitest",
    "test:run": "vitest run",
    "test:coverage": "vitest run --coverage"
  }
}
```

---

## Writing Your First Tests

Suppose we have `src/calculator.ts`:

```typescript
export function add(a: number, b: number): number {
  return a + b;
}

export function divide(a: number, b: number): number {
  if (b === 0) {
    throw new Error('Cannot divide by zero');
  }
  return a / b;
}
```

Create `src/calculator.test.ts` right next to it:

```typescript
import { describe, it, expect } from 'vitest';
import { add, divide } from './calculator';

describe('calculator', () => {
  it('adds positive and negative numbers', () => {
    expect(add(2, 3)).toBe(5);
    expect(add(-1, 1)).toBe(0);
  });

  it('divides two numbers', () => {
    expect(divide(10, 2)).toBe(5);
  });

  it('throws when dividing by zero', () => {
    expect(() => divide(10, 0)).toThrow('Cannot divide by zero');
  });
});
```

### Handy Assertions Cheat Sheet

```typescript
expect(val).toBe(42); // Primitives (===)
expect(obj).toEqual({ id: 1, name: 'Alice' }); // Deep object/array equality
expect(arr).toContain('item'); // Array/string membership
expect(() => badFn()).toThrow('Error message'); // Synchronous errors
await expect(asyncFn()).resolves.toEqual({ ok: true }); // Async success
await expect(badAsyncFn()).rejects.toThrow(); // Async rejection
```

---

## Running Tests & Code Coverage

- **`pnpm test`**: Starts interactive watch mode — edit a file and affected tests re-run instantly.
- **`pnpm test:run`**: Runs all tests once and exits (used in CI).
- **`pnpm test:coverage`**: Runs tests and prints a coverage table showing which lines, branches, and functions were tested. Open `coverage/index.html` in your browser to see uncovered lines highlighted in red. Because we set `thresholds: { lines: 80 }`, CI will fail if test coverage drops below 80%.

---

Coverage shows which code ran, not whether your assertions detect mistakes. Test meaningful outcomes and error paths; an 80% threshold is an example policy, not proof of correctness. Keep Vitest and `@vitest/coverage-v8` on matching versions.

## Checkpoint

**Expected result:** `pnpm test:run` exits with all three calculator tests passing; `pnpm test:coverage` reports the configured coverage floor.

**Explain it:** Why does the zero-divisor test wrap `divide` in a function? Which incorrect implementation would each assertion detect?

**If stuck:** If the runner waits, you started watch mode: press Ctrl+C and use `test:run`. If you enabled a DOM environment, install its package; these calculator tests require only the Node environment. See [the troubleshooting guide](./docs/troubleshooting.md) for command, directory, and port errors.

## What's Next?

Your code is tested. Next, let's bundle it for the browser with [Chapter 8: Building with Vite](./08-vite.md).

[← Previous: Code Formatting](./06-code-formatting.md) | [Back to README](./README.md) | [Next: Building with Vite →](./08-vite.md)
