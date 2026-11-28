'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const root = path.resolve(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');

test('agent-readable indexes describe public pages without unsupported claims', () => {
  for (const file of ['llms.txt', 'llms-full.txt']) {
    const content = read(file);
    assert.ok(content.trim().length > 0, `${file} must not be empty`);
    for (const expected of [
      'joshmccoy.dev',
      'Josh McCoy',
      'https://joshmccoy.dev/',
      'https://joshmccoy.dev/log/',
      'https://joshmccoy.dev/log/one-job-each/',
      'j0sh.wtf',
      'mccoybuilt.com',
    ]) {
      assert.ok(content.includes(expected), `${file} must mention ${expected}`);
    }
    assert.doesNotMatch(content, /\btel:/i);
    assert.doesNotMatch(content, /agents\.j0sh\.wtf/i);
    assert.doesNotMatch(content, /\bwow\b/i);
    assert.doesNotMatch(content, /\+?\d[\d ().-]{7,}\d/);
    assert.doesNotMatch(content, /\$\s?\d|\b(?:sold|sale)\s+for\b/i);
    assert.doesNotMatch(content, /\b(?:street|st\.|avenue|ave\.|road|rd\.)\b/i);
    assert.doesNotMatch(content, /buyer/i);
  }
});

test('robots explicitly allow the requested AI crawlers and retain the sitemap', () => {
  const robots = read('robots.txt');
  for (const crawler of [
    'GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot',
    'PerplexityBot', 'Google-Extended', 'Applebot-Extended',
  ]) {
    assert.match(robots, new RegExp(`^User-agent: ${crawler}\\nAllow: /$`, 'm'));
  }
  assert.match(robots, /^User-agent: \*\nAllow: \/$/m);
  assert.match(robots, /^Sitemap: https:\/\/joshmccoy\.dev\/sitemap\.xml$/m);
});

test('sitemap contains only the requested indexable pages and new indexes', () => {
  const sitemap = read('sitemap.xml');
  for (const url of [
    'https://joshmccoy.dev/',
    'https://joshmccoy.dev/log/',
    'https://joshmccoy.dev/log/one-job-each/',
    'https://joshmccoy.dev/llms.txt',
    'https://joshmccoy.dev/llms-full.txt',
  ]) {
    assert.ok(sitemap.includes(`<loc>${url}</loc>`), `Missing ${url}`);
  }
  assert.doesNotMatch(sitemap, /case-studies\//i);
  assert.doesNotMatch(sitemap, /<lastmod\b/i);
});
