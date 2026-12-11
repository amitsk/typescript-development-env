# Chapter 2: Node.js Environments

[← Previous: Introduction](./01-introduction.md) | [Back to README](./README.md) | [Next: Package Management →](./03-package-management.md)

---

## What Is Node.js?

[Node.js](https://nodejs.org) is the JavaScript runtime that lets you run JS and TypeScript tooling outside of a browser. Even if you're building a frontend React app, your compiler (`tsc`), bundler (Vite), linter, and test runner all run on Node.js.

> **Direct TypeScript execution:** Node 22.18+ and Node 24+ enable type stripping by default (`node src/index.ts`). Only erasable syntax is supported: no JSX or enum transformation, and `tsconfig.json` is ignored. Use `import type` for type-only imports and explicit `.ts` extensions for local imports. Keep running `tsc --noEmit`. See [the runtime limitations](https://nodejs.org/api/typescript.html).

---

## LTS Releases: Which Version Should You Use?

Use a supported **Long Term Support (LTS)** release for these projects. This guide standardizes on **Node 24 LTS**. As of December 10, 2026, Node 26 is Active LTS and Node 22/24 are Maintenance LTS; Node 20 is end of life. Check the [official release schedule](https://nodejs.org/en/about/previous-releases) before starting a new project.

Historically, even-numbered releases moved to LTS and odd-numbered releases did not. Node is changing to an annual release cycle starting with Node 27, so do not rely on parity alone to choose a supported version.

```mermaid
flowchart LR
    Current["Current"] --> Active["Active LTS"]
    Active --> Maint["Maintenance LTS"]
    Maint --> EOL["End of Life: Upgrade"]
```

---

## Install and Verify One Runtime

For the core path on macOS/Linux or Windows with WSL, install [nvm using its official instructions](https://github.com/nvm-sh/nvm#installing-and-updating), reopen Bash, and run the following. Windows users should first complete [the WSL walkthrough](./docs/windows-wsl.md). If your project already uses a different manager, keep using it.

```bash
nvm install 24
nvm use 24
node --version   # Expect v24.x.x
npm --version    # Expect a version number
```

After creating a project folder, save `24` in `.nvmrc` if you use nvm. Teammates must install the manager and activate the configured runtime themselves. Chapter 3 installs pnpm separately.

## Checkpoint

**Expected result:** `node --version` prints `v24.x.x`, and `npm --version` prints a version in this same terminal.

**Explain it:** What changes when a version manager selects a different Node release? Why must a teammate install the manager too?

**If stuck:** If `nvm` is missing, finish its shell setup and reopen Bash. If Node prints another major, run `nvm use 24`; do not install a second manager to work around a PATH issue. See [the troubleshooting guide](./docs/troubleshooting.md) for command, directory, and port errors.

<details>
<summary>Optional reference: how version managers work and alternatives</summary>

## Node Version Managers

If you install Node directly from a `.pkg` or `.msi` installer on your OS, you get _one_ global version. The moment a class project requires Node 22 and your internship repo requires Node 24, you're stuck.

A **Node version manager** solves this by intercepting `node` commands and routing each project folder to its pinned Node version automatically:

```mermaid
flowchart TD
    Shell["Terminal Command: node / npm / pnpm"] --> Shim["Version Manager Shim (Volta / mise / nvm)"]
    Shim -- "Inside project-a/ (Node 22 pinned)" --> Node22["Node.js v22 LTS"]
    Shim -- "Inside project-b/ (Node 24 pinned)" --> Node24["Node.js v24 LTS"]
```

Here are the three tools worth knowing:

- **[nvm](https://github.com/nvm-sh/nvm)** (and [nvm-windows](https://github.com/coreybutler/nvm-windows)): A shell-based manager for macOS/Linux: run `nvm install` and `nvm use` in a directory containing `.nvmrc`. Automatic switching requires shell integration. `nvm-windows` is a separate project with different behavior.
- **[Volta](https://volta.sh)** ([GitHub](https://github.com/volta-cli/volta)): A blazing-fast, Rust-based tool manager that pins Node and package manager versions directly inside `package.json` and switches versions automatically with zero shell commands.
- **[mise](https://mise.jdx.dev)** ([GitHub](https://github.com/jdx/mise)): A polyglot, Rust-based version manager that manages Node.js alongside Python, Go, Rust, and Ruby using a single `.mise.toml` or `.tool-versions` file.

### Recommendations

- **Choose Volta** if you mainly write JavaScript/TypeScript and want a "set it and forget it" experience. Running `volta install node@24` and `volta pin node@24` records a version in `package.json`; it takes effect for teammates who also install Volta.
- **Choose mise** if you bounce between TypeScript, Python, Go, or Rust across classes and projects and want one unified tool for every runtime.
- **Choose nvm** on macOS/Linux if you want a widely used Node-only manager with explicit `nvm use` commands and a simple `.nvmrc` file.

---

</details>

## What's Next?

Now that Node is installed, let's tame `node_modules` and `package.json` in [Chapter 3: Package Management](./03-package-management.md).

[← Previous: Introduction](./01-introduction.md) | [Back to README](./README.md) | [Next: Package Management →](./03-package-management.md)
