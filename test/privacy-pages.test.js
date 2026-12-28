'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const root = path.resolve(__dirname, '..');

const PAGES = [
  {
    file: 'daymarker/privacy.html',
    title: 'Privacy Policy - Daymarker · joshmccoy.dev',
    url: 'https://joshmccoy.dev/daymarker/privacy',
    otherUrl: 'https://joshmccoy.dev/shift-ledger/privacy',
    expectedMain: `
Privacy Policy - Daymarker
Effective date: December 28, 2026
Publisher: Josh McCoy
Contact: hi@joshmccoy.dev
Policy URL: https://joshmccoy.dev/daymarker/privacy
Summary
Daymarker is an offline-first day counter. Your events, dates, and theme choices stay on your device. We do not collect, transmit, sell, or share personal data.
Data stored on your device
When you add an event, pick a repeat rule, or configure a home screen widget, Daymarker stores that information locally on your phone (and in your device's local widget storage so your home screen widgets can update). We cannot see, access, or recover this data because it never leaves your device.
No accounts, ads, or tracking
- Daymarker does not require an account or sign-in.
- Daymarker contains no third-party advertising SDKs.
- Daymarker contains no third-party analytics, crash-reporting, or behavioral tracking SDKs.
In-app purchases
Daymarker offers an optional one-time in-app purchase ($4.99 USD, or localized store equivalent) processed directly by Apple (App Store / StoreKit) on iOS or Google (Google Play Billing) on Android. We do not collect or store your payment card details or billing address. Your device checks purchase status and Restore Purchases directly with Apple or Google, and stores your entitlement status locally so the app works offline.
Deleting your data
You can delete any event inside Daymarker at any time, or uninstall the app to remove all local app data from your device.
Children's privacy
Because Daymarker does not collect personal information from any user, we do not knowingly collect personal information from children.
Changes to this policy
If we update this policy, we will post the revised version at https://joshmccoy.dev/daymarker/privacy and update the effective date above.
Contact
If you have questions about this privacy policy, email hi@joshmccoy.dev.
`,
  },
  {
    file: 'shift-ledger/privacy.html',
    title: 'Privacy Policy - Shift Ledger · joshmccoy.dev',
    url: 'https://joshmccoy.dev/shift-ledger/privacy',
    otherUrl: 'https://joshmccoy.dev/daymarker/privacy',
    expectedMain: `
Privacy Policy - Shift Ledger
Effective date: December 28, 2026
Publisher: Josh McCoy
Contact: hi@joshmccoy.dev
Policy URL: https://joshmccoy.dev/shift-ledger/privacy
Summary
Shift Ledger is an offline-first hours tracker. Your jobs, hourly rates, shift logs, breaks, and widget settings stay on your device. We do not collect, transmit, sell, or share personal data.
Data stored on your device
When you clock in, edit a shift, set an hourly rate, or configure a home screen status widget, Shift Ledger stores that data locally on your phone (and in local widget storage so your status widget stays current). We do not operate a server for your work logs and cannot see or access your entries.
Exports and local backups
If you choose to export a CSV file or save a local backup file (available with the one-time upgrade), that file is created on your device and shared or saved only where you direct it using your phone's standard share sheet or file picker. Restoring from a backup file reads only the file you select.
No accounts, ads, or tracking
- Shift Ledger does not require an account or sign-in.
- Shift Ledger contains no third-party advertising SDKs.
- Shift Ledger contains no third-party analytics, crash-reporting, or behavioral tracking SDKs.
In-app purchases
Shift Ledger offers an optional one-time in-app purchase ($9.99 USD, or localized store equivalent) processed directly by Apple (App Store / StoreKit) on iOS or Google (Google Play Billing) on Android. We do not collect or store your payment card details or billing address. Your device verifies purchase status and Restore Purchases directly with Apple or Google, and stores your entitlement status locally for offline use.
Deleting your data
You can delete individual shifts or jobs inside Shift Ledger at any time, or uninstall the app to remove all local app data from your device. Any CSV or backup files you previously exported remain wherever you saved them until you delete them.
Children's privacy
Because Shift Ledger does not collect personal information from any user, we do not knowingly collect personal information from children.
Changes to this policy
If we update this policy, we will post the revised version at https://joshmccoy.dev/shift-ledger/privacy and update the effective date above.
Contact
If you have questions about this privacy policy, email hi@joshmccoy.dev.
`,
  },
];

function tags(html, name) {
  return [...html.matchAll(new RegExp(`<${name}\\b[^>]*>`, 'gi'))].map((m) => m[0]);
}

function attr(tag, name) {
  const match = tag.match(new RegExp(`\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i'));
  return match ? (match[1] ?? match[2] ?? match[3] ?? null) : null;
}

function metaContent(html, key) {
  const tag = tags(html, 'meta').find(
    (candidate) => attr(candidate, 'name') === key || attr(candidate, 'property') === key,
  );
  assert.ok(tag, `Expected ${key} metadata`);
  return attr(tag, 'content');
}

function linkHref(html, rel) {
  const tag = tags(html, 'link').find((candidate) =>
    (attr(candidate, 'rel') || '').toLowerCase().split(/\s+/).includes(rel),
  );
  assert.ok(tag, `Expected link rel="${rel}"`);
  return attr(tag, 'href');
}

function mainLines(html) {
  const match = html.match(/<main\b[^>]*\bid="main"[^>]*>([\s\S]*?)<\/main>/i);
  assert.ok(match, 'Expected <main id="main">');
  return match[1]
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<li\b[^>]*>/gi, '\n- ')
    .replace(/<\/(?:p|h1|h2|ul|li|section)>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .split('\n')
    .map((line) => line.replace(/\s+/g, ' ').trim())
    .filter(Boolean);
}

for (const page of PAGES) {
  test(`${page.file} is a plain file with the exact policy text and site shell`, () => {
    const filePath = path.join(root, page.file);
    assert.ok(fs.existsSync(filePath), `Missing ${page.file}`);
    assert.ok(fs.statSync(filePath).isFile(), `${page.file} must be a file`);
    assert.ok(
      !fs.existsSync(path.join(root, page.file.replace(/\.html$/, ''), 'index.html')),
      'Must not use a directory index that redirects the approved URL',
    );

    const html = fs.readFileSync(filePath, 'utf8');
    assert.doesNotMatch(html, /\[needs/i);
    assert.doesNotMatch(html, /needs detail/i);
    assert.ok(!html.includes(page.otherUrl), `${page.file} must not mention the other app's URL`);

    assert.deepEqual(
      mainLines(html),
      page.expectedMain.trim().split('\n'),
      `${page.file} visible main text must match the ticket word for word`,
    );

    assert.equal(tags(html, 'h1').length, 1, 'Expected exactly one <h1>');
    assert.equal(tags(html, 'script').length, 0, 'Expected no scripts');
    assert.ok(!/\baria-current\b/i.test(html), 'No nav item may be marked current');

    const titles = [...html.matchAll(/<title\b[^>]*>([\s\S]*?)<\/title>/gi)].map((m) => m[1]);
    assert.deepEqual(titles, [page.title]);

    const description = metaContent(html, 'description');
    assert.ok(description.length >= 50 && description.length <= 160, description);
    assert.equal(linkHref(html, 'canonical'), page.url);
    assert.equal(metaContent(html, 'og:url'), page.url);

    const robots = metaContent(html, 'robots');
    assert.match(robots, /\bindex\b/);
    assert.match(robots, /\bfollow\b/);
    assert.doesNotMatch(robots, /\bnoindex\b/i);

    assert.equal(linkHref(html, 'stylesheet'), '/tokens.css');
    assert.equal(metaContent(html, 'theme-color'), '#f3efe6');
    assert.match(html, /<meta charset="utf-8">/i);
    assert.ok(linkHref(html, 'icon'));
    assert.equal(linkHref(html, 'apple-touch-icon'), '/apple-touch-icon.png');
    assert.equal(linkHref(html, 'manifest'), '/site.webmanifest');
    assert.ok(tags(html, 'link').some((tag) => attr(tag, 'rel') === 'preload' && /geist-latin-var\..+\.woff2$/.test(attr(tag, 'href') || '')));
    assert.ok(tags(html, 'link').some((tag) => attr(tag, 'rel') === 'preload' && /geist-mono-latin-var\..+\.woff2$/.test(attr(tag, 'href') || '')));

    assert.match(html, /<a class="skip" href="#main">Skip to content<\/a>/);
    assert.match(html, /<header class="mast">/);
    assert.match(html, /class="brand" href="\/"/);
    assert.match(html, /<main id="main">/);
    assert.match(html, /<footer class="site-footer">/);
    assert.ok(html.includes('© 2026 Josh McCoy · Coastal Bend, South Texas'));
    assert.ok(html.includes('mailto:josh@mccoybuilt.com'));
    assert.match(html, /var\(--measure\)/);
  });
}

test('planSync includes both privacy HTML files', async () => {
  const { planSync } = await import('../scripts/sync-public.mjs');
  const planned = planSync(root);
  assert.ok(planned.includes('daymarker/privacy.html'));
  assert.ok(planned.includes('shift-ledger/privacy.html'));
});
