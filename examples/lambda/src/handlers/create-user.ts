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
