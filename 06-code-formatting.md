# Chapter 6: Code Formatting

[← Previous: Linting](./05-linting.md) | [Back to README](./README.md) | [Next: Unit Testing with Vitest →](./07-testing.md)

---

Nothing derails a pull request faster than two developers arguing over single vs. double quotes or tabs vs. spaces. A **code formatter** ends the debate by automatically rewriting your files into one consistent style every time you hit Save.

- **Linters (Chapter 5)** care about _logic and bugs_ (`===` vs `==`, unused variables).
- **Formatters (this chapter)** care about _visual layout_ (indentation, quotes, line width, semicolons).

```mermaid
flowchart LR
    Save["1. Save File in Editor (formatOnSave)"] --> Hook["2. Pre-Commit Hook (Format Staged Files)"]
    Hook --> CI["3. CI Pipeline (biome check / prettier --check)"]
    CI --> Clean["Consistent Codebase & Noise-Free Git Diffs"]
```

---

## Core Path: Format with Biome

As introduced in Chapter 5, [Biome](https://biomejs.dev) formats code at Rust speed while matching Prettier's style nearly identically — without needing a separate tool.

Merge these formatter settings into your existing `biome.json`, retaining its file exclusions, VCS integration, and generated schema version:

```json
{
  "$schema": "https://biomejs.dev/schemas/2.6.10/schema.json",
  "formatter": {
    "enabled": true,
    "indentStyle": "space",
    "indentWidth": 2,
    "lineWidth": 100
  },
  "javascript": {
    "formatter": {
      "quoteStyle": "single",
      "semicolons": "always"
    }
  }
}
```

Run `pnpm biome format --write .` (or `pnpm biome check --write .` to lint + format together). Already have Prettier? Migrate in one command with `pnpm biome migrate prettier --write`.

### Turn on Format-on-Save in VSCode

Add this to `.vscode/settings.json` (use `"esbenp.prettier-vscode"` if using Prettier):

```json
{
  "editor.defaultFormatter": "biomejs.biome",
  "editor.formatOnSave": true
}
```

Write messy code on one line, hit `Ctrl+S` / `Cmd+S`, and watch it snap into place.

---

## Checkpoint

**Expected result:** Formatting one source file and saving it again produces no additional formatting changes. `pnpm biome format .` checks formatting without rewriting it.

**Explain it:** Why does CI check formatting while your editor or local fix command writes it?

**If stuck:** If saving does nothing, install/enable the Biome editor extension for this project and select it as the formatter. If two tools keep changing a file, configure only one formatter for that file type. See [the troubleshooting guide](./docs/troubleshooting.md) for command, directory, and port errors.

<details>
<summary>Optional reference: Prettier, oxfmt, and formatter choices</summary>

## Option 1: Prettier — The Industry Classic

[Prettier](https://prettier.io) ([GitHub](https://github.com/prettier/prettier)) is the battle-tested formatter used across millions of repos. It formats TypeScript, JavaScript, JSON, CSS, HTML, and Markdown.

```bash
pnpm add -D prettier
```

Create `.prettierrc`:

```json
{
  "semi": true,
  "singleQuote": true,
  "tabWidth": 2,
  "trailingComma": "es5",
  "printWidth": 100
}
```

And `.prettierignore`:

```text
dist/
node_modules/
pnpm-lock.yaml
```

Run `pnpm prettier --write .` to format your files, or `pnpm prettier --check .` in CI.

> **Using Prettier with ESLint?** Install `pnpm add -D eslint-config-prettier` and place it last in `eslint.config.mjs` so ESLint doesn't yell about formatting rules Prettier owns.

---

## Option 3: oxfmt (Oxc Formatter)

The [Oxc project](https://oxc.rs) also ships **[oxfmt](https://oxc.rs/docs/guide/usage/formatter)**, a Rust formatter targeting Prettier compatibility. Check its current release status and supported file types before adopting it. It's a natural companion if you already use Oxlint.

---

## Recommendations

- **Use Biome** for new projects where you want one fast tool and one config file for both linting and formatting.
- **Use Prettier** if your project uses ESLint or relies on Prettier plugins (like Tailwind class sorting) and broad file-type coverage (Markdown, YAML, HTML).
- **Try oxfmt** when pairing with Oxlint and you want Prettier-compatible output at Rust speeds.
- **Never mix two formatters** on the same files — they will passive-aggressively reformat each other's output forever.

---

</details>

## What's Next?

Your code is clean and linted — now let's prove it actually works in [Chapter 7: Unit Testing with Vitest](./07-testing.md).

[← Previous: Linting](./05-linting.md) | [Back to README](./README.md) | [Next: Unit Testing with Vitest →](./07-testing.md)
