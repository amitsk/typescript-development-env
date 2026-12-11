import { readdir, readFile } from 'node:fs/promises';
import { dirname, isAbsolute, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import MarkdownIt from 'markdown-it';
import { parseDocument } from 'yaml';

const parser = new MarkdownIt({ html: true });
const normalize = (value) => value.replaceAll('\r\n', '\n').trimEnd();

export async function checkMarkdown(source, file, root) {
  const tokens = parser.parse(source, {});
  const lines = source.split('\n');
  const errors = [];
  let snippet;

  for (const token of tokens) {
    if (token.type === 'html_block' && token.content.trim().startsWith('<!-- snippet:')) {
      if (snippet) errors.push(`Snippet ${snippet} has no code fence`);
      const match = /^<!-- snippet: ([^\s]+) -->$/.exec(token.content.trim());
      snippet = match?.[1];
      if (!snippet) errors.push('Malformed snippet marker');
      continue;
    }
    if (snippet && token.type !== 'fence') {
      errors.push(`Snippet ${snippet} must be immediately followed by a code fence`);
      snippet = undefined;
    }
    if (token.type === 'fence') {
      const closing = lines[token.map[1] - 1]?.replace(/^(\s*>\s*)+/, '').trim();
      const fence = new RegExp(`^${token.markup[0]}{${token.markup.length},}\\s*$`);
      if (!closing || !fence.test(closing))
        errors.push(`Unclosed fence at line ${token.map[0] + 1}`);
      const language = token.info.trim();
      try {
        if (language === 'json') JSON.parse(token.content);
        if (language === 'yaml' || language === 'yml') {
          const document = parseDocument(token.content, { uniqueKeys: true });
          if (document.errors.length)
            throw new Error(document.errors.map((e) => e.message).join('; '));
        }
      } catch (error) {
        errors.push(`Invalid ${language} at line ${token.map[0] + 1}: ${error.message}`);
      }
      if (snippet) {
        const target = resolve(root, snippet);
        const path = relative(root, target);
        if (path.startsWith('..') || isAbsolute(path)) {
          errors.push(`Snippet path is outside the repository: ${snippet}`);
        } else {
          try {
            if (normalize(await readFile(target, 'utf8')) !== normalize(token.content)) {
              errors.push(`Snippet differs from ${snippet} (line ${token.map[0] + 1})`);
            }
          } catch (error) {
            errors.push(`Cannot read snippet ${snippet}: ${error.code}`);
          }
        }
        snippet = undefined;
      }
    }
    for (const child of token.children ?? []) {
      const href = child.attrGet('href') ?? child.attrGet('src');
      if (!href || href.startsWith('#') || /^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(href)) continue;
      try {
        const target = decodeURIComponent(href.split(/[?#]/)[0]);
        if (target) await readFile(resolve(dirname(file), target));
      } catch {
        errors.push(`Missing local link target: ${href}`);
      }
    }
  }
  if (snippet) errors.push(`Snippet ${snippet} has no code fence`);
  return errors;
}

async function markdownFiles(directory) {
  const files = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    if (
      entry.name.startsWith('.') ||
      ['node_modules', 'dist', 'coverage', 'data', 'playwright-report', 'test-results'].includes(
        entry.name,
      )
    )
      continue;
    const path = resolve(directory, entry.name);
    if (entry.isDirectory()) files.push(...(await markdownFiles(path)));
    else if (entry.name.endsWith('.md')) files.push(path);
  }
  return files;
}

async function main() {
  const root = fileURLToPath(new URL('../', import.meta.url));
  const files = await markdownFiles(root);
  const errors = [];
  for (const file of files) {
    for (const error of await checkMarkdown(await readFile(file, 'utf8'), file, root)) {
      errors.push(`${relative(root, file)}: ${error}`);
    }
  }
  // Also parse the real workflow and SAM template, not only their Markdown excerpts.
  for (const path of ['.github/workflows/ci.yml', 'examples/lambda/template.yaml']) {
    const doc = parseDocument(await readFile(resolve(root, path), 'utf8'), { uniqueKeys: true });
    for (const error of doc.errors) errors.push(`${path}: ${error.message}`);
  }
  if (errors.length) {
    console.error(errors.join('\n'));
    process.exitCode = 1;
  } else
    console.log(
      `Checked ${files.length} Markdown files: local links, JSON/YAML, fences, and reference snippets`,
    );
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main();
