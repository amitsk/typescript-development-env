# Chapter 15: Putting It All Together

[← Previous: Building with Vite](./08-vite.md) | [Back to README](./README.md) | [Next: Using This Setup for JavaScript Projects →](./16-javascript.md)

---

You've met the core tools in Chapters 1–8. You can finish this project before reading the optional backend, database, or AI chapters. When you open a mature TypeScript repository on GitHub, it is easy to feel overwhelmed by a dozen configuration files in the root folder.

**Here is the good news: a learning project with automated checks starts with four groups of files:**

1. **Dependencies & Scripts:** `package.json` + `pnpm-lock.yaml` ([Chapters 2](./02-node-environments.md) & [3](./03-package-management.md))
2. **Strict Type Checking:** `tsconfig.json` ([Chapter 1](./01-introduction.md))
3. **Fast Linting, Formatting & Unit Tests:** `biome.json` + `vitest.config.ts` ([Chapters 5](./05-linting.md)–[7](./07-testing.md))
4. **Automated Cloud Verification:** `.github/workflows/ci.yml` ([Chapter 13](./13-ci-cd.md))

Everything else (`.mise.toml` runtime pinning, `AGENTS.md`, `specs/`, and one-prompt AI scaffolding) is an optional power-up that you can layer on when working with a team or AI coding agents. Let's build the core project first so you understand every file, and then look at the optional add-ons.

```mermaid
flowchart LR
    subgraph Local["💻 1. Your Laptop (Inner Loop)"]
        Scaffold["pnpm create vite my-ts-app\npnpm add -D @biomejs/biome vitest"] --> Code["Write Code & Tests\nsrc/calculator.ts + .test.ts"]
        Code --> Check["Run 'pnpm ci'\n• tsc --noEmit\n• biome check .\n• vitest run --coverage\n• vite build"]
    end

    subgraph Cloud["☁️ 2. GitHub (Outer Loop)"]
        Push["git commit & push\nOpen Pull Request"] --> GHA["GitHub Actions (.github/workflows/ci.yml)\nRuns 'pnpm ci' on Node 22 & 24"]
        GHA --> Merge["✅ Green Checkmark -> Merge!"]
    end

    Check --> Push
```

---

## Run the Reference Project

If you want to inspect a working result before building your own, clone this guide and run these commands **from its repository root**:

```bash
pnpm --dir examples/capstone install --frozen-lockfile
pnpm --dir examples/capstone run ci
pnpm --dir examples/capstone dev
```

The [reference project](./examples/capstone/README.md) has its own package file and committed lockfile. The walkthrough below explains the equivalent files from scratch. Selected snippets are compared with the reference files by `pnpm check:docs`; a mismatch fails this repository’s CI. Our production browser check lives outside the beginner project so installing it is optional for learners.

## Part 1: The Core TypeScript Setup

Here is the clean directory layout we are building:

```text
my-ts-app/
├── .github/
│   └── workflows/
│       └── ci.yml            # 4. Automated GitHub Actions check
├── src/
│   ├── calculator.ts         # Your strictly typed code
│   ├── calculator.test.ts    # Your Vitest unit tests
│   └── main.ts
├── .gitignore
├── biome.json                # 3a. Linter + formatter config (Biome)
├── package.json              # 1. Dependencies & scripts
├── pnpm-lock.yaml            # Auto-generated lockfile (commit this!)
├── tsconfig.json             # 2. Strict TypeScript compiler config
└── vitest.config.ts          # 3b. Test & coverage config
```

### Step 1: Scaffold with Vite & Install Biome + Vitest

Make sure you are on **Node.js 24 LTS** and **pnpm 10** ([Chapter 2](./02-node-environments.md)), then scaffold a `vanilla-ts` project:

```bash
pnpm create vite@8 my-ts-app --template vanilla-ts
cd my-ts-app

# Install Biome (lint + format) and Vitest (unit tests + coverage)
pnpm add -D vite@8 @biomejs/biome@2 vitest@4 @vitest/coverage-v8@4

# Record the installed pnpm version for teammates and CI (Bash syntax)
pnpm pkg set "packageManager=pnpm@$(pnpm --version)"

# Generate a starter biome.json
pnpm biome init
```

The generator version and Vite version are independent; the explicit `vite@8` install selects the bundler used here. The commands select the tutorial’s major versions; the lockfile records exact resolutions. If prompted to install dependencies and start the dev server, choose to install later and continue with the commands above. `pnpm add` also installs the starter dependencies.

### Step 2: Lock Down `tsconfig.json`

Replace the starter `tsconfig.json` with a strict configuration that catches `undefined` array indexing and implicit returns at compile time:

<!-- snippet: examples/capstone/tsconfig.json -->

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "types": ["vite/client"],
    "allowImportingTsExtensions": true,
    "verbatimModuleSyntax": true,
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "exactOptionalPropertyTypes": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true,
    "skipLibCheck": true,
    "noEmit": true
  },
  "include": ["src/**/*", "vitest.config.ts"],
  "exclude": ["node_modules", "dist"]
}
```

### Step 3: Configure Vitest (`vitest.config.ts`)

Create `vitest.config.ts` to run tests and enforce an 80% line-coverage floor:

<!-- snippet: examples/capstone/vitest.config.ts -->

```typescript
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
      include: ['src/**/*.ts'],
      exclude: ['src/main.ts', 'src/counter.ts', 'src/**/*.test.ts'],
      thresholds: { lines: 80 },
    },
  },
});
```

The starter’s `main.ts` and `counter.ts` manipulate the DOM, so this small unit-test exercise excludes them from coverage. That is an explicit teaching scope, not evidence that the browser code is tested. Opening the app in the browser is still required.

### Step 4: Clean `package.json` Scripts & `.gitignore`

Because Biome handles _both_ linting and formatting in a single pass (`biome check`), you don't need a dozen overlapping scripts in `package.json`. Keep your `"scripts"` block focused:

```json
{
  "scripts": {
    "dev": "vite",
    "build": "tsc --noEmit && vite build",
    "typecheck": "tsc --noEmit",
    "check": "biome check .",
    "check:write": "biome check --write .",
    "test": "vitest",
    "test:run": "vitest run",
    "test:coverage": "vitest run --coverage",
    "ci": "pnpm typecheck && pnpm check && pnpm test:coverage && pnpm build"
  }
}
```

Make sure `.gitignore` keeps build artifacts, coverage reports, and `.env` secrets out of Git:

```gitignore
node_modules/
dist/
coverage/
.env
.env.*
!.env.example
.DS_Store
*.tsbuildinfo
```

### Step 5: Write Code, Write Tests & Run `pnpm ci`

Create **`src/calculator.ts`**:

<!-- snippet: examples/capstone/src/calculator.ts -->

```typescript
export function add(a: number, b: number): number {
  return a + b;
}

export function divide(a: number, b: number): number {
  if (b === 0) throw new Error('Cannot divide by zero');
  return a / b;
}

export function calculatePercentage(part: number, whole: number): number {
  if (whole === 0) throw new Error('Whole cannot be zero');
  return Math.round((part / whole) * 10000) / 100;
}
```

Create **`src/calculator.test.ts`**:

<!-- snippet: examples/capstone/src/calculator.test.ts -->

```typescript
import { describe, expect, it } from 'vitest';
import { add, calculatePercentage, divide } from './calculator';

describe('calculator', () => {
  it('adds numbers', () => expect(add(2, 3)).toBe(5));
  it('divides numbers', () => expect(divide(10, 2)).toBe(5));
  it('throws on divide by zero', () => {
    expect(() => divide(1, 0)).toThrow('Cannot divide by zero');
  });
  it('calculates percentage rounded to 2 decimal places', () => {
    expect(calculatePercentage(1, 3)).toBe(33.33);
    expect(() => calculatePercentage(5, 0)).toThrow('Whole cannot be zero');
  });
});
```

Replace **`src/main.ts`** with a small browser entry point that displays your function’s result and checks that the DOM element exists:

<!-- snippet: examples/capstone/src/main.ts -->

```typescript
import './style.css';
import { add } from './calculator';

const app = document.querySelector<HTMLDivElement>('#app');
if (!app) throw new Error('Missing #app element in index.html');
app.textContent = `2 + 3 = ${add(2, 3)}`;
```

Keep the generated `biome.json`. Enable Git ignore support by merging `"vcs": { "enabled": true, "clientKind": "git", "useIgnoreFile": true }` into it, so `dist/` and `coverage/` do not enter later checks. File support varies by Biome version; check the formats your project uses before adding a separate formatter.

Auto-format your files and run the full quality gate with one command:

```bash
pnpm check:write
pnpm run ci
```

Expect passing tests, at least 80% line coverage of the included calculator code, and a `dist/` build. Run `pnpm dev`, open the printed URL (usually `http://localhost:5173`), and confirm the page displays `2 + 3 = 5`. Stop the server with Ctrl+C. Here `ci` is a custom script: `pnpm run ci` runs checks; `pnpm install --frozen-lockfile` installs dependencies.

### Step 6: Add GitHub Actions CI & Push to GitHub

Create **`.github/workflows/ci.yml`** so GitHub runs `pnpm ci` automatically on every push and Pull Request:

```yaml
name: CI

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

permissions:
  contents: read

jobs:
  quality:
    runs-on: ubuntu-latest
    strategy:
      matrix:
        node-version: [22.x, 24.x]
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v4
      - uses: actions/setup-node@v4
        with:
          node-version: ${{ matrix.node-version }}
          cache: "pnpm"
      - run: pnpm install --frozen-lockfile
      - run: pnpm ci
```

Now commit and push to GitHub. First configure your Git identity and GitHub authentication as in Chapter 4. Create an empty repository and replace `<your-username>` in the URL before running that command:

```bash
git init && git add .
git commit -m "Initial TypeScript setup with Vite, Biome, Vitest, and CI"
git branch -M main
# Create a new repo at github.com/new (or run `gh repo create my-ts-app --public --source=. --push`):
git remote add origin https://github.com/<your-username>/my-ts-app.git
git push -u origin main
```

---

## Checkpoint

**Expected result:** `pnpm run ci` passes and the page displays `2 + 3 = 5`. You can explain each command the script runs before adding optional tools.

**Explain it:** Change an expected calculator value in a test and observe a failure, then restore it. Which check would catch a type mistake instead?

**If stuck:** Use the reference project to compare your files. Run `pwd` before installing or checking, use `pnpm check:write` for safe fixes, and open the exact dev-server URL printed in your terminal. See [the troubleshooting guide](./docs/troubleshooting.md) for command, directory, and port errors.

## Part 2: Optional Power-Ups for Teams & AI Coding Agents

You don't need the extras below for a quick solo script, but they pay off immediately when working with teammates or AI coding agents ([Chapter 14](./14-llms.md)).

### 1. Pin Node & pnpm Automatically with `mise` (`.mise.toml`)

If teammates use [mise](https://mise.jdx.dev) ([Chapter 2](./02-node-environments.md)), adding a 3-line `.mise.toml` in your repo root selects the Node and pnpm major lines for teammates who install and activate mise:

```toml
[tools]
node = "24"
pnpm = "10"
```

These are major-version selectors, not exact patch pins. Use full versions if the team needs identical patch versions.

### 2. Add `AGENTS.md` for AI Coding Assistants

Repository instruction files document your stack and commands. Support, file names, and loading rules vary by agent; confirm the documented convention for the tool you use. Here is an example `AGENTS.md`:

```markdown
# AGENTS.md

## Stack & Commands

- Runtime & packages: Node.js 24 LTS + pnpm 10 (`pnpm install`)
- Format & fix lints: `pnpm check:write`
- Full verification gate: `pnpm ci` (runs `tsc --noEmit`, `biome check`, `vitest --coverage`, and `vite build`)

## Rules

- Never use `any`, `@ts-ignore`, or `biome-ignore` to silence errors.
- Add or update Vitest tests (`src/**/*.test.ts`) for every behavior change.
- Run `pnpm ci` and confirm it exits 0 before finishing any task.
```

### 3. Add a Short Spec When Needed

Write a few acceptance criteria in `specs/feature.md` before a larger change. A plain Markdown file is enough to start; [Chapter 14](./14-llms.md) explains a small AI-assisted exercise, and the [optional AI reference](./docs/ai-tools.md) compares additional tools.

---

## Part 3: Fast-Forward Scaffolding (One AI Prompt or Template)

Once you understand the core files in Part 1, you can reuse them for future repositories.

### Option A: One-Prompt AI Bootstrap

Open an empty folder in **Claude Code**, **Cursor**, **GitHub Copilot**, or **`agy`** and paste:

```text
Scaffold a strict TypeScript project in the current directory using pnpm and Vite:
1. Run `pnpm create vite@8 . --template vanilla-ts` and `pnpm add -D vite@8 @biomejs/biome@2 vitest@4 @vitest/coverage-v8@4`, then `pnpm biome init`.
2. Configure `tsconfig.json` with `strict: true`, `noUncheckedIndexedAccess: true`, `exactOptionalPropertyTypes: true`, `noImplicitReturns: true`, and `noEmit: true`.
3. Configure `vitest.config.ts` with V8 coverage (`thresholds: { lines: 80 }`) for calculator code; explicitly exclude starter DOM entry points. Preserve Vite client types, DOM libraries, and `.ts` import support in tsconfig, and include the test config in type checking. Enable Biome Git ignore support.
4. Add `package.json` scripts: `typecheck` (`tsc --noEmit`), `check` (`biome check .`), `check:write` (`biome check --write .`), `test:coverage` (`vitest run --coverage`), and `ci` (`pnpm typecheck && pnpm check && pnpm test:coverage && pnpm build`).
5. Record an exact packageManager version and commit the lockfile. Create `.github/workflows/ci.yml` running `pnpm install --frozen-lockfile && pnpm ci` on Node 22.x and 24.x, plus a concise `AGENTS.md`.
6. Create `src/calculator.ts` and `src/calculator.test.ts`, then run `pnpm check:write && pnpm ci` until all checks pass.
```

### Option B: Project Templates & Git Hooks

- Turn your finished repo into a **GitHub Template Repository** (Settings → _Template repository_) or use [cookiecutter-typescript-library](https://github.com/amitsk/cookiecutter-typescript-library).
- Want `pnpm check` to run automatically on every `git commit`? Add [lefthook](https://github.com/evilmartians/lefthook) or [Husky](https://typicode.github.io/husky/).

---

## What's Next?

Next, [Chapter 16](./16-javascript.md) shows how to use this exact same toolchain for plain JavaScript projects with JSDoc, and [Chapter 17](./17-aws-lambda.md) takes TypeScript serverless with AWS Lambda.

[← Previous: Building with Vite](./08-vite.md) | [Back to README](./README.md) | [Next: Using This Setup for JavaScript Projects →](./16-javascript.md)
