# Chapter 10: Full-Stack with TanStack Start

[← Previous: REST APIs with Fastify](./09-fastify.md) | [Back to README](./README.md) | [Next: Database Libraries →](./11-databases.md)

---

> **Optional extension:** Finish the [core capstone](./15-putting-it-together.md) first. This chapter is not a prerequisite for it.

Building a separate Fastify API and React SPA is great when your API serves mobile apps, third-party developers, and a web frontend. But if you're building a web app where the frontend and backend live together, maintaining two repos means keeping types in sync twice.

**Full-stack frameworks** put your UI and server logic in one project so database types flow straight into your React components automatically.

```mermaid
flowchart TD
    subgraph Split["Split Architecture (Fastify + React SPA)"]
        SPA["React SPA (Vite)"] -- "HTTP fetch (Manual Types)" --> API["Fastify REST API"]
        API --> DB1[("Database")]
    end

    subgraph FullStack["Full-Stack Architecture (TanStack Start)"]
        UI["React Route Component"] -- "Route.useLoaderData() (Auto-Typed)" --> Loader["Route Loader / createServerFn()"]
        Loader --> DB2[("Database")]
    end
```

---

## Why TanStack Start?

[TanStack Start](https://tanstack.com/start) ([GitHub](https://github.com/TanStack/router)) combines **Vite** with **TanStack Router** — the most type-safe router in the React ecosystem:

- **File-based, 100% inferred routing**: Create `src/routes/users/$userId.tsx` and `/users/:userId` exists through the generated route tree, with `params.userId` typed as `string`. Mistype a `<Link to="/usres">` URL and `tsc` catches it immediately.
- **Server Functions (`createServerFn`)**: Write server-only functions (database queries, secret API calls) and call them from React loaders or components like normal async TypeScript functions — zero manual `fetch()` boilerplate.

---

## Scaffolding & Structure

This optional chapter assumes basic React components, props, and JSX. Use a separate folder and the [current Start initializer](https://tanstack.com/start/latest/docs/framework/react/getting-started). Choose a React Start project named `my-fullstack-app` and pnpm when prompted:

```bash
pnpm dlx @tanstack/cli@latest create
cd my-fullstack-app
pnpm install
pnpm dev
```

Key files in `src/`:

- `src/routes/__root.tsx` — Root layout wrapping every page (`<Outlet />`)
- `src/routes/index.tsx` — Home page (`/`)
- `src/routes/users/$userId.tsx` — Dynamic route (`/users/:userId`)
- `src/server/` — Server-only functions and database queries

---

## Server Functions + Route Loaders in Action

1. Define a server function in `src/server/users.ts`:

```typescript
import { createServerFn } from '@tanstack/react-start';

export interface User {
  id: number;
  name: string;
  email: string;
}

const usersData: User[] = [
  { id: 1, name: 'Alice', email: 'alice@example.com' },
  { id: 2, name: 'Bob', email: 'bob@example.com' },
];

// Runs strictly on the server; never bundled into browser JS
export const getUsers = createServerFn().handler(async (): Promise<User[]> => {
  return usersData;
});
```

2. Call it from a route loader in `src/routes/users/index.tsx`:

```typescript
import { createFileRoute } from '@tanstack/react-router';
import { getUsers } from '../../server/users';

export const Route = createFileRoute('/users/')({
  loader: () => getUsers(),
  component: UsersPage,
});

function UsersPage() {
  // Automatically inferred as User[] — no manual type annotations!
  const users = Route.useLoaderData();

  return (
    <ul>
      {users.map((u) => (
        <li key={u.id}>{u.name} ({u.email})</li>
      ))}
    </ul>
  );
}
```

Rename `email` to `contactEmail` in `User`, and TypeScript immediately points to `u.email` in your React component.

---

Start the dev server to generate route types before checking newly created routes. A `server/` directory is an organizational convention, not a security boundary: only server-function handlers and explicitly server-only modules are excluded from client execution. Server functions are reachable over the network; validate inputs and enforce authentication/authorization inside them. Keep secrets out of shared module scope.

## Recommendations: TanStack Start vs. Fastify + SPA

- **Choose TanStack Start** when building a web-first application where you want SSR, file-based routing, and automatic end-to-end type safety in a single deployment.
- **Choose Fastify + a separate Vite SPA** when your backend API also serves iOS/Android apps, public webhooks, or other backend services, or when frontend and backend teams deploy independently.

---

## What's Next?

Hardcoded arrays like `usersData` disappear every time the server restarts. Let's hook up a real database in [Chapter 11: Database Libraries](./11-databases.md).

[← Previous: REST APIs with Fastify](./09-fastify.md) | [Back to README](./README.md) | [Next: Database Libraries →](./11-databases.md)
