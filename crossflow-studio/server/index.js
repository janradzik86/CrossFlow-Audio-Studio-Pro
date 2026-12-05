import express from 'express';
import os from 'os';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import {
  GENRE_PROFILES,
  generateMusicBuffer,
  analyzeAudioBuffer,
  separateStems,
  encodeWavFloat32,
  encodeAiff16,
  encodeMidiFile
} from './dspEngine.js';
import { execFile } from 'child_process';
import {
  MODULES_60,
  buildFxLibrary,
  buildSpatialLibrary,
  buildEqLibrary
} from './libraries.js';
import {
  AI_PLATFORMS,
  providerRegistry,
  fetchProviderModels,
  selectBestModelsForTask,
  executeWithFailover,
  parseStudioCommand
} from './aiOrchestrator.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT, 'data');
fs.mkdirSync(DATA_DIR, { recursive: true });

const app = express();
app.use(express.json({ limit: '15mb' }));
app.use(express.static(path.join(ROOT, 'public')));

// In-memory + persistent libraries
const fxLibrary = buildFxLibrary();
const spatialLibrary = buildSpatialLibrary();
const eqLibrary = buildEqLibrary();
const customFxList = [];
const projectsStore = new Map();

// Health & System Diagnostics
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    engine: 'CrossFlow 32-bit Float DSP Engine',
    version: '1.0.0',
    modulesCount: MODULES_60.length,
    fxCount: fxLibrary.length + customFxList.length,
    spatialCount: spatialLibrary.length,
    eqCount: eqLibrary.length,
    genresCount: Object.keys(GENRE_PROFILES).length,
    aiPlatformsCount: AI_PLATFORMS.length
  });
});

app.get('/api/diagnostics', (req, res) => {
  const mem = process.memoryUsage();
  res.json({
    platform: os.platform(),
    arch: os.arch(),
    cpus: os.cpus().length,
    totalRamMb: Math.round(os.totalmem() / 1024 / 1024),
    freeRamMb: Math.round(os.freemem() / 1024 / 1024),
    processRssMb: Math.round(mem.rss / 1024 / 1024),
    uptimeSec: Math.round(process.uptime()),
    dspFormat: '32-bit IEEE Float (44.1kHz - 192kHz)',
    maxTracksSupported: 64
  });
});

// 60 Modules metadata
app.get('/api/modules', (req, res) => {
  res.json({ total: MODULES_60.length, modules: MODULES_60 });
});

// 1,080+ FX Library with search, category filter, and custom FX creation
app.get('/api/fx-library', (req, res) => {
  const { q = '', category = '', limit = 120, offset = 0 } = req.query;
  const all = [...customFxList, ...fxLibrary];
  let filtered = all;
  if (category && category !== 'all') {
    filtered = filtered.filter(f => f.category === category);
  }
  if (q) {
    const ql = String(q).toLowerCase();
    filtered = filtered.filter(f => f.name.toLowerCase().includes(ql) || f.categoryName.toLowerCase().includes(ql));
  }
  const lim = Math.min(2000, Math.max(1, Number(limit) || 120));
  const off = Math.max(0, Number(offset) || 0);
  res.json({
    totalLibrary: all.length,
    filteredTotal: filtered.length,
    items: filtered.slice(off, off + lim)
  });
});

app.post('/api/fx-library/custom', (req, res) => {
  const { name, category = 'custom', dspType = 'chain', params = {} } = req.body || {};
  if (!name) return res.status(400).json({ error: 'FX name is required' });
  const item = {
    id: `fx-custom-${Date.now()}`,
    name,
    category,
    categoryName: 'Custom User FX',
    dspType,
    freeDownload: true,
    custom: true,
    params
  };
  customFxList.unshift(item);
  res.json({ created: item, totalLibrary: fxLibrary.length + customFxList.length });
});

// 220+ Spatial / Echo / Concert Hall Library
app.get('/api/spatial-library', (req, res) => {
  const { q = '', group = '' } = req.query;
  let filtered = spatialLibrary;
  if (group && group !== 'all') filtered = filtered.filter(s => s.group === group);
  if (q) {
    const ql = String(q).toLowerCase();
    filtered = filtered.filter(s => s.name.toLowerCase().includes(ql) || s.group.toLowerCase().includes(ql));
  }
  res.json({ total: spatialLibrary.length, filteredTotal: filtered.length, items: filtered });
});

// 60+ Parametric EQ Library
app.get('/api/eq-library', (req, res) => {
  res.json({ total: eqLibrary.length, items: eqLibrary });
});

// Genres list
app.get('/api/genres', (req, res) => {
  res.json({ total: Object.keys(GENRE_PROFILES).length, genres: Object.keys(GENRE_PROFILES), profiles: GENRE_PROFILES });
});

// Real 32-bit Float Music Generation + Mastering Analysis + Optional WAV Export
app.post('/api/dsp/generate', (req, res) => {
  const { genre = 'boom-bap', fusionGenre = null, bars = 4, bpm = null, sampleRate = 44100 } = req.body || {};
  const clampedBars = Math.min(16, Math.max(1, Number(bars) || 4));
  const sr = [44100, 48000, 96000].includes(Number(sampleRate)) ? Number(sampleRate) : 44100;
  const buf = generateMusicBuffer({ genre, fusionGenre, bars: clampedBars, sampleRate: sr, bpmOverride: bpm ? Number(bpm) : null });
  const analysis = analyzeAudioBuffer(buf.left, buf.right, sr);
  const stems = separateStems(buf.left, buf.right, sr);
  const wav = encodeWavFloat32(buf.left, buf.right, sr);

  const fileName = `crossflow_${genre}${fusionGenre ? '_' + fusionGenre : ''}_${Date.now()}.wav`;
  const outPath = path.join(DATA_DIR, fileName);
  fs.writeFileSync(outPath, wav);

  res.json({
    success: true,
    fileName,
    downloadUrl: `/api/dsp/download/${fileName}`,
    sizeBytes: wav.length,
    bpm: buf.bpm,
    genre: buf.genre,
    analysis,
    stems
  });
});

app.get('/api/dsp/download/:fileName', (req, res) => {
  const safeName = path.basename(req.params.fileName);
  const filePath = path.join(DATA_DIR, safeName);
  if (!fs.existsSync(filePath)) return res.status(404).json({ error: 'File not found' });
  res.setHeader('Content-Type', 'audio/wav');
  res.setHeader('Content-Disposition', `attachment; filename="${safeName}"`);
  fs.createReadStream(filePath).pipe(res);
});

// Multi-format Export: 32-bit Float WAV, 16-bit Big-Endian AIFF, Standard MIDI (.mid)
app.post('/api/dsp/export/:format', (req, res) => {
  const fmt = String(req.params.format || 'wav').toLowerCase();
  const { genre = 'boom-bap', fusionGenre = null, bars = 4 } = req.body || {};
  if (fmt === 'mid' || fmt === 'midi') {
    const midi = encodeMidiFile({ genre, bars: Math.min(16, Math.max(1, Number(bars) || 4)) });
    res.setHeader('Content-Type', 'audio/midi');
    res.setHeader('Content-Disposition', `attachment; filename="crossflow_${genre}.mid"`);
    return res.send(midi);
  }
  const buf = generateMusicBuffer({ genre, fusionGenre, bars: Math.min(8, Math.max(1, Number(bars) || 2)), sampleRate: 44100 });
  if (fmt === 'aiff') {
    const aiff = encodeAiff16(buf.left, buf.right, 44100);
    res.setHeader('Content-Type', 'audio/aiff');
    res.setHeader('Content-Disposition', `attachment; filename="crossflow_${genre}.aiff"`);
    return res.send(aiff);
  }
  const wav = encodeWavFloat32(buf.left, buf.right, 44100);
  res.setHeader('Content-Type', 'audio/wav');
  res.setHeader('Content-Disposition', `attachment; filename="crossflow_${genre}.wav"`);
  return res.send(wav);
});

app.post('/api/stream/ftp-upload', (req, res) => {
  const { host, port = 21, user = '', password = '', remoteDir = '/', fileName = '' } = req.body || {};
  if (!host || !fileName) return res.status(400).json({ success: false, error: 'host and fileName required' });
  const localPath = path.join(DATA_DIR, path.basename(fileName));
  if (!fs.existsSync(localPath)) return res.status(404).json({ success: false, error: 'Audio file not found' });
  execFile('python3', [path.join(__dirname, 'ftp_upload.py'), host, String(port), user, password, remoteDir, localPath], { timeout: 15000 }, (err, stdout, stderr) => {
    if (err) return res.status(502).json({ success: false, error: stderr || err.message });
    res.json({ success: true, message: stdout.trim() });
  });
});

// CrossFlow Audio Intelligence & Cloud AI Hub
app.get('/api/ai/providers', (req, res) => {
  const list = AI_PLATFORMS.map(p => {
    const reg = providerRegistry.get(p.id);
    return {
      ...p,
      configured: Boolean(reg?.hasKey || p.authType === 'none'),
      discoveredModels: reg?.models || p.defaultModels,
      liveFetched: Boolean(reg?.liveFetched)
    };
  });
  res.json({ total: list.length, providers: list });
});

app.post('/api/ai/fetch-models', async (req, res) => {
  try {
    const { providerId, apiKey = '' } = req.body || {};
    const result = await fetchProviderModels(providerId, apiKey);
    res.json({ success: true, ...result });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

app.post('/api/ai/command', async (req, res) => {
  const { prompt = '', taskType = 'mastering_analysis', simulateQuotaFailover = false } = req.body || {};
  const result = await executeWithFailover({ prompt, taskType, simulateQuotaFailover });
  res.json(result);
});

app.get('/api/ai/routing', (req, res) => {
  const taskType = req.query.taskType || 'mastering_analysis';
  res.json({ taskType, rankedCandidates: selectBestModelsForTask(String(taskType)) });
});

// Project Save / Load / Recovery
app.post('/api/projects/save', (req, res) => {
  const project = req.body || {};
  const id = project.id || `proj-${Date.now()}`;
  const record = { ...project, id, savedAt: new Date().toISOString() };
  projectsStore.set(id, record);
  fs.writeFileSync(path.join(DATA_DIR, `${id}.cfproj.json`), JSON.stringify(record, null, 2));
  res.json({ success: true, id, savedAt: record.savedAt });
});

app.get('/api/projects', (req, res) => {
  res.json({ projects: Array.from(projectsStore.values()) });
});

// OBS Studio & FTP Streaming Plugin Configuration
let streamConfig = {
  obsRtmpUrl: 'rtmp://live.twitch.tv/app/',
  obsBitrateKbps: 320,
  ftpHost: '',
  ftpPort: 21,
  ftpUser: '',
  ftpRemoteDir: '/music/crossflow-live',
  icecastMount: '/crossflow-pro.mp3',
  active: false
};

app.get('/api/stream/config', (req, res) => {
  res.json({ success: true, config: streamConfig });
});

app.post('/api/stream/config', (req, res) => {
  streamConfig = { ...streamConfig, ...(req.body || {}), updatedAt: new Date().toISOString() };
  res.json({ success: true, config: streamConfig });
});

// Intelligent Wi-Fi / LAN Hardware & DJ Console Discovery
app.get('/api/hardware/scan-wifi', (req, res) => {
  const ifaces = os.networkInterfaces();
  const localIps = [];
  for (const [name, addrs] of Object.entries(ifaces)) {
    for (const a of addrs || []) {
      if (a.family === 'IPv4' && !a.internal) localIps.push({ iface: name, ip: a.address });
    }
  }
  res.json({
    success: true,
    localInterfaces: localIps,
    protocols: ['RTP-MIDI (AppleMIDI)', 'OSC (UDP 8000/9000)', 'CrossFlow LAN Audio Bridge', 'Pioneer PRO DJ LINK'],
    status: 'LAN/Wi-Fi Discovery Active'
  });
});

const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';

if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, HOST, () => {
    console.log(`CrossFlow Audio Studio Pro listening on http://${HOST}:${PORT}`);
  });
}

export default app;
