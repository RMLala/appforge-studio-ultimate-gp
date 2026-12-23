const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'app/src/main/assets/index.html'), 'utf8');
const gradle = fs.readFileSync(path.join(root, 'app/build.gradle'), 'utf8');
const workflow = fs.readFileSync(path.join(root, '.github/workflows/android-api29-release.yml'), 'utf8');

test('Ultimate embeds the canonical V3 Worker and required licence routes', () => {
  assert.match(html, /https:\/\/appforge-license-api\.lalainaadclick\.workers\.dev/);
  for (const route of ['/v1/config', '/v1/trial', '/v1/activate', '/v1/status', '/v1/cloud/token']) {
    assert.ok(html.includes(route), 'Missing V3 route ' + route);
  }
});

test('Trial duration is displayed from Worker timestamps, not hard-coded locally', () => {
  assert.ok(html.includes('function trialDurationLabel'));
  assert.ok(html.includes('Date.parse(meta.startedAt'));
  assert.ok(html.includes('Date.parse(meta.expiresAt'));
  assert.ok(html.includes('/v1/trial'));
  assert.ok(!html.includes('Essai 7 jours'));
  assert.ok(!html.includes('Essai 72 h'));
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
  assert.match(html, /VERSION: '1\.2\.1'/);
  assert.match(html, /BUILD: 121/);
  assert.match(html, /CHANNEL: 'Release'/);
  assert.match(gradle, /versionCode\s+121/);
  assert.match(gradle, /versionName\s+'1\.2\.1'/);
  assert.match(workflow, /AppForge-Ultimate-Business-Manager-HTML-v1\.2\.1/);
  assert.match(workflow, /AppForge-Ultimate-Business-Manager-1\.2\.1-API29-Release/);
  assert.doesNotMatch(workflow, /1\.2\.0/);
});

test('Licence and Cloud screens expose server-backed status, edition, remaining time and device', () => {
  assert.ok(html.includes('trialDurationLabel(meta)'));
  assert.ok(html.includes('licenseType:data.kind===\'trial\'?trialDurationLabel('));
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
  assert.match(html, /VERSION: '1\.2\.1'/);
  assert.match(html, /BUILD: 121/);
  assert.match(html, /CHANNEL: 'Release'/);
  assert.match(html, /EDITION: 'Ultimate Business Manager'/);
  assert.match(html, /18 décembre 2026/);
  assert.match(html, /Made in Madagascar/);
  assert.match(html, /lalainaadclick@gmail\.com/);
  assert.match(html, /Guide & FAQ/);
  assert.match(html, /Confidentialité & mentions/);
  assert.match(html, /Diagnostic/);
  assert.doesNotMatch(html, /Historique des versions|Version history/i);
});

test('Business Manager separates its own Workspace runtime from per-product client policies', () => {
  assert.match(html, /Espace partagé Workspace V3/i);
  assert.match(html, /chaque application cliente doit également intégrer son runtime Workspace/);
  assert.match(html, /collaborationEnabled/);
  assert.match(html, /maxUsers/);
});

test('Ultimate exposes per-product Cloud and collaboration administration', () => {
  assert.match(html, /appFeatures/);
  assert.match(html, /\/admin\/apps\/.*\/features/);
  assert.match(html, /collaborationEnabled/);
  assert.match(html, /maxUsers/);
});

test('Every navigation route resolves to a page and every visible action has a handler', () => {
  const routeBlock = html.slice(html.indexOf('const ROUTES = ['), html.indexOf('const PHASE2'));
  const routeIds = [...routeBlock.matchAll(/id: '([a-z]+)'/g)].map(match => match[1]);
  const pageIds = [...html.matchAll(/PAGES\.([a-zA-Z0-9_]+)\s*=/g)].map(match => match[1]);
  assert.ok(routeIds.length > 0, 'Navigation routes are defined');
  assert.deepEqual(routeIds.filter(id => !pageIds.includes(id)), []);
  const visibleActions = [...new Set([...html.matchAll(/data-act="([A-Za-z0-9_-]+)"/g)].map(match => match[1]))];
  for (const action of visibleActions) assert.ok(html.includes(action + ':'), 'Missing action handler: ' + action);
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
  assert.match(html, /UI\.workspace\?\.role==='viewer'/);
  assert.match(html, /workspaceUserEdit/);
  assert.match(html, /workspaceCopyInvite/);
});

test('OWNER MASTER is lifetime, distinct from commercial modes, and authorizes all admin routes', () => {
  assert.match(html, /licenseMode:statusResult\.data\.licenseMode/);
  assert.match(html, /ownerMaster:statusResult\.data\.licenseMode==='owner_master'/);
  assert.match(html, /OWNER MASTER · à vie/);
  assert.match(html, /X-AppForge-Owner-Token/);
  assert.match(html, /X-AppForge-Installation-ID/);
  assert.match(html, /ownerMasterActive = appLicenseMeta\(\)\.licenseMode === 'owner_master'/);
  assert.match(html, /canW && \(saved \|\| ownerMasterActive\)/);
  assert.match(html, /Durée · mode/);
  assert.match(html, /Collaborative/);
  assert.match(html, /appLicenseMeta\(\)\.licenseMode === 'owner_master'/);
  assert.match(html, /licenseMode: v\.plan === 'owner' \? 'owner_master' : v\.licenseMode/);
  assert.match(html, /OWNER MASTER doit être émise sur le Product ID APPFORGE-STUDIO/);
  assert.match(html, /licenseMode: trimmed\(rec, 'licenseMode'\) \|\| 'individual'/);
});
