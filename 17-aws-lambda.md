# Chapter 17: AWS Lambda with TypeScript

[← Previous: Using This Setup for JavaScript Projects](./16-javascript.md) | [Back to README](./README.md)

---

> **Optional extension:** Finish the [core capstone](./15-putting-it-together.md) first. This chapter is not a prerequisite for it.

Why pay for a server 24/7 when your side project only gets traffic when you show it to your friends? **AWS Lambda** is serverless computing: you upload a TypeScript function, AWS runs it only when an event arrives (an HTTP request, an SQS queue message, an S3 file upload), scales it automatically from zero to thousands of instances, and charges based on requests, duration, and other usage. API Gateway, logs, storage, and networking can add separate charges.

TypeScript shines on Lambda because deploying to the cloud to discover you typed `event.body.usreId` instead of `userId` is painful. The `@types/aws-lambda` package gives you compile-time autocomplete for every AWS event payload.

```mermaid
flowchart LR
    Client["HTTP Client / SQS Queue"] --> Trigger["API Gateway HTTP API / Event Trigger"]
    Trigger --> Lambda["AWS Lambda Function (TypeScript + @types/aws-lambda)"]
    Lambda -. "Optional persistence, not implemented below" .-> DDB[("Amazon DynamoDB")]
    Lambda --> CW["CloudWatch Logs (Structured JSON)"]
```

---

## Verify the Local Reference First

From this guide’s repository root, run:

```bash
pnpm --dir examples/lambda install --frozen-lockfile
pnpm --dir examples/lambda run ci
```

The [reference package](./examples/lambda/README.md) checks types and handler tests, creates a Node 22/CommonJS bundle, then loads and exercises the built artifact in a separate process. It requires no AWS account, SAM, or Docker. The handler, tests, TypeScript config, and SAM template below are checked against these reference files for drift. Infrastructure setup remains an optional next step.

## Project Setup

Install the [AWS CLI](https://docs.aws.amazon.com/cli/latest/userguide/install-cliv2.html) and [AWS SAM CLI](https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/install-sam-cli.html) (`brew install awscli aws-sam-cli` on macOS), then initialize your project:

```bash
mkdir my-lambda-app && cd my-lambda-app
pnpm init
pnpm add zod@4
pnpm add -D typescript@5 @types/node@22 @types/aws-lambda esbuild oxlint @biomejs/biome@2 vitest@4
pnpm biome init
```

---

## Spec First, Then Code

Serverless bugs are expensive: you cannot SSH into a Lambda to poke around, and a wrong DynamoDB key or missing IAM permission may only fail in the cloud. Use the **Spec-Driven Development (SDD)** workflow from [Chapter 14](./14-llms.md) — and the bootstrap spec pattern from [Chapter 15](./15-putting-it-together.md) — before writing handlers. A useful Lambda spec covers:

- **Trigger & contract:** API Gateway HTTP API event, request body/query/path schema, status codes, and error shape.
- **Typed inputs/outputs:** `APIGatewayProxyEventV2`, `APIGatewayProxyResultV2`, `SQSEvent`, and friends from `@types/aws-lambda`.
- **Data & access patterns:** DynamoDB table, `PK`/`SK` layout, indexes, and required IAM permissions.
- **Retries & idempotency:** what happens when the same event is delivered twice.
- **Limits:** timeout, memory, payload size, and concurrency.
- **Verification:** `pnpm typecheck`, Vitest handler tests, `sam local start-api` smoke test, and `sam deploy` to a sandbox stack.

```markdown
# Spec 001: Create User Endpoint

## Goal

Handle `POST /users` and return the created user.

## Rules & Edge Cases

- Missing `name` or `email` returns `400` with `{ "error": "..." }`.
- Valid input returns `201` with `{ id: <uuid>, name, email }`.
- Persistence and duplicate-email checks are out of scope; repeated requests create new IDs.
- Handler must finish well under the configured 30-second timeout.

## Verification

- [ ] `pnpm typecheck` passes
- [ ] Vitest tests cover `201`, malformed JSON, missing fields, and invalid types (`400`)
- [ ] `sam local start-api` returns the expected responses
```

Then implement against the spec plus an `AGENTS.md` file ([Chapter 15](./15-putting-it-together.md)), and verify with `pnpm typecheck`, Vitest, and `sam local start-api` before deploying.

---

## Writing a Typed Lambda Handler

Create `src/handlers/create-user.ts`. The AWS event types describe the API Gateway envelope; they do not validate JSON inside `event.body`. This handler explicitly checks the input at runtime:

<!-- snippet: examples/lambda/src/handlers/create-user.ts -->

```typescript
import { randomUUID } from 'node:crypto';
import type { APIGatewayProxyEventV2, APIGatewayProxyResultV2 } from 'aws-lambda';
import { z } from 'zod';

const CreateUserSchema = z.object({
  name: z.string().trim().min(1),
  email: z.email(),
});

const jsonResponse = (statusCode: number, body: unknown): APIGatewayProxyResultV2 => ({
  statusCode,
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
});

export const handler = async (event: APIGatewayProxyEventV2): Promise<APIGatewayProxyResultV2> => {
  if (!event.body) {
    return jsonResponse(400, { error: 'Request body is required' });
  }

  let input: unknown;
  try {
    const text = event.isBase64Encoded
      ? Buffer.from(event.body, 'base64').toString('utf8')
      : event.body;
    input = JSON.parse(text);
  } catch {
    return jsonResponse(400, { error: 'Request body must be valid JSON' });
  }

  const result = CreateUserSchema.safeParse(input);
  if (!result.success) {
    return jsonResponse(400, { error: 'A non-empty name and valid email are required' });
  }

  const user = { id: randomUUID(), ...result.data };
  return jsonResponse(201, user);
};
```

_(Need other triggers? `@types/aws-lambda` also exports `SQSEvent`, `S3Event`, `SNSEvent`, `DynamoDBStreamEvent`, and `EventBridgeEvent`.)_

---

## Infrastructure as Code with AWS SAM (`template.yaml`)

**AWS SAM** defines infrastructure and can bundle TypeScript with `esbuild`. The template below creates a function and HTTP API only: it does not create a DynamoDB table, persist users, or enforce uniqueness. Choose a different endpoint contract before using this in a real user service.

<!-- snippet: examples/lambda/template.yaml -->

```yaml
AWSTemplateFormatVersion: "2010-09-09"
Transform: AWS::Serverless-2016-10-31
Description: TypeScript Lambda Service

Globals:
  Function:
    Runtime: nodejs22.x
    Architectures: [arm64]
    Timeout: 30
    MemorySize: 256

Resources:
  CreateUserFunction:
    Type: AWS::Serverless::Function
    Properties:
      CodeUri: .
      Handler: create-user.handler
      Events:
        CreateUser:
          Type: HttpApi
          Properties:
            Path: /users
            Method: POST
    Metadata:
      BuildMethod: esbuild
      BuildProperties:
        EntryPoints:
          - src/handlers/create-user.ts
        Format: cjs
        Target: es2022
```

### Build, Test Locally & Deploy

```bash
pnpm exec sam build              # Adds local esbuild to PATH for SAM
sam local start-api              # Starts local API Gateway on http://localhost:3000 (uses Docker)
sam deploy --guided              # Creates billable AWS resources; use a sandbox account
```

---

The local API requires a running Docker engine. For cloud deployment, configure AWS credentials and a region first, and use a sandbox account with an AWS Budget alert. This template uses Node 22 on Lambda independently of the Node 24 local toolchain. Check [supported Lambda runtimes](https://docs.aws.amazon.com/lambda/latest/dg/lambda-runtimes.html) before deployment. After testing, remove the stack using `sam delete --stack-name <your-stack-name>` and check for retained resources. SAM’s Node builder uses its own dependency installation process; a pnpm lockfile alone does not make the SAM artifact reproducible. See [SAM’s esbuild documentation](https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/serverless-sam-cli-using-build-typescript.html).

## Fast Linting, Formatting & Unit Testing

In Chapter 15 we used Biome for everything. Here's another popular high-speed combo for serverless projects: **Oxlint** for linting + **Biome** (or **oxfmt**) for formatting, and **Vitest** for unit testing handlers without needing Docker or AWS credentials:

<!-- snippet: examples/lambda/src/handlers/create-user.test.ts -->

```typescript
// src/handlers/create-user.test.ts

import type { APIGatewayProxyEventV2 } from 'aws-lambda';
import { describe, expect, it } from 'vitest';
import { handler } from './create-user';

// Partial fixtures are sufficient here: this handler reads only body and isBase64Encoded.
const eventWith = (body?: string, isBase64Encoded = false): APIGatewayProxyEventV2 =>
  ({ ...(body === undefined ? {} : { body }), isBase64Encoded }) as APIGatewayProxyEventV2;

describe('createUser handler', () => {
  it('returns a JSON user for a valid payload', async () => {
    const res = await handler(
      eventWith(JSON.stringify({ name: 'Alice', email: 'alice@example.com' })),
    );
    expect(res).toMatchObject({ statusCode: 201, headers: { 'Content-Type': 'application/json' } });
    if (typeof res === 'string' || !res.body) throw new Error('Expected a JSON body');
    expect(JSON.parse(res.body)).toMatchObject({ id: expect.any(String), name: 'Alice' });
  });

  it.each([
    undefined,
    '',
    '{',
    'null',
    '[]',
    '42',
    '{}',
    '{"name":42,"email":"alice@example.com"}',
    '{"name":"  ","email":"alice@example.com"}',
    '{"name":"Alice","email":"invalid"}',
  ])('returns 400 for invalid body %s', async (body) => {
    expect(await handler(eventWith(body))).toMatchObject({ statusCode: 400 });
  });

  it('decodes a base64-encoded request body', async () => {
    const body = Buffer.from('{"name":"Alice","email":"alice@example.com"}').toString('base64');
    expect(await handler(eventWith(body, true))).toMatchObject({ statusCode: 201 });
  });
});
```

Create `tsconfig.json` (SAM emits CommonJS; this example keeps pnpm init’s default package type):

<!-- snippet: examples/lambda/tsconfig.json -->

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "CommonJS",
    "moduleResolution": "Node",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "noEmit": true,
    "types": ["node"]
  },
  "include": ["src/**/*.ts"]
}
```

Add these `package.json` scripts:

```json
{
  "scripts": {
    "build": "sam build",
    "typecheck": "tsc --noEmit",
    "lint": "oxlint src/",
    "format": "biome format --write src/",
    "format:check": "biome format src/",
    "test:run": "vitest run",
    "local": "sam local start-api",
    "deploy": "sam deploy"
  }
}
```

---

## Recommendations: When to Choose Lambda + DynamoDB vs. Fastify + Postgres

- **Choose AWS Lambda + DynamoDB** for event-driven pipelines (SQS queues, S3 uploads, webhooks), bursty or unpredictable traffic, and side projects where scale-to-zero can reduce compute cost. It does not guarantee a zero bill; estimate all services you enable.
- **Choose Fastify + PostgreSQL (Drizzle/Prisma)** for steady-traffic APIs, apps requiring complex relational SQL joins, or teams that want portable Docker deployments across any cloud provider.

---

## Conclusion — You Made It!

You now have a complete, professional TypeScript setup in your toolkit: Node LTS management, pnpm, Git workflows, linting, formatting, Vitest, Vite, Fastify, TanStack Start, type-safe databases, structured logging, GitHub Actions CI/CD, Spec-Driven AI development, and serverless AWS Lambda.

Pick a project idea, write a quick spec, run `pnpm create vite`, and go build something awesome!

[← Previous: Using This Setup for JavaScript Projects](./16-javascript.md) | [Back to README](./README.md)
