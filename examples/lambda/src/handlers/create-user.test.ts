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
