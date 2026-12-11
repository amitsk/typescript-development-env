import assert from 'node:assert/strict';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { checkMarkdown } from './check-docs.mjs';

test('snippet validation detects drift and accepts Windows line endings', async () => {
  const root = await mkdtemp(join(tmpdir(), 'guide-snippet-'));
  try {
    await writeFile(join(root, 'example.ts'), 'export const answer = 42;\r\n');
    const source =
      '<!-- snippet: example.ts -->\n\n```typescript\nexport const answer = 42;\n```\n';
    assert.deepEqual(await checkMarkdown(source, join(root, 'README.md'), root), []);
    const errors = await checkMarkdown(
      source.replace('= 42', '= 0'),
      join(root, 'README.md'),
      root,
    );
    assert.match(errors.join('\n'), /Snippet differs/);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('broken links and invalid JSON fail even in a blockquote', async () => {
  const errors = await checkMarkdown(
    '[Missing](./missing.md)\n\n> ```json\n> {bad}\n> ```',
    '/tmp/guide/README.md',
    '/tmp/guide',
  );
  assert.match(errors.join('\n'), /Missing local link/);
  assert.match(errors.join('\n'), /Invalid json/);
});

test('duplicate YAML keys and an unclosed code fence fail', async () => {
  const errors = await checkMarkdown(
    '```yaml\nname: CI\nname: Other\n',
    '/tmp/guide/README.md',
    '/tmp/guide',
  );
  assert.match(errors.join('\n'), /Unclosed fence/);
  assert.match(errors.join('\n'), /Invalid yaml/);
});

test('a marker without a fence cannot silently stop checking a snippet', async () => {
  const errors = await checkMarkdown(
    '<!-- snippet: example.ts -->\n\nAn intervening paragraph.\n',
    '/tmp/guide/README.md',
    '/tmp/guide',
  );
  assert.match(errors.join('\n'), /must be immediately followed/);
});
