'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const repoRoot = path.resolve(__dirname, '..');
const homepagePath = path.join(repoRoot, 'index.html');
const sitemapPath = path.join(repoRoot, 'sitemap.xml');
const localCaseStudy = '/case-studies/bot-team/';
const j0shCaseStudy = 'https://j0sh.wtf/case-studies/bot-team/';

function read(filePath) {
  assert.ok(fs.existsSync(filePath), `Expected ${filePath} to exist`);
  return fs.readFileSync(filePath, 'utf8');
}

function anchorHrefs(html) {
  return [...html.matchAll(/<a\b[^>]*\bhref\s*=\s*(?:"([^"]*)"|'([^']*)')/gi)].map(
    (match) => match[1] ?? match[2],
  );
}

test('homepage links to the local bot-team case study', () => {
  assert.ok(
    anchorHrefs(read(homepagePath)).includes(localCaseStudy),
    `Expected the homepage to link to ${localCaseStudy}`,
  );
});

test('homepage no longer links to the j0sh.wtf bot-team case study', () => {
  assert.ok(
    !anchorHrefs(read(homepagePath)).includes(j0shCaseStudy),
    `Expected the homepage not to link to ${j0shCaseStudy}`,
  );
});

test('sitemap lists the local bot-team case study', () => {
  assert.match(
    read(sitemapPath),
    /<loc>https:\/\/joshmccoy\.dev\/case-studies\/bot-team\/<\/loc>/,
  );
});

test('homepage no longer says the bot-team write-up stays on j0sh.wtf', () => {
  assert.doesNotMatch(read(homepagePath), /stays on j0sh\.wtf/i);
});
