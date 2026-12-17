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
  assert.doesNotMatch(html, /Essai 72|72\s*(?:h|heures|hours)/i);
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
  assert.match(html, /v1\.2\.0/);
  assert.match(gradle, /versionCode\s+120/);
  assert.match(gradle, /versionName\s+'1\.2\.0'/);
});

test('Licence and Cloud screens expose server-backed status, edition, remaining time and device', () => {
  assert.ok(html.includes("meta.kind==='trial'||meta.licenseType==='trial'?'Essai 7 jours'"));
  assert.ok(html.includes("licenseType:data.kind==='trial'?'Essai 7 jours'"));
  assert.match(html, /function licensePresentation/);
  assert.match(html, /serverStatus:'active'/);
  assert.match(html, /deviceAuthorized:true/);
  assert.match(html, /Statut serveur/);
  assert.match(html, /Temps restant/);
  assert.match(html, /deviceStatus/);
  assert.match(html, /Droit Cloud accordé par le Worker/);
  assert.match(html, /checkedAt/);
  assert.match(html, /localStorage\.removeItem\(APP\.CLOUD_TOKEN\)/);
  assert.match(html, /serverStatus:revoked\?'inactive':'unverified'/);
});

test('About and Support page includes app metadata, help, privacy and diagnostics', () => {
  assert.match(html, /PAGES\.about =/);
  assert.match(html, /À propos & Support/);
  assert.match(html, /VERSION: '1\.2\.0'/);
  assert.match(html, /EDITION: 'Ultimate Business Manager'/);
  assert.match(html, /17 décembre 2026/);
  assert.match(html, /Made in Madagascar/);
  assert.match(html, /lalainaadclick@gmail\.com/);
  assert.match(html, /Guide & FAQ/);
  assert.match(html, /Confidentialité & mentions/);
  assert.match(html, /Diagnostic/);
  assert.doesNotMatch(html, /Historique des versions|Version history/i);
});

test('Ultimate explains that the V3 collaboration runtime is deployed and product activation is policy-controlled', () => {
  assert.match(html, /espace partagé Workspace V3/);
  assert.match(html, /les parcours Owner, invitations, rôles et synchronisation sont intégrés/);
  assert.match(html, /collaborationEnabled/);
  assert.match(html, /maxUsers/);
});

test('Ultimate exposes per-product Cloud and collaboration administration', () => {
  assert.match(html, /appFeatures/);
  assert.match(html, /\/admin\/apps\/.*\/features/);
  assert.match(html, /collaborationEnabled/);
  assert.match(html, /maxUsers/);
});

test('Business Manager uses the official name and retains the existing Android launcher icon', () => {
  const manifest = fs.readFileSync(path.join(root, 'app/src/main/AndroidManifest.xml'), 'utf8');
  const icon = fs.readFileSync(path.join(root, 'app/src/main/res/drawable/ic_launcher.xml'), 'utf8');
  assert.match(html, /AppForge Ultimate Business Manager/);
  assert.match(manifest, /android:label="AppForge Ultimate Business Manager"/);
  assert.match(manifest, /android:icon="@drawable\/ic_launcher"/);
  assert.match(icon, /#00E5FF/);
  assert.match(html, /PRODUCT: 'APPFORGE-STUDIO'/);
  assert.match(html, /CLOUD_RESOURCE: 'business_ultimate'/);
});

test('Workspace V3 client integrates bootstrap, login, invitation, role management and shared snapshots', () => {
  for (const route of ['/v1/workspace/bootstrap','/v1/workspace/login','/v1/workspace/invitations/accept','/v1/workspace/invitations','/v1/workspace/users','/v1/workspace/audit','/v1/workspace/snapshot']) {
    assert.ok(html.includes(route), 'Missing Workspace route ' + route);
  }
  assert.match(html, /function workspaceApi/);
  assert.match(html, /function workspaceRefresh/);
  assert.match(html, /workspaceSnapshotWrite/);
  assert.match(html, /expectedRevision/);
  assert.match(html, /workspaceMeta\(\)\?\.role==='viewer'/);
  assert.match(html, /workspaceUserEdit/);
  assert.match(html, /workspaceCopyInvite/);
});
