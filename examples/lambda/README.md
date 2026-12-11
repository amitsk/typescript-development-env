# Local Lambda Package Verification

This is the runnable handler from [Chapter 17](../../17-aws-lambda.md), using Node 22.18+ or 24 and pnpm 10.34.10. From the guide repository root:

```bash
cd examples/lambda
pnpm install --frozen-lockfile
pnpm run ci
```

The check type-checks the handler and tests, runs 12 Vitest cases, bundles for Node 22/CommonJS, and loads `dist/create-user.js` in a separate Node process. That last step checks the actual deployment-format artifact, including its bundled Zod dependency, rather than only the TypeScript source.

The package smoke check exercises success, invalid JSON/fields, missing bodies, and base64 decoding. It needs no Docker, SAM installation, AWS credentials, or deployment. This is a local artifact check; it does not certify IAM permissions, API Gateway wiring, or the managed Lambda runtime.

The included `template.yaml` mirrors the chapter’s SAM template. The package smoke test and SAM have separate build commands; use the chapter’s SAM instructions if you later choose to test infrastructure. The handler does not persist users or enforce email uniqueness.
