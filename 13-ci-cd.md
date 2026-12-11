# Chapter 13: CI/CD

[← Previous: Logging](./12-logging.md) | [Back to README](./README.md) | [Next: LLMs and AI-Powered Development →](./14-llms.md)

---

"It works on my machine!" is the most famous excuse in computer science. Unfortunately, we don't ship your laptop to users.

- **Continuous Integration (CI)** automatically runs your type checker, linter, formatter check, and unit tests on a clean cloud server every time someone pushes code or opens a Pull Request.
- **Continuous Deployment (CD)** automatically deploys your app to production once CI gives the green light.

If a teammate (or an overconfident AI agent) pushes code with a broken type or failing test, GitHub marks the check as failed. To prevent merging, configure a branch protection rule or repository ruleset requiring the check on `main`.

```mermaid
flowchart LR
    Trigger["Git Push / Pull Request"] --> Checkout["Checkout & Restore pnpm Cache"]
    Checkout --> Matrix["Matrix: Node 22.x & Node 24.x"]
    subgraph Pipeline["Quality Gate Steps"]
        Matrix --> Install["pnpm install --frozen-lockfile"]
        Install --> TC["pnpm typecheck"]
        TC --> Lint["pnpm check"]
        Lint --> Test["pnpm test:coverage"]
        Test --> Build["pnpm build"]
    end
    Build --> Status["PR Status Check (Green / Red)"]
```

---

## The Guide Repository’s Scheduled Checks

This guide includes a [maintainer workflow](./.github/workflows/ci.yml) that runs marked-snippet validation and all three standalone reference projects on Ubuntu/Windows and Node 22/24 every week, plus a real Chromium check of the built calculator. See [the maintenance guide](./docs/maintaining.md) to run those checks locally. The simpler workflow below is the one to add to your own capstone.

## A Complete GitHub Actions Workflow

This workflow uses the Biome scripts from Chapter 15 (`check`, `typecheck`, `test:coverage`, `build`). Record an exact `packageManager` version in `package.json` as shown in Chapter 3; `pnpm/action-setup` reads that field. Commit `pnpm-lock.yaml` before enabling caching. If you choose ESLint/Prettier instead, replace `pnpm check` with your lint and format-check scripts.

[GitHub Actions](https://github.com/features/actions) is built into GitHub and has plan-dependent quotas and runner pricing; see [GitHub Actions billing](https://docs.github.com/en/billing/concepts/product-billing/github-actions). Create `.github/workflows/ci.yml`:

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
    name: Quality Checks
    runs-on: ubuntu-latest

    strategy:
      matrix:
        node-version: [22.x, 24.x]

    steps:
      - name: Checkout code
        uses: actions/checkout@v4

      - name: Install pnpm
        uses: pnpm/action-setup@v4

      - name: Set up Node.js ${{ matrix.node-version }}
        uses: actions/setup-node@v4
        with:
          node-version: ${{ matrix.node-version }}
          cache: "pnpm"

      - name: Install dependencies
        run: pnpm install --frozen-lockfile

      - name: Type check
        run: pnpm typecheck

      - name: Lint and check formatting
        run: pnpm check

      - name: Run tests with coverage
        run: pnpm test:coverage

      - name: Build
        run: pnpm build
```

### Why This Setup Works So Well

- **`strategy.matrix`**: Runs your entire test suite in parallel on both **Node 22 LTS** and **Node 24 LTS**.
- **`cache: 'pnpm'`**: Caches your downloaded packages keyed by `pnpm-lock.yaml`, which can reduce install time; results depend on cache hits and dependencies.
- **`--frozen-lockfile`**: Refuses to run if someone updated `package.json` without committing the updated `pnpm-lock.yaml`.

### Run CI Locally Before Pushing

Catch failures before waiting for the hosted workflow by running the same checks locally before `git push`:

```bash
pnpm typecheck && pnpm check && pnpm test:coverage && pnpm build
```

_(Want to test the actual `.yml` workflow locally in Docker? Check out [`act`](https://github.com/nektos/act).)_

---

## Checkpoint

**Expected result:** The same type, Biome, coverage, and build commands pass locally. After pushing the workflow and lockfile to your own GitHub repository, its Actions tab shows the job status.

**Explain it:** Does a failed status check prevent merging by itself? Where do you make a check required?

**If stuck:** For a frozen-lockfile failure, compare `package.json` with the committed lockfile. For a missing script, use the Chapter 15 script set or adapt the workflow to the tool choices you actually made. See [the troubleshooting guide](./docs/troubleshooting.md) for command, directory, and port errors.

## What's Next?

Your automated quality gates are locked in. Now let's put them to work as guardrails for AI coding agents in [Chapter 14: LLMs and AI-Powered Development](./14-llms.md).

[← Previous: Logging](./12-logging.md) | [Back to README](./README.md) | [Next: LLMs and AI-Powered Development →](./14-llms.md)
