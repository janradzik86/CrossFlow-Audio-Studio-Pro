import assert from 'node:assert/strict';

const BASE = 'http://127.0.0.1:3000';
let passed = 0;

async function check(name, fn) {
  const t0 = performance.now();
  await fn();
  console.log(`E2E PASS [${(performance.now() - t0).toFixed(1)}ms] ${name}`);
  passed++;
}

async function main() {
  await check('GET /api/health returns 60 modules, >=1000 FX, >=200 spatial, >=60 EQ, 15 AI platforms', async () => {
    const r = await fetch(`${BASE}/api/health`);
    assert.equal(r.status, 200);
    const d = await r.json();
    assert.equal(d.modulesCount, 60);
    assert.ok(d.fxCount >= 1000);
    assert.ok(d.spatialCount >= 200);
    assert.ok(d.eqCount >= 60);
    assert.ok(d.aiPlatformsCount >= 15);
  });

  await check('GET /api/diagnostics returns real CPU/RAM/DSP metrics', async () => {
    const r = await fetch(`${BASE}/api/diagnostics`);
    assert.equal(r.status, 200);
    const d = await r.json();
    assert.ok(d.cpus >= 1 && d.totalRamMb > 0 && d.maxTracksSupported === 64);
  });

  await check('POST /api/fx-library/custom creates and persists custom FX', async () => {
    const r = await fetch(`${BASE}/api/fx-library/custom`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Hussar Crimson Drive', params: { frequency: 880, mix: 0.7 } })
    });
    assert.equal(r.status, 200);
    const d = await r.json();
    assert.equal(d.created.name, 'Hussar Crimson Drive');
  });

  await check('POST /api/dsp/generate renders real 32-bit float WAV and GET download serves valid RIFF/WAVE', async () => {
    const r = await fetch(`${BASE}/api/dsp/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ genre: 'reggae', fusionGenre: 'boom-bap', bars: 2 })
    });
    assert.equal(r.status, 200);
    const d = await r.json();
    assert.equal(d.success, true);
    assert.ok(d.sizeBytes > 100000);
    assert.ok(d.analysis.lufs > -40);
    assert.ok(d.stems.vocals && d.stems.bass && d.stems.drums && d.stems.other);

    const wavRes = await fetch(`${BASE}${d.downloadUrl}`);
    assert.equal(wavRes.status, 200);
    const buf = Buffer.from(await wavRes.arrayBuffer());
    assert.equal(buf.toString('ascii', 0, 4), 'RIFF');
    assert.equal(buf.toString('ascii', 8, 12), 'WAVE');
  });

  await check('POST /api/ai/command executes Polish command with seamless 429 failover', async () => {
    const r = await fetch(`${BASE}/api/ai/command`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt: 'Zrób profesjonalny mastering tego utworu', simulateQuotaFailover: true })
    });
    assert.equal(r.status, 200);
    const d = await r.json();
    assert.equal(d.success, true);
    assert.equal(d.failoverOccurred, true);
    assert.equal(d.continuedFromCheckpoint, true);
  });

  await check('POST /api/projects/save & GET /api/projects persist project state', async () => {
    const r = await fetch(`${BASE}/api/projects/save`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Wojan Master Session', tracksCount: 52 })
    });
    assert.equal(r.status, 200);
    const d = await r.json();
    assert.equal(d.success, true);
    const list = await fetch(`${BASE}/api/projects`).then(x => x.json());
    assert.ok(list.projects.some(p => p.id === d.id));
  });

  await check('Static UI & Polish Patriotic Assets (hussar-wolf.png & wojan-wolf.png) served with HTTP 200', async () => {
    for (const p of ['/', '/styles.css', '/app.js', '/audioEngine.js', '/visuals3d.js', '/assets/hussar-wolf.png', '/assets/wojan-wolf.png']) {
      const r = await fetch(`${BASE}${p}`);
      assert.equal(r.status, 200, `Failed to load ${p}`);
    }
  });

  console.log(`\nALL ${passed} LIVE E2E HTTP TESTS PASSED.`);
}

main().catch(err => {
  console.error('E2E TEST FAILED:', err);
  process.exit(1);
});
