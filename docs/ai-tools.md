# Optional AI Tool Reference

[Back to Chapter 14](../14-llms.md) | [Core project](../15-putting-it-together.md)

Complete the core exercise before choosing additional products. These comparisons and the authentication design exercise are reference material; none is required by the tutorial. Check each linked project for installation and compatibility.

## The AI Coding Toolkit

AI tools evolve fast, so always check their official docs for current setup and pricing. **You only need one editor integration or one terminal agent to start:**

### 1. AI-First Editors & IDE Extensions

- **[GitHub Copilot](https://github.com/features/copilot)** ([docs](https://docs.github.com/en/copilot)): The classic AI pair programmer for VSCode, JetBrains, and Neovim. Great for inline completions, multi-file agent edits, and PR reviews — and available through a student plan for eligible verified students; check [current plan limits](https://docs.github.com/en/copilot/get-started/plans).
- **[Cursor](https://cursor.com)** ([docs](https://cursor.com/docs)): A fork of VSCode with codebase-indexed chat, inline diff edits (`Cmd/Ctrl+K`), and multi-file agent mode built into the editor.

### 2. Terminal & Autonomous Coding Agents

- **[Claude Code](https://github.com/anthropics/claude-code)** ([docs](https://docs.anthropic.com/en/docs/claude-code)): Anthropic's terminal coding agent (`curl -fsSL https://claude.ai/install.sh | bash` or `npm install -g @anthropic-ai/claude-code`, then run `claude`). Reads your repo, edits files, runs `pnpm typecheck` and `vitest`, and iterates until checks pass.
- **[Google Antigravity (`agy`)](https://antigravity.google/docs)**: Google's agentic development platform spanning the `agy` CLI and Antigravity IDE, with sandboxed execution, subagents, skills, and MCP servers.
- **[OpenAI Codex CLI](https://github.com/openai/codex)**: OpenAI's open-source terminal agent (`npm install -g @openai/codex`) that inspects your repo and runs verification commands locally.
- **[GitHub Copilot CLI](https://github.com/github/copilot-cli)**: Brings GitHub Copilot's agent workflows directly into your terminal.
- **[Grok Build](https://github.com/xai-org/grok-build)**: A terminal coding agent with a configurable workflow.

---

### The SDD Ecosystem: OpenSpec, Spec Kit, EGM & Agent Skills

You can practice SDD with plain Markdown files in a `specs/` folder, or use open-source toolkits that standardize the workflow across your coding agents:

#### 1. OpenSpec — Lightweight SDD for New & Existing TypeScript Projects

**[OpenSpec](https://openspec.dev/)** ([`Fission-AI/OpenSpec`](https://github.com/Fission-AI/OpenSpec)) is a lightweight, open-source SDD framework that works across 30+ AI coding tools (Claude Code, Cursor, GitHub Copilot, `agy`, Codex, and more). It shines on both brand-new projects and existing ("brownfield") codebases by separating **current system specs** from **isolated change proposals**:

```text
openspec/
├── config.yaml                  # Project stack & conventions
├── specs/                       # Living source of truth (how the app works today)
└── changes/
    └── add-reset-token/         # Isolated folder for one proposed feature
        ├── proposal.md          # Why we're making this change & scope boundaries
        ├── specs/               # Delta specs (ADDED / MODIFIED / REMOVED requirements)
        ├── design.md            # TypeScript types, schemas & architecture notes
        └── tasks.md             # Step-by-step implementation checklist
```

**Quick setup & commands:**

```bash
npm install -g @fission-ai/openspec@latest
cd my-ts-app
openspec init
```
Inside your AI agent's chat, you drive each feature with slash commands:

- **`/opsx:propose <feature>`** _(or `/opsx:explore` first)_ — Drafts `proposal.md`, delta `specs/`, `design.md`, and `tasks.md` for your review before touching `src/`.
- **`/opsx:apply`** — Executes the checklist in `tasks.md` step by step.
- **`/opsx:archive`** — Merges the completed delta specs into `openspec/specs/` once tests pass.

#### 2. Pointers to Spec Kit, EGM & Addy Osmani's `agent-skills`

Three other open-source projects pair well with OpenSpec as your projects grow:

- **[GitHub Spec Kit (`spec-kit`)](https://github.com/github/spec-kit)** ([speckit.org](https://speckit.org/)): GitHub's open-source SDD toolkit that guides greenfield apps and features through a structured pipeline (`/speckit.constitution` → `/speckit.specify` → `/speckit.plan` → `/speckit.tasks` → `/speckit.implement`).
- **[EGM — Elephant–Goldfish Model](https://egm.dev/)**: An open-source SDD methodology and plugin suite that separates deep-context spec drafting from stateless, zero-context reviewer subagents (`/egm-review`) that cold-audit specs for blind spots before coding begins.
- **[Addy Osmani's `agent-skills`](https://github.com/addyosmani/agent-skills)** ([agenticskills.io](https://agenticskills.io/), [blog](https://addyosmani.com/)): While **[OpenSpec](https://github.com/Fission-AI/OpenSpec)**, **[Spec Kit](https://github.com/github/spec-kit)**, and **[EGM](https://egm.dev/)** define _what_ to build and manage your specification artifacts, Addy Osmani's `agent-skills` complement them by teaching your agent _how_ to execute each engineering step like a senior developer — providing portable `SKILL.md` playbooks and slash commands (`/spec`, `/plan`, `/build`, `/test`, `/review`) for test-first implementation, code simplification, security hardening, and web performance.

---

### Example Specification (`specs/001-reset-token.spec.md`)

Whether you write specs by hand in `specs/` or generate them with `/opsx:propose`, here is what a crisp TypeScript spec looks like:

````markdown
# Spec 001: Single-Use Password Reset Token Service

## 1. Goal & Non-Goals

- **Goal**: Create `src/auth/reset-token.ts` to generate, hash, and verify single-use password reset tokens using `node:crypto`.
- **Non-Goals**: Sending emails or HTTP route wiring.

## 2. Types & Zod Schema

```typescript
import { z } from 'zod';

export const ResetEmailSchema = z.object({
  email: z.string().trim().email(),
});

export type VerifyTokenResult =
  | { ok: true; userId: number }
  | { ok: false; reason: 'INVALID_TOKEN' | 'EXPIRED_TOKEN' | 'ALREADY_USED' };
```

## 3. Rules & Edge Cases

1. `generateResetToken()` returns 32 random bytes as hex (`crypto.randomBytes(32).toString('hex')`).
2. Store only the SHA-256 hex digest in the DB — never the raw token.
3. Tokens expire after **15 minutes** (`900_000` ms) and can only be consumed once.
4. Empty or non-hex inputs return `{ ok: false, reason: 'INVALID_TOKEN' }` without throwing.

## 4. Acceptance Criteria

- [ ] `pnpm typecheck` and `pnpm check` pass with 0 errors
- [ ] `src/auth/reset-token.test.ts` tests happy path, replay (`ALREADY_USED`), expiry (`EXPIRED_TOKEN`), and bad input (`INVALID_TOKEN`)
````

> **Quick pointer on [Zod](https://zod.dev):** Notice `z.object(...)` in the spec above? TypeScript types vanish at runtime, so libraries like Zod validate untrusted data (API bodies, `.env` vars, LLM outputs) at runtime _and_ infer the static TypeScript type (`z.infer<typeof Schema>`) from a single definition.

---

The reset-token spec above is a design exercise, not an authentication implementation ready for deployment. A complete design also needs atomic token consumption to prevent concurrent replay, rate limiting, and responses that do not reveal whether an account exists. Avoid normalizing the whole email address without an explicit application policy.
