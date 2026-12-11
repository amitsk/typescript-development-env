import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

// Load the bundled artifact with the same CommonJS module system as the template.
const require = createRequire(import.meta.url);
const { handler } = require('../dist/create-user.js');
assert.equal(typeof handler, 'function');

const payload = JSON.stringify({ name: 'Alice', email: 'alice@example.com' });
const success = await handler({ body: payload });
assert.equal(success.statusCode, 201);
assert.equal(JSON.parse(success.body).email, 'alice@example.com');
assert.match(JSON.parse(success.body).id, /^[0-9a-f-]{36}$/);

for (const body of [undefined, '{', 'null', '{"name":42,"email":"invalid"}']) {
  const response = await handler({ body });
  assert.equal(response.statusCode, 400);
  assert.equal(response.headers['Content-Type'], 'application/json');
  assert.equal(typeof JSON.parse(response.body).error, 'string');
}
const encoded = Buffer.from(payload).toString('base64');
assert.equal((await handler({ body: encoded, isBase64Encoded: true })).statusCode, 201);
console.log('Bundled Lambda handler passed success, invalid-input, and base64 checks');
