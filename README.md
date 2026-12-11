# TypeScript Development Environment Setup Guide

This guide helps you move from writing individual JavaScript programs to maintaining a project with repeatable setup, automated checks, and version control.

Whether you're a CS student moving from classroom assignments to real-world engineering, or a junior developer leveling up your JavaScript/TypeScript workflow, this guide walks you through the professional toolkit: version control, linting, formatting, testing, building, AI agents, and deploying TypeScript projects.

## About This Guide

This is **not** a "what is a `for` loop?" tutorial. We assume you already know basic JavaScript or TypeScript (or are learning it alongside this guide). If you need a language refresher, bookmark these two:

- [TypeScript Handbook](https://www.typescriptlang.org/docs/) — the official TypeScript docs
- [MDN JavaScript Guide](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide) — the gold-standard JavaScript reference

**What this guide IS:** a practical, no-fluff tour of the tools real engineering teams use so their code doesn't catch fire in production.

> **Review date: December 10, 2026.** The main walkthrough uses **Node.js 24 LTS and pnpm 10** as a consistent baseline, not a claim that these are the newest releases. Node 26 is also LTS; Node 20 is end of life. See the [Node release schedule](https://nodejs.org/en/about/previous-releases) and [pnpm installation guide](https://pnpm.io/installation). Commit your lockfile to preserve the dependency versions you use.

## Choose a Learning Path

The primary audience is students and junior developers who can write basic JavaScript but have not yet configured a project. You do not need to learn every tool here.

- **Core path:** Read Chapters 1–7, then build the browser project in Chapter 15. Use Node 24, pnpm 10, Biome, and Vitest. Chapter 8 explains the Vite build step; Chapter 13 explains CI.
- **Backend path:** After the foundations, use Chapter 9 in a separate project folder, then Chapters 11–12 for persistence and logging.
- **Optional extensions:** Chapter 10 assumes React knowledge; Chapter 14 covers AI assistance; Chapter 16 covers JavaScript; Chapter 17 assumes an AWS account and basic cloud knowledge.

Each chapter's alternatives are reference material, not additional installation steps. The Vite, Fastify, TanStack Start, and Lambda examples are separate projects. By the end of the core path, you should be able to explain and run type checking, formatting, linting, tests, and a production build.

Allow a few focused sessions for the first pass. [Chapter 15](./15-putting-it-together.md) assembles the core setup; [the review notes](./REVIEW.md) record corrections, verification, and suggested future improvements.

## Guide Roadmap

```mermaid
flowchart TD
    Foundation["Chapters 1–4: Runtime, packages, and Git"] --> Quality["Chapters 5–8: Biome, tests, and Vite"]
    Quality --> Capstone["Chapter 15: Build and verify the browser capstone"]
    Capstone --> CI["Chapter 13: Understand hosted CI"]
    Capstone -. "Optional backend" .-> API["Chapter 9: Fastify API"]
    API --> Data["Chapter 11: Complete SQLite exercise"]
    Data --> Logs["Chapter 12: Logging"]
    Capstone -. "Optional React" .-> Start["Chapter 10: TanStack Start"]
    Capstone -. "Optional AI assistance" .-> AI["Chapter 14: One small change and a written spec"]
    Capstone -. "Optional tracks" .-> Extras["Chapters 16–17: JavaScript and Lambda"]
```

## Table of Contents

1. [Chapter 1: Introduction](./01-introduction.md) — TypeScript vs JavaScript, `tsconfig.json`, and the modern ecosystem
2. [Chapter 2: Node.js Environments](./02-node-environments.md) — LTS releases and managing Node versions with Volta, mise, and nvm
3. [Chapter 3: Package Management & package.json](./03-package-management.md) — `package.json`, pnpm vs npm, and why lock files save friendships
4. [Chapter 4: Version Control](./04-version-control.md) — Git essentials, `.gitignore`, and GitHub Flow
5. [Chapter 5: Linting](./05-linting.md) — Catching bugs automatically with ESLint, Oxlint, and Biome
6. [Chapter 6: Code Formatting](./06-code-formatting.md) — Ending tabs-vs-spaces arguments with Prettier, Biome, and oxfmt
7. [Chapter 7: Unit Testing with Vitest](./07-testing.md) — Writing fast unit tests and enforcing coverage thresholds
8. [Chapter 8: Building with Vite](./08-vite.md) — Instant dev servers, HMR, and production bundling
9. [Chapter 9: REST APIs with Fastify](./09-fastify.md) — Building fast, type-safe backend APIs with TypeBox validation, plus calling APIs with `fetch`, undici, and axios
10. [Chapter 10: Full-Stack with TanStack Start](./10-tanstack-start.md) — End-to-end type safety with file-based routing and server functions
11. [Chapter 11: Database Libraries](./11-databases.md) — Complete SQLite persistence exercise, plus optional database comparisons
12. [Chapter 12: Structured Logging](./12-logging.md) — Graduating from `console.log` to Pino and Winston
13. [Chapter 13: CI/CD](./13-ci-cd.md) — Automating quality checks with GitHub Actions
14. [Chapter 14: LLMs and AI-Powered Development](./14-llms.md) — A small AI-assisted change, written specs, and an optional tools reference
15. [Chapter 15: Putting It All Together](./15-putting-it-together.md) — Core TypeScript setup with Vite, Biome, Vitest, CI, and optional AI guardrails
16. [Chapter 16: Using This Setup for JavaScript Projects](./16-javascript.md) — JSDoc, `@ts-check`, and incremental migration
17. [Chapter 17: AWS Lambda with TypeScript](./17-aws-lambda.md) — Serverless functions with AWS SAM, Oxlint, DynamoDB, and Spec-Driven Development

## Runnable References and Recovery

- [Browser capstone](./examples/capstone/README.md): strict TypeScript, Biome, calculator tests, coverage, and Vite.
- [SQLite exercise](./examples/sqlite/README.md): environment loading, transactional migrations, parameterized queries, persistence, and connection shutdown.
- [Lambda package](./examples/lambda/README.md): runtime validation and local deployment-format checks without an AWS account.
- [Windows/WSL walkthrough](./docs/windows-wsl.md) and [troubleshooting](./docs/troubleshooting.md): setup, missing tools/scripts, working directories, and occupied ports.
- [Maintainer checks](./docs/maintaining.md): lockfiles, snippet validation, browser checks, and scheduled Node 22/24 and Windows CI.

Each reference has its own committed lockfile. Start with the capstone; the other examples and the root maintainer tools are optional installations. Core chapters end with an expected result, an explanation exercise, and recovery guidance.

## Prerequisites

- **Basic JavaScript knowledge** — variables, functions, arrays/objects, imports/exports, and `async`/`await`. Experience in another language helps, but use the linked language references if these JavaScript concepts are new.
- **A computer** — macOS, Linux, or Windows
- **A terminal** — examples use Bash syntax on macOS/Linux. On Windows, use WSL with tools installed inside WSL, or adapt commands for PowerShell. Run commands from the project folder stated in each chapter.
- **Git and a GitHub account** — required when you reach version control and hosted CI. GitHub authentication is separate from setting your Git name and email.

Ready? Dive into [Chapter 1: Introduction](./01-introduction.md).

## License

Released under the [MIT License](./LICENSE).
