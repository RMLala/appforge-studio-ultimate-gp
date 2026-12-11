const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'app/src/main/assets/index.html'), 'utf8');
const gradle = fs.readFileSync(path.join(root, 'app/build.gradle'), 'utf8');

test('Ultimate embeds the canonical V3 Worker and required licence routes', () => {
  assert.match(html, /https:\/\/appforge-license-api\.lalainaadclick\.workers\.dev/);
  for (const route of ['/v1/config', '/v1/trial', '/v1/activate', '/v1/status', '/v1/cloud/token']) {
    assert.ok(html.includes(route), 'Missing V3 route ' + route);
  }
});

test('Ultimate trial is seven days and legacy 72-hour policy is absent', () => {
  assert.match(html, /Essai 7 jours/);
  assert.match(html, /\/v1\/trial/);
  assert.doesNotMatch(html, /Essai 72|72\\s*(?:h|heures|hours)/i);
});

test('D1 snapshots use encryption, revision checks and conflict handling', () => {
  assert.match(html, /AES-GCM/);
  assert.match(html, /PBKDF2/);
  assert.match(html, /expectedRevision/);
  assert.match(html, /status===409|status === 409/);
  assert.match(html, /mergeBusinessState/);
});

test('R2 integration exposes binary upload/download, checksum verification and limits', () => {
  assert.match(html, /\/v1\/cloud\/files/);
  assert.match(html, /\/v1\/cloud\/file\?fileId=/);
  assert.match(html, /encryptR2Bytes/);
  assert.match(html, /decryptR2Bytes/);
  assert.match(html, /SHA-256/);
  assert.match(html, /10\s*Mo/);
});

test('Android release metadata remains aligned with the embedded app', () => {
  assert.match(html, /v1\.1\.4/);
  assert.match(gradle, /versionCode\s+114/);
  assert.match(gradle, /versionName\s+'1\.1\.4'/);
});
