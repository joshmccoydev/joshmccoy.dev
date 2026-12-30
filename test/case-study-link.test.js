'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const repoRoot = path.resolve(__dirname, '..');
const redirectsPath = path.join(repoRoot, '_redirects');
const homepagePath = path.join(repoRoot, 'index.html');
const j0shTarget = 'https://j0sh.wtf/case-studies/bot-team/';

function readFile(filePath) {
  assert.ok(fs.existsSync(filePath), `Expected ${filePath} to exist`);
  return fs.readFileSync(filePath, 'utf8');
}

function getAttribute(tag, attributeName) {
  const escapedName = attributeName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = tag.match(
    new RegExp(
      `\\b${escapedName}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`,
      'i',
    ),
  );

  return match ? (match[1] ?? match[2] ?? match[3] ?? null) : null;
}

function findAnchors(html) {
  return [...html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)].map((match) => ({
    href: getAttribute(match[0], 'href'),
    text: match[2].replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim(),
  }));
}

test('the case study path no longer redirects to j0sh.wtf', () => {
  const rules = readFile(redirectsPath)
    .split(/\r?\n/)
    .map((line) => line.trim().split(/\s+/))
    .filter((parts) => parts.length >= 3 && !parts[0].startsWith('#'));

  assert.ok(
    !rules.some(([, ruleTarget]) => ruleTarget === j0shTarget),
    `Expected no redirect to ${j0shTarget}`,
  );
});

test('homepage links to the local case study with the required text', () => {
  const anchors = findAnchors(readFile(homepagePath));

  assert.ok(
    anchors.some(
      (anchor) =>
        anchor.href === '/case-studies/bot-team/' &&
        anchor.text === 'how i run my work',
    ),
    'Expected an anchor to /case-studies/bot-team/ with text "how i run my work"',
  );
});

test('homepage no longer links to the j0sh.wtf case study', () => {
  const hrefs = findAnchors(readFile(homepagePath)).map((anchor) => anchor.href);

  assert.ok(
    !hrefs.includes(j0shTarget),
    `Expected homepage anchors not to include ${j0shTarget}`,
  );
});
