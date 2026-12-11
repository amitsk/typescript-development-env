# Chapter 8: Building with Vite

[← Previous: Unit Testing with Vitest](./07-testing.md) | [Back to README](./README.md) | [Next: Putting It All Together →](./15-putting-it-together.md)

---

Browsers don't speak TypeScript, and they don't want to download 400 separate `.js` files over slow mobile Wi-Fi. A **build tool** compiles your TypeScript, bundles your modules, strips unused code (**tree-shaking**), and minifies assets for production.

Historically, developers used **Webpack** — a tool so complex that "Webpack config engineer" was practically a full-time job. Today, the standard for new projects is **[Vite](https://vite.dev)** ([GitHub](https://github.com/vitejs/vite), French for "fast").

---

## How Vite Works

Vite splits development and production into two specialized modes:

```mermaid
flowchart TD
    subgraph DevMode["Development Mode (pnpm dev)"]
        D1["Browser Requests ES Module"] --> D2["Vite Dev Server (Transforms TypeScript on demand)"]
        D2 --> D3["Instant HMR Update in Browser"]
    end

    subgraph ProdMode["Production Build (pnpm build)"]
        P1["Source Files (.ts / .tsx)"] --> P2["tsc --noEmit (Full Type Verification)"]
        P2 --> P3["Vite Bundler (Tree-shake, Minify, Hash Assets)"]
        P3 --> P4["Optimized dist/ Bundle"]
    end
```

- **Development (`pnpm dev`)**: Serves native ES Modules directly to the browser and transforms TypeScript on demand. Server startup is instant, and **Hot Module Replacement (HMR)** updates your UI in milliseconds without losing component state.
- **Production (`pnpm build`)**: Uses a bundler to tree-shake, minify, and output cache-busted files (like `index-Bx3Qk2rA.js`) into `dist/`.

> **Crucial catch:** Vite's TypeScript transform removes types for speed — it does **not** type-check them! Always pair `vite build` with `tsc --noEmit`:
>
> ```json
> {
> "scripts": {
>   "dev": "vite",
>   "build": "tsc --noEmit && vite build",
>   "preview": "vite preview",
>   "typecheck": "tsc --noEmit"
> }
> }
> ```

---

Vite 8 uses Rolldown and Oxc; older Vite releases used Rollup and esbuild. The distinction does not change the need for a separate type check. See [Vite’s migration guide](https://vite.dev/guide/migration.html).

## Scaffolding & Configuring a Vite Project

Spin up a new project in seconds:

```bash
pnpm create vite@8 my-app --template vanilla-ts
cd my-app
pnpm install
pnpm add -D vite@8
pnpm dev
```

## Quick Reference

```bash
pnpm create vite          # Scaffold a new Vite project
pnpm dev                  # Start dev server with instant HMR (http://localhost:5173)
pnpm build                # Run tsc --noEmit && bundle into dist/
pnpm preview              # Test the production dist/ build locally
```

---

## Checkpoint

**Expected result:** `pnpm dev` serves the app at its printed URL. After adding the type-check/build script above, `pnpm build` creates `dist/`, and `pnpm preview` serves that build locally.

**Explain it:** Why can a Vite dev server run even when `tsc --noEmit` fails? What is the difference between development and preview?

**If stuck:** If port 5173 is occupied, use the next URL Vite prints or `pnpm dev --port 5174`. If the React config fails in a vanilla project, remove that optional config or use a separate React template. See [the troubleshooting guide](./docs/troubleshooting.md) for command, directory, and port errors.

<details>
<summary>Optional reference: React configuration and import aliases</summary>

The vanilla template needs no Vite config. For a **separate React project**, scaffold with `pnpm create vite@8 my-react-app --template react-ts`; it includes the React plugin used below. Add `@types/node` if your config uses Node built-ins. Here is an optional `vite.config.ts`:

```typescript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      // Let "@/components/Button" point to "src/components/Button" (ESM-safe)
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  build: {
    outDir: 'dist',
    sourcemap: true,
  },
});
```

---

A Vite alias changes bundler resolution only. If you use `@/` imports, also add `"baseUrl": "."` and `"paths": { "@/*": ["src/*"] }` to the relevant TypeScript config so the editor and `tsc` agree. `vite preview` is a local check, not a production web server.

</details>

## What's Next?

Build the complete browser project in [Chapter 15](./15-putting-it-together.md). After that, [Chapter 9](./09-fastify.md) starts the optional backend track.

[← Previous: Unit Testing with Vitest](./07-testing.md) | [Back to README](./README.md) | [Next: Putting It All Together →](./15-putting-it-together.md)
