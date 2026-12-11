# Chapter 14: LLMs and AI-Powered Development

[Back to README](./README.md) | [Core project](./15-putting-it-together.md)

This is an optional extension after the [calculator capstone](./15-putting-it-together.md). Keep using your existing editor and test commands; no new framework or AI product is required.

## Start with One Small Change

Follow your course or employer’s AI policy. Keep credentials and private data out of prompts, review proposed shell commands and diffs, and ask for an explanation of code you cannot yet maintain.

Try this request with whichever assistant you already have:

```text
In src/calculator.test.ts, add cases for divide(-10, 2) and divide(0, 2).
Explain the expected results before making changes. Keep the existing API.
Run pnpm test:run and pnpm typecheck, and report what you actually ran.
```

Before accepting the change, predict the results yourself: `-5` and `0`. Read the assertions, run the commands, and inspect `git diff`. Passing tests are evidence about the tested cases, not proof that generated code is correct.

## Use a Short Written Spec for Larger Changes

Chat history is not a reliable project specification. Keep a small contract in `specs/` when a change has several edge cases. For example:

```markdown
# Percentage calculation

- Return a number rounded to two decimal places.
- Reject a zero whole with an error.
- Preserve negative values rather than silently clamping them.
- Verify normal, fractional, negative, and zero-whole cases with Vitest.
```

A repository instruction file such as [AGENTS.md](https://agents.md/) can list the stack and exact checks. File names, loading behavior, and precedence vary by agent, so consult the tool’s documentation. A plain spec and the same type/lint/test checks you already understand are enough to start.

## Checkpoint

**Expected result:** A small diff with assertions you can explain, plus passing `pnpm test:run` and `pnpm typecheck`.

**Explain it:** Could a generated test pass while preserving an incorrect requirement? Describe how you would check the expected result independently.

**If stuck:** Reduce the request to one function. Ask for the reasoning in plain language, compare it with the spec, and run the project’s checks yourself. For a missing command, use [the troubleshooting guide](./docs/troubleshooting.md).

## Optional Reference

The [AI tools and specification workflows reference](./docs/ai-tools.md) retains comparisons of editors, terminal agents, OpenSpec, Spec Kit, EGM, and agent skills, along with an advanced design exercise. Adopt an extra tool when it solves a problem you have encountered, rather than treating the catalog as an installation checklist.

[Back to README](./README.md) | [Core project](./15-putting-it-together.md)
