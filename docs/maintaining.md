# Maintaining the Runnable Examples

[Back to README](../README.md) | [Review and verification record](../REVIEW.md)

Use Node 24 (or Node 22.18+) and pnpm **10.34.10**. Each example is standalone with a separate committed lockfile. There is intentionally no workspace configuration for learners to understand.

From the repository root:

```bash
pnpm install --frozen-lockfile
pnpm --dir examples/capstone install --frozen-lockfile
pnpm --dir examples/sqlite install --frozen-lockfile
pnpm --dir examples/lambda install --frozen-lockfile
pnpm run ci
```

| Command                               | What it verifies                                                                                                                                                                        |
| ------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm check:docs`                     | Local Markdown links, JSON/YAML examples, closed fences, marked snippet equality, and real CI/SAM YAML syntax. It does not check external URL availability or execute every code fence. |
| `pnpm test:docs`                      | Regression cases for snippet drift, Windows newlines, broken links, invalid JSON/YAML, and missing fences.                                                                              |
| `pnpm check`                          | Formatting and linting of supported source/config files. Run `pnpm check:write`, inspect its diff, and rerun checks to fix safe issues.                                                 |
| `pnpm --dir examples/capstone run ci` | Browser project type checking, lint/format, calculator coverage, and Vite production build.                                                                                             |
| `pnpm --dir examples/sqlite run ci`   | Type checks, persistence/constraint/rollback tests on temporary files, and the emitted Node build.                                                                                      |
| `pnpm --dir examples/lambda run ci`   | Handler type checks and tests, a Node 22/CommonJS bundle, and a separate process loading/exercising that bundle. No AWS access.                                                         |

For a real browser check:

```bash
pnpm exec playwright install chromium
pnpm test:browser
```

On Linux/WSL, add `--with-deps` to the browser installer if system libraries are missing; it may need administrator access. Playwright builds the capstone, starts a preview server on port 4173 with `--strictPort`, checks the rendered result and browser errors in Chromium, and shuts down the server. Stop any preview process you previously started on that port.

## Keep Documentation and Code Together

A marker such as `<!-- snippet: examples/capstone/src/calculator.ts -->` immediately before a fenced block means that block must match the whole referenced file, ignoring only CRLF line endings and trailing whitespace. Update both the reference and the snippet in the same change. The parser also checks JSON/YAML inside blockquotes and permits nested fences in Markdown examples.

The marked files cover Chapter 15’s TypeScript sources/config, Chapter 11’s SQL migration/demo, and Chapter 17’s handler/tests/config/template. Other framework/library snippets are explanatory references and do not have executable validation yet.

Review dependency changes deliberately: update the relevant package file, regenerate its lockfile with `pnpm install`, rerun all applicable checks, and record the tested versions in `REVIEW.md`. Do not update a lockfile solely to bypass an unexplained install failure. The tutorial’s major-version install commands are learning instructions; the references’ lockfiles are the reproducible check target.

## Scheduled and Platform Checks

[The workflow](../.github/workflows/ci.yml) runs the full local verification command on Ubuntu and Windows with Node 22.x and 24.x, plus the Chromium production check on Ubuntu/Node 24. It runs on pull requests, pushes to `main`, manual dispatch, and weekly on Monday at 08:23 UTC. GitHub schedules use the default branch and can be delayed or disabled for inactive repositories; enable Actions and configure required checks in repository settings.

The workflow is committed configuration, not evidence of a completed hosted run. Local results and remaining platform limitations belong in the [verification record](../REVIEW.md). See [Windows/WSL setup](./windows-wsl.md) for the learner walkthrough. Database integration with a deployed API, TanStack Start, and cloud deployment remain separate optional exercises.
