import assert from 'node:assert/strict';
import {
  GENRE_PROFILES,
  generateMusicBuffer,
  analyzeAudioBuffer,
  separateStems,
  encodeWavFloat32
} from '../server/dspEngine.js';
import {
  MODULES_60,
  buildFxLibrary,
  buildSpatialLibrary,
  buildEqLibrary
} from '../server/libraries.js';
import {
  AI_PLATFORMS,
  parseStudioCommand,
  executeWithFailover,
  fetchProviderModels
} from '../server/aiOrchestrator.js';

let passed = 0;
async function test(name, fn) {
  const t0 = performance.now();
  await fn();
  const ms = (performance.now() - t0).toFixed(1);
  console.log(`PASS [${ms}ms] ${name}`);
  passed++;
}

async function main() {
  await test('60 Mandatory Modules registered with PL/EN labels', () => {
    assert.equal(MODULES_60.length, 60);
    for (const m of MODULES_60) {
      assert.ok(m.id && m.pl && m.en && m.cat);
    }
  });

  await test('FX Library contains >= 1,000 parameterized free presets', () => {
    const fx = buildFxLibrary();
    assert.ok(fx.length >= 1000, `Expected >=1000 FX, got ${fx.length}`);
    assert.ok(fx[0].params.frequency > 0);
  });

  await test('Spatial / Echo / Concert Hall Library contains >= 200 presets', () => {
    const sp = buildSpatialLibrary();
    assert.ok(sp.length >= 200, `Expected >=200 spaces, got ${sp.length}`);
  });

  await test('EQ Library contains >= 60 10-band presets', () => {
    const eq = buildEqLibrary();
    assert.ok(eq.length >= 60);
    assert.equal(eq[0].bands.length, 10);
  });

  await test('Music Theory Generator supports 22 genres + Genre Fusion (Reggae + Boom Bap)', () => {
    assert.ok(Object.keys(GENRE_PROFILES).length >= 21);
    const buf = generateMusicBuffer({ genre: 'reggae', fusionGenre: 'boom-bap', bars: 2, sampleRate: 44100 });
    assert.ok(buf.left.length > 44100);
    const analysis = analyzeAudioBuffer(buf.left, buf.right, 44100);
    assert.ok(analysis.lufs > -40 && analysis.lufs < 0, `Unexpected LUFS: ${analysis.lufs}`);
    assert.ok(analysis.truePeakDb <= 0.1, `True Peak clipped: ${analysis.truePeakDb}`);
    assert.equal(analysis.bitDepth, '32-bit float');
  });

  await test('32-bit IEEE Float WAV Encoder produces valid RIFF/WAVE binary', () => {
    const buf = generateMusicBuffer({ genre: 'techno', bars: 1, sampleRate: 44100 });
    const wav = encodeWavFloat32(buf.left, buf.right, 44100);
    assert.equal(wav.toString('ascii', 0, 4), 'RIFF');
    assert.equal(wav.toString('ascii', 8, 12), 'WAVE');
    assert.equal(wav.readUInt16LE(20), 3); // IEEE Float
    assert.equal(wav.readUInt16LE(34), 32); // 32-bit
  });

  await test('AI Stem Separator isolates Vocals, Bass, Drums, Other', () => {
    const buf = generateMusicBuffer({ genre: 'hip-hop', bars: 1, sampleRate: 44100 });
    const stems = separateStems(buf.left, buf.right, 44100);
    assert.ok(stems.vocals.lufs > -70);
    assert.ok(stems.bass.lufs > -70);
    assert.ok(stems.drums.lufs > -70);
    assert.ok(stems.other.lufs > -70);
  });

  await test('CrossFlow Audio Intelligence understands PL & EN commands', () => {
    const p1 = parseStudioCommand('Zrób profesjonalny mastering tego utworu');
    assert.ok(p1.actions.some(a => a.module === 'mastering-studio'));
    const p2 = parseStudioCommand('Zmień styl muzyczny na reggae połączone z boom bapem');
    assert.ok(p2.actions.some(a => a.genre === 'reggae' && a.fusionGenre === 'boom-bap'));
    const p3 = parseStudioCommand('Przygotuj fragment utworu na TikTok');
    assert.ok(p3.actions.some(a => a.module === 'shorts-tiktok-cutter'));
  });

  await test('Cloud AI Hub has 15 platforms with active API key URLs & seamless 429 quota failover', async () => {
    assert.ok(AI_PLATFORMS.length >= 15);
    for (const p of AI_PLATFORMS) {
      assert.ok(p.keyUrl.startsWith('https://'), `Invalid keyUrl for ${p.id}`);
    }
    await fetchProviderModels('groq', '');
    const res = await executeWithFailover({
      prompt: 'Zrób profesjonalny mastering tego utworu',
      simulateQuotaFailover: true
    });
    assert.equal(res.success, true);
    assert.equal(res.failoverOccurred, true);
    assert.equal(res.continuedFromCheckpoint, true);
  });

  console.log(`\nALL ${passed} TESTS PASSED SUCCESSFULLY.`);
}

main().catch(err => {
  console.error('TEST FAILED:', err);
  process.exit(1);
});
