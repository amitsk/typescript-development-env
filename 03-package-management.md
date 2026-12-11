# Chapter 3: Package Management & package.json

[← Previous: Node.js Environments](./02-node-environments.md) | [Back to README](./README.md) | [Next: Version Control →](./04-version-control.md)

---

Every Node.js and TypeScript project revolves around one file: `package.json`. Think of it as your project's ID card, shopping list, and remote control all rolled into one.

---

## Anatomy of `package.json`

First install the guide's package manager using npm (which comes with Node):

```bash
npm install --global pnpm@10
pnpm --version   # Expect 10.x.x
mkdir my-app
cd my-app
pnpm init
```

If a version manager already manages pnpm, use its installation instructions instead of installing a second copy. If installation fails with a permissions error, use a user-owned Node installation through your version manager.

Here is an illustrative `package.json` excerpt for the browser track. Merge scripts into your generated file; they require the packages and configuration introduced in later chapters:

```json
{
  "name": "my-app",
  "version": "1.0.0",
  "description": "A sample TypeScript application",
  "license": "MIT",
  "type": "module",
  "engines": {
    "node": "^22.18.0 || ^24.0.0 || ^26.0.0"
  },
  "packageManager": "pnpm@10.12.0",
  "scripts": {
    "dev": "vite",
    "build": "tsc --noEmit && vite build",
    "test": "vitest",
    "test:run": "vitest run",
    "test:coverage": "vitest run --coverage",
    "check": "biome check .",
    "check:write": "biome check --write .",
    "typecheck": "tsc --noEmit"
  }
}
```

### The Key Fields

- **`"type": "module"`**: Tells Node.js to use modern ES Modules (`import`/`export`) instead of 2012-era CommonJS (`require()`). Always set this for new projects.
- **`"scripts"`**: Terminal shortcuts you run with `pnpm <name>` (e.g., `pnpm dev`, `pnpm build`, `pnpm test`). Whenever you join a new repo, check `"scripts"` first — it tells you how the project works.
- **`"dependencies"` vs `"devDependencies"`**:
  - `dependencies` (`pnpm add fastify`) are needed at runtime in production.
  - `devDependencies` (`pnpm add -D typescript vitest`) are only used while developing, testing, or building.
  - The `^` in `"^5.0.0"` means "install the latest 5.x bugfix/minor version, but don't jump to 6.0.0 and break my app."
- **`"packageManager"` & Corepack**: **Corepack** is an optional tool that reads `"packageManager"` to select a package manager version. It is not bundled starting with Node 25 and may be absent from other installations. This guide installs pnpm directly. After project creation, run `pnpm pkg set "packageManager=pnpm@$(pnpm --version)"` in Bash to record your installed version. See [Corepack’s installation instructions](https://github.com/nodejs/corepack).

---

## npm vs pnpm (and why we use pnpm)

**npm** comes bundled with Node.js. It caches package downloads, but normally creates separate installed copies in each project.

**[pnpm](https://pnpm.io)** is a drop-in replacement that stores each package version **once** in a global content-addressable store and hard-links it into your projects. This can save disk space and installation time. Its default dependency layout also helps catch imports of undeclared packages; the benefits depend on your project and filesystem.

```mermaid
flowchart LR
    Store["Global Content-Addressable Store (~/.local/share/pnpm/store)"]
    Store -- "Hard Link" --> AppA["project-a/node_modules/fastify@5.2.1"]
    Store -- "Hard Link" --> AppB["project-b/node_modules/fastify@5.2.1"]
    Store -- "Hard Link" --> AppC["project-c/node_modules/fastify@5.2.1"]
```

### Essential pnpm Commands

```bash
pnpm install              # Install all dependencies in package.json
pnpm add fastify          # Add a production dependency
pnpm add -D typescript    # Add a dev dependency
pnpm remove fastify       # Remove a package
pnpm build                # Run the "build" script from package.json
pnpm dlx create-vite app  # Run a one-off CLI tool without installing it (like npx)
```

_(Note: You may also see [Yarn](https://yarnpkg.com) in older or enterprise repos. The same concepts apply.)_

---

## Lock Files and `node_modules`

When you run `pnpm install`, two things happen:

1. Packages are linked into **`node_modules/`** — the heaviest object in the known universe. **Never commit `node_modules/` to Git.** Always put it in `.gitignore`.
2. Exact version numbers are written to **`pnpm-lock.yaml`** (or `package-lock.json` in npm). **Always commit your lock file to Git.**

```mermaid
flowchart TD
    Pkg["package.json (Version Ranges, e.g. ^5.0.0)"] --> Local["Local Dev: pnpm install"]
    Local --> Lock["pnpm-lock.yaml (Exact Pinned Tree, e.g. 5.2.1)"]
    Lock --> Git["Commit Both Files to Git"]
    Git --> CI["CI / Teammates: pnpm install --frozen-lockfile"]
    CI --> Identical["Same Locked Dependency Versions"]
```

Lockfiles preserve dependency resolution; OS-specific optional packages and build outputs can still differ. In CI pipelines, run `pnpm install --frozen-lockfile` (or `npm ci`) so CI installs the exact versions from your lock file and fails if someone forgot to update it.

---

## Checkpoint

**Expected result:** Inside `my-app`, `pnpm --version` prints `10.x.x`, `package.json` exists, and `pnpm install` completes. Add dependencies only as each chapter introduces them.

**Explain it:** Which file records version ranges, and which records the exact resolved tree? Why must both be committed after a dependency change?

**If stuck:** For a missing script, read `package.json` and check `pwd`; its illustrative script names do not install their tools. A global-install permissions error is a reason to fix the version-manager installation, not repeatedly run npm with sudo. See [the troubleshooting guide](./docs/troubleshooting.md) for command, directory, and port errors.

## What's Next?

Speaking of committing files — let's set up Git and `.gitignore` properly in [Chapter 4: Version Control](./04-version-control.md).

[← Previous: Node.js Environments](./02-node-environments.md) | [Back to README](./README.md) | [Next: Version Control →](./04-version-control.md)
