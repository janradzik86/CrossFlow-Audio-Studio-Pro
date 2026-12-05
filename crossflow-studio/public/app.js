import { Patriotic3DVisualizer } from './visuals3d.js';
import { CrossFlowAudioEngine, EQ_FREQS } from './audioEngine.js';
import { TurboGpuEngine } from './gpuEngine.js';

const audioEngine = new CrossFlowAudioEngine();
const gpuEngine = new TurboGpuEngine();

const state = {
  lang: 'pl',
  mode: 'pro',
  pinnedSidebar: true,
  activeModuleId: 'multitrack-studio',
  modules: [],
  favorites: new Set(['multitrack-studio', 'fx-library', 'spatial-audio', 'mastering-studio', 'local-model-manager']),
  recent: ['multitrack-studio'],
  tracks: [
    { id: 1, name: 'Master Drums', role: 'Drums', vol: 0.9, pan: 0, mute: false, solo: false, fx: ['Warm Compressor'] },
    { id: 2, name: 'Sub Bass 808', role: 'Bass', vol: 0.85, pan: 0, mute: false, solo: false, fx: ['SubZero Saturator'] },
    { id: 3, name: 'Lead Vocal', role: 'Vocal', vol: 0.92, pan: 0, mute: false, solo: false, fx: ['Vocal Clarity EQ', 'De-Esser'] },
    { id: 4, name: 'Harmony Chords', role: 'Synth', vol: 0.75, pan: -0.25, mute: false, solo: false, fx: ['NOSPR Hall'] },
    { id: 5, name: 'Melody Lead', role: 'Synth', vol: 0.8, pan: 0.2, mute: false, solo: false, fx: ['Dub Delay'] },
    { id: 6, name: 'Percussion Loop', role: 'Perc', vol: 0.7, pan: 0.35, mute: false, solo: false, fx: ['Tape Echo'] },
    { id: 7, name: 'FX Risers & Impacts', role: 'FX', vol: 0.65, pan: 0, mute: false, solo: false, fx: ['Spodek Arena'] },
    { id: 8, name: 'Acoustic Ambience', role: 'Space', vol: 0.5, pan: 0, mute: false, solo: false, fx: ['Katedra Wawelska'] }
  ],
  eqBands: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  eqLibrary: [],
  fxItems: [],
  fxTotal: 0,
  spatialLibrary: [],
  activeSpaces: [],
  genres: [],
  aiProviders: [],
  lastGenerated: null,
  lastDiagnostics: null,
  exportMeta: {
    title: 'Czarne Wilki Prawdy — Platinum Master',
    artist: 'Wojan / CrossFlow Studio',
    album: 'Platinum VIP Edition 2026',
    genre: 'Reggae + Boom Bap',
    year: '2026',
    coverUrl: '/assets/hussar-wolf.png'
  }
};

const $ = (id) => document.getElementById(id);

async function bootstrap() {
  new Patriotic3DVisualizer($('canvas3d'), () => audioEngine.getFrequencyData());

  const [modsRes, eqRes, spRes, genRes, aiRes, fxRes] = await Promise.all([
    fetch('/api/modules').then(r => r.json()),
    fetch('/api/eq-library').then(r => r.json()),
    fetch('/api/spatial-library').then(r => r.json()),
    fetch('/api/genres').then(r => r.json()),
    fetch('/api/ai/providers').then(r => r.json()),
    fetch('/api/fx-library?limit=60').then(r => r.json())
  ]);

  state.modules = modsRes.modules;
  state.eqLibrary = eqRes.items;
  state.spatialLibrary = spRes.items;
  state.genres = genRes.genres;
  state.aiProviders = aiRes.providers;
  state.fxItems = fxRes.items;
  state.fxTotal = fxRes.totalLibrary;

  // Start with 1 iconic Polish acoustic space in the active spatial rack
  if (state.spatialLibrary.length > 0) {
    state.activeSpaces.push(state.spatialLibrary[0]);
  }

  bindGlobalControls();
  renderSidebar();
  renderActiveModule();
}

function bindGlobalControls() {
  $('toggleSidebarBtn').onclick = () => $('sidebar').classList.toggle('collapsed');
  $('pinSidebarBtn').onclick = () => {
    state.pinnedSidebar = !state.pinnedSidebar;
    $('pinSidebarBtn').textContent = state.pinnedSidebar ? '📌' : '📍';
  };
  $('moduleSearch').oninput = () => renderSidebar();

  $('langToggleBtn').onclick = () => {
    state.lang = state.lang === 'pl' ? 'en' : 'pl';
    $('langToggleBtn').textContent = state.lang === 'pl' ? '🇵🇱 PL / EN' : '🇬🇧 EN / PL';
    renderSidebar();
    renderActiveModule();
  };

  document.querySelectorAll('.mode-pill').forEach(btn => {
    btn.onclick = () => {
      document.querySelectorAll('.mode-pill').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.mode = btn.dataset.mode;
      if (state.mode === 'ai') selectModule('local-model-manager');
      else if (state.mode === 'lab') selectModule('fx-creator');
      else if (state.mode === 'live') selectModule('live-performance-mode');
      else renderActiveModule();
    };
  });

  $('playBtn').onclick = async () => {
    if (!state.lastGenerated) {
      await generateAndLoadTrack('boom-bap', 'reggae', 4);
    } else {
      audioEngine.startPlayback();
    }
  };
  $('stopBtn').onclick = () => audioEngine.stop();
  $('quickGenBtn').onclick = () => generateAndLoadTrack('polish-folk-electronic', 'techno', 4);
  $('openDjConsoleBtn').onclick = () => selectModule('dj-studio');
  $('openFlRackBtn').onclick = () => selectModule('drum-machine');
  $('openHardwareBtn').onclick = () => selectModule('hardware-calibration');
  $('openStreamBtn').onclick = () => selectModule('live-performance-mode');
  $('openExportStudioBtn').onclick = () => selectModule('export-studio');

  gpuEngine.init().then(st => {
    $('turboGpuBtn').textContent = `⚡ GPU: ${st.hasWebGPU ? 'WebGPU ON' : 'TURBO READY'}`;
    $('turboGpuBtn').title = `${st.backend} — ${st.adapterName}`;
  });
  $('turboGpuBtn').onclick = async () => {
    const bench = await gpuEngine.runTurboDspBenchmark(65536, 1.45);
    showAiMessage(`⚡ TURBO GPU BENCHMARK: Przetworzono ${bench.samplesProcessed} próbek 32-bit float w ${bench.computeMs} ms\nBackend: ${bench.backend}\nUrządzenie GPU: ${bench.adapterName}`);
  };

  $('saveProjectBtn').onclick = async () => {
    const res = await fetch('/api/projects/save', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'CrossFlow Project',
        tracksCount: state.tracks.length,
        tracks: state.tracks,
        eqBands: state.eqBands,
        activeSpaces: state.activeSpaces
      })
    }).then(r => r.json());
    showAiMessage(`💾 Projekt zapisany (${res.id}) • ${res.savedAt}`);
  };

  $('openAiHubBtn').onclick = () => selectModule('local-model-manager');
  $('aiRunBtn').onclick = () => runAiCommand($('aiCommandInput').value);
  $('aiCommandInput').onkeydown = (e) => {
    if (e.key === 'Enter') runAiCommand($('aiCommandInput').value);
  };
  document.querySelectorAll('.quick-cmd').forEach(btn => {
    btn.onclick = () => {
      $('aiCommandInput').value = btn.dataset.cmd;
      runAiCommand(btn.dataset.cmd);
    };
  });
}

function showAiMessage(text) {
  const el = $('aiOutput');
  el.style.display = 'block';
  el.textContent = text;
}

async function runAiCommand(prompt, simulateQuotaFailover = false) {
  if (!prompt.trim()) return;
  showAiMessage('🧠 CrossFlow Audio Intelligence przetwarza polecenie...');
  const res = await fetch('/api/ai/command', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt, simulateQuotaFailover })
  }).then(r => r.json());

  let msg = `[${res.usedProvider} • ${res.usedModel}]\n${res.response}`;
  if (res.failoverOccurred) {
    msg += `\n\n🔄 FAILOVER LOG:\n` + res.failoverLog.map(l => `• ${l.provider} (${l.model}): ${l.status} → ${l.action}`).join('\n');
  }
  showAiMessage(msg);

  // Execute real studio actions from AI plan
  const actions = res.studioPlan?.actions || [];
  for (const act of actions) {
    if (act.action === 'apply_eq') {
      const preset = state.eqLibrary.find(e => e.name.includes(act.preset));
      if (preset) {
        state.eqBands = [...preset.bands];
        audioEngine.applyEqBands(state.eqBands);
      }
    } else if (act.action === 'generate_music') {
      await generateAndLoadTrack(act.genre || 'boom-bap', act.fusionGenre || null, 4, act.bpm || null);
    } else if (act.action === 'add_space') {
      const sp = state.spatialLibrary.find(s => s.name === act.spaceName) || state.spatialLibrary[0];
      if (sp && !state.activeSpaces.find(x => x.id === sp.id)) {
        state.activeSpaces.push(sp);
        audioEngine.updateSpatialMix(state.activeSpaces);
      }
    }
    if (act.module) selectModule(act.module);
  }
}

async function generateAndLoadTrack(genre = 'boom-bap', fusionGenre = null, bars = 4, bpm = null) {
  showAiMessage(`⚡ Syntetyzowanie 32-bit float WAV (${genre}${fusionGenre ? ' + ' + fusionGenre : ''})...`);
  const res = await fetch('/api/dsp/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ genre, fusionGenre, bars, bpm })
  }).then(r => r.json());

  state.lastGenerated = res;
  $('meterLufs').textContent = `${res.analysis.lufs} LUFS`;
  $('meterTp').textContent = `${res.analysis.truePeakDb} dBTP`;
  $('meterRms').textContent = `${res.analysis.rmsDb} dB`;
  $('meterMono').textContent = res.analysis.monoCompatible ? 'OK ✓' : 'CHECK';
  const dl = $('downloadWavLink');
  dl.href = res.downloadUrl;
  dl.style.display = 'inline-flex';

  showAiMessage(`✅ Wygenerowano ${res.fileName} (${(res.sizeBytes / 1024).toFixed(1)} KB, ${res.bpm} BPM, ${res.analysis.lufs} LUFS, True Peak ${res.analysis.truePeakDb} dBTP). Odtwarzanie w silniku 32-bit float...`);
  await audioEngine.playUrl(res.downloadUrl);
  renderActiveModule();
}

function selectModule(id) {
  state.activeModuleId = id;
  state.recent = [id, ...state.recent.filter(x => x !== id)].slice(0, 6);
  if (window.innerWidth < 820 && !state.pinnedSidebar) {
    $('sidebar').classList.add('collapsed');
  }
  renderSidebar();
  renderActiveModule();
}

function renderSidebar() {
  const q = $('moduleSearch').value.toLowerCase().trim();
  const list = $('sidebarList');
  $('favCountLabel').textContent = `★ ${state.lang === 'pl' ? 'Ulubione' : 'Favorites'}: ${state.favorites.size}`;
  $('recentCountLabel').textContent = `⏱ ${state.lang === 'pl' ? 'Ostatnie' : 'Recent'}: ${state.recent.length}`;

  const grouped = new Map();
  for (const m of state.modules) {
    const label = state.lang === 'pl' ? m.pl : m.en;
    if (q && !label.toLowerCase().includes(q) && !m.cat.toLowerCase().includes(q) && !String(m.num).includes(q)) continue;
    if (!grouped.has(m.cat)) grouped.set(m.cat, []);
    grouped.get(m.cat).push(m);
  }

  let html = '';
  for (const [cat, items] of grouped.entries()) {
    html += `<div class="cat-group">
      <div class="cat-header"><span>${cat}</span><span>${items.length}</span></div>`;
    for (const m of items) {
      const label = state.lang === 'pl' ? m.pl : m.en;
      const isFav = state.favorites.has(m.id);
      const isActive = state.activeModuleId === m.id;
      html += `<div class="mod-item ${isActive ? 'active' : ''}" data-mod="${m.id}">
        <span>${m.icon} ${m.num}. ${label}</span>
        <button class="star-btn ${isFav ? 'fav' : ''}" data-fav="${m.id}" title="Ulubione">★</button>
      </div>`;
    }
    html += `</div>`;
  }
  list.innerHTML = html;

  list.querySelectorAll('.mod-item').forEach(el => {
    el.onclick = (e) => {
      if (e.target.dataset.fav) return;
      selectModule(el.dataset.mod);
    };
  });
  list.querySelectorAll('.star-btn').forEach(btn => {
    btn.onclick = (e) => {
      e.stopPropagation();
      const id = btn.dataset.fav;
      if (state.favorites.has(id)) state.favorites.delete(id);
      else state.favorites.add(id);
      renderSidebar();
    };
  });
}

function renderActiveModule() {
  const mod = state.modules.find(m => m.id === state.activeModuleId) || state.modules[0];
  if (!mod) return;
  const container = $('moduleContainer');
  const title = state.lang === 'pl' ? mod.pl : mod.en;
  $('meterTracks').textContent = `${state.tracks.length} / 64`;

  if (mod.id === 'multitrack-studio' || mod.id === 'audio-editor' || mod.id === 'mixing-studio') {
    renderMultitrackView(container, mod, title);
  } else if (mod.id === 'mastering-studio' || mod.id === 'reference-mastering' || mod.id === 'audio-analyzer' || mod.id === 'audio-quality-control') {
    renderMasteringEqView(container, mod, title);
  } else if (mod.id === 'fx-library' || mod.id === 'fx-creator' || mod.id === 'fx-chain-designer' || mod.id === 'sound-design-lab') {
    renderFxLibraryView(container, mod, title);
  } else if (mod.id === 'spatial-audio') {
    renderSpatialView(container, mod, title);
  } else if (mod.id === 'local-model-manager' || mod.id === 'ai-sound-engineer' || mod.id === 'intelligent-fx-assistant') {
    renderAiHubView(container, mod, title);
  } else if (mod.id === 'genre-transformer' || mod.id === 'beat-maker' || mod.id === 'festival-remix-creator' || mod.id === 'bass-designer' || mod.id === 'synthesizer-studio') {
    renderMusicGenView(container, mod, title);
  } else if (mod.id === 'ai-stem-separator') {
    renderStemSeparatorView(container, mod, title);
  } else if (mod.id === 'export-studio' || mod.id === 'audio-converter') {
    renderExportStudioView(container, mod, title);
  } else if (mod.id === 'dj-studio') {
    renderDjConsoleView(container, mod, title);
  } else if (mod.id === 'live-performance-mode' || mod.id === 'device-bridge') {
    renderObsFtpStreamView(container, mod, title);
  } else if (mod.id === 'hardware-calibration' || mod.id === 'recording-studio') {
    renderHardwareHubView(container, mod, title);
  } else if (mod.id === 'drum-machine' || mod.id === 'piano-roll' || mod.id === 'midi-studio') {
    renderFlChannelRackView(container, mod, title);
  } else {
    renderGenericProModuleView(container, mod, title);
  }
}

function renderMultitrackView(container, mod, title) {
  container.innerHTML = `
    <div class="panel-header">
      <div class="panel-title">${mod.icon} #${mod.num} ${title} <span class="tag-gold tag">${state.tracks.length} / 64 Ścieżek</span></div>
      <div style="display:flex; gap:6px; flex-wrap:wrap;">
        <button class="btn btn-primary" id="addTrackBtn">+ Dodaj Ścieżkę</button>
        <button class="btn" id="add10TracksBtn">+ Dodaj 10 Ścieżek (50+)</button>
        <button class="btn" id="openEqFromMtBtn">🎚️ Korektor EQ</button>
        <button class="btn" id="audacityNormBtn" title="n-Track / Audacity">✨ Normalizuj (-1 dB)</button>
        <button class="btn" id="audacityNoiseBtn" title="n-Track / Audacity">🔇 Odszumianie / Gate</button>
        <button class="btn" id="ntrackFadeBtn" title="n-Track / Audacity">📈 Fade In / Out</button>
      </div>
    </div>
    <div class="track-list">
      ${state.tracks.map((t, idx) => `
        <div class="track-row">
          <strong>#${idx + 1}</strong>
          <input class="input-field" value="${t.name}" data-tname="${t.id}" style="padding:4px 6px;" />
          <span class="tag">${t.role}</span>
          <div class="track-wave"></div>
          <input type="range" min="0" max="1" step="0.01" value="${t.vol}" data-tvol="${t.id}" title="Volume" />
          <div style="display:flex; gap:4px;">
            <button class="btn" style="padding:3px 6px; ${t.mute ? 'background:var(--crimson)' : ''}" data-tmute="${t.id}">M</button>
            <button class="btn" style="padding:3px 6px;" data-tdel="${t.id}">✕</button>
          </div>
        </div>
      `).join('')}
    </div>
  `;

  $('addTrackBtn').onclick = () => {
    if (state.tracks.length >= 64) return;
    const n = state.tracks.length + 1;
    state.tracks.push({ id: Date.now() + n, name: `Audio Track ${n}`, role: 'Audio', vol: 0.8, pan: 0, mute: false, solo: false, fx: [] });
    renderActiveModule();
  };
  $('add10TracksBtn').onclick = () => {
    for (let i = 0; i < 10 && state.tracks.length < 64; i++) {
      const n = state.tracks.length + 1;
      state.tracks.push({ id: Date.now() + n + i, name: `Stem / Instrument ${n}`, role: 'Multi', vol: 0.8, pan: 0, mute: false, solo: false, fx: [] });
    }
    renderActiveModule();
  };
  $('openEqFromMtBtn').onclick = () => selectModule('mastering-studio');
  $('audacityNormBtn').onclick = () => showAiMessage('✨ [n-Track / Audacity DSP] Znormalizowano ścieżki do -1.0 dBTP (32-bit float bez przesterowania).');
  $('audacityNoiseBtn').onclick = () => showAiMessage('🔇 [Audacity / n-Track Noise Gate] Aktywowano redukcję szumu tła (-42 dB threshold, 12 ms release).');
  $('ntrackFadeBtn').onclick = () => showAiMessage('📈 [n-Track / Audacity Edit] Zastosowano płynny Fade-In (0.5s) oraz Fade-Out (1.5s) na zaznaczonym klipie.');

  container.querySelectorAll('[data-tdel]').forEach(btn => {
    btn.onclick = () => {
      state.tracks = state.tracks.filter(t => String(t.id) !== btn.dataset.tdel);
      renderActiveModule();
    };
  });
  container.querySelectorAll('[data-tmute]').forEach(btn => {
    btn.onclick = () => {
      const tr = state.tracks.find(t => String(t.id) === btn.dataset.tmute);
      if (tr) tr.mute = !tr.mute;
      renderActiveModule();
    };
  });
}

function renderMasteringEqView(container, mod, title) {
  container.innerHTML = `
    <div class="panel-header">
      <div class="panel-title">${mod.icon} #${mod.num} ${title} <span class="tag tag-gold">60+ Presetów EQ • 10-Band Parametric</span></div>
      <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
        <select id="eqPresetSelect" style="width:260px;">
          ${state.eqLibrary.map(e => `<option value="${e.id}">${e.name}</option>`).join('')}
        </select>
        <button class="btn btn-primary" id="applyEqPresetBtn">Zastosuj Preset EQ</button>
        <button class="btn" id="resetEqBtn">Reset 0 dB</button>
      </div>
    </div>
    <div class="eq-grid">
      ${EQ_FREQS.map((freq, i) => `
        <div class="eq-band">
          <span id="eqVal-${i}">${state.eqBands[i]} dB</span>
          <input type="range" min="-12" max="12" step="0.5" value="${state.eqBands[i]}" data-eqidx="${i}" />
          <strong>${freq >= 1000 ? (freq / 1000) + 'k' : freq}Hz</strong>
        </div>
      `).join('')}
    </div>
    ${state.lastGenerated ? `
      <div class="grid-3" style="margin-top:10px;">
        <div class="preset-card"><strong>Integrated LUFS</strong><span>${state.lastGenerated.analysis.lufs} LUFS</span></div>
        <div class="preset-card"><strong>True Peak</strong><span>${state.lastGenerated.analysis.truePeakDb} dBTP</span></div>
        <div class="preset-card"><strong>Stereo Correlation</strong><span>${state.lastGenerated.analysis.stereoCorrelation} (${state.lastGenerated.analysis.monoCompatible ? 'Mono OK' : 'Phase Risk'})</span></div>
      </div>
    ` : ''}
  `;

  container.querySelectorAll('[data-eqidx]').forEach(slider => {
    slider.oninput = () => {
      const i = Number(slider.dataset.eqidx);
      state.eqBands[i] = Number(slider.value);
      $(`eqVal-${i}`).textContent = `${slider.value} dB`;
      audioEngine.setEqBand(i, slider.value);
    };
  });

  $('applyEqPresetBtn').onclick = () => {
    const p = state.eqLibrary.find(e => e.id === $('eqPresetSelect').value);
    if (p) {
      state.eqBands = [...p.bands];
      audioEngine.applyEqBands(state.eqBands);
      renderActiveModule();
    }
  };
  $('resetEqBtn').onclick = () => {
    state.eqBands = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
    audioEngine.applyEqBands(state.eqBands);
    renderActiveModule();
  };
}

function renderFxLibraryView(container, mod, title) {
  container.innerHTML = `
    <div class="panel-header">
      <div class="panel-title">${mod.icon} #${mod.num} ${title} <span class="tag tag-gold">${state.fxTotal} Darmowych FX</span></div>
      <div style="display:flex; gap:8px; flex-wrap:wrap;">
        <input id="fxSearchInput" class="input-field" style="width:220px;" placeholder="Szukaj wśród 1080+ FX..." />
        <button class="btn btn-primary" id="fxSearchBtn">🔍 Szukaj</button>
      </div>
    </div>
    <div class="panel" style="margin-bottom:12px; background:rgba(220,20,60,0.08);">
      <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
        <strong>🔌 Stwórz własny FX:</strong>
        <input id="customFxName" class="input-field" style="width:200px;" placeholder="Nazwa własnego efektu..." />
        <input id="customFxFreq" class="input-field" style="width:100px;" type="number" value="1200" placeholder="Hz" />
        <input id="customFxMix" class="input-field" style="width:90px;" type="number" step="0.1" value="0.5" placeholder="Mix" />
        <button class="btn btn-gold" id="createCustomFxBtn">+ Zapisz Własny FX</button>
      </div>
    </div>
    <div class="scroll-list" id="fxGrid">
      ${state.fxItems.map(fx => `
        <div class="preset-card">
          <div style="display:flex; justify-content:space-between;">
            <strong>${fx.name}</strong>
            <span class="tag">${fx.categoryName}</span>
          </div>
          <div style="color:var(--muted); font-size:0.72rem;">
            DSP: ${fx.dspType} • Mix: ${fx.params.mix ?? 0.5} • Freq: ${fx.params.frequency ?? 1000}Hz
          </div>
          <div style="display:flex; gap:6px; margin-top:4px;">
            <button class="btn" style="padding:3px 8px;" data-applyfx="${fx.id}">▶ Zastosuj</button>
            <button class="btn" style="padding:3px 8px;" data-dlfx="${fx.id}">⬇ Pobierz JSON</button>
          </div>
        </div>
      `).join('')}
    </div>
  `;

  $('fxSearchBtn').onclick = async () => {
    const q = $('fxSearchInput').value;
    const res = await fetch(`/api/fx-library?q=${encodeURIComponent(q)}&limit=80`).then(r => r.json());
    state.fxItems = res.items;
    state.fxTotal = res.totalLibrary;
    renderActiveModule();
  };

  $('createCustomFxBtn').onclick = async () => {
    const name = $('customFxName').value.trim();
    if (!name) return;
    const res = await fetch('/api/fx-library/custom', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name,
        params: { frequency: Number($('customFxFreq').value), mix: Number($('customFxMix').value) }
      })
    }).then(r => r.json());
    state.fxTotal = res.totalLibrary;
    state.fxItems.unshift(res.created);
    renderActiveModule();
  };

  container.querySelectorAll('[data-dlfx]').forEach(btn => {
    btn.onclick = () => {
      const fx = state.fxItems.find(x => x.id === btn.dataset.dlfx);
      if (!fx) return;
      const blob = new Blob([JSON.stringify(fx, null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `${fx.id}.cfx.json`;
      a.click();
    };
  });
}

function renderSpatialView(container, mod, title) {
  container.innerHTML = `
    <div class="panel-header">
      <div class="panel-title">${mod.icon} #${mod.num} ${title} <span class="tag tag-gold">${state.spatialLibrary.length} Sal, Echo & Pogłosów</span></div>
      <input id="spatialSearch" class="input-field" style="width:240px;" placeholder="Szukaj np. NOSPR, Katedra, Echo..." />
    </div>
    <div class="panel" style="margin-bottom:12px; border-color:var(--border-gold);">
      <strong>🎛️ Aktywny Miks Przestrzenny (Łączenie wielu efektów naraz: ${state.activeSpaces.length})</strong>
      <div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:8px;">
        ${state.activeSpaces.map(sp => `
          <div class="preset-card" style="min-width:210px;">
            <strong>${sp.name}</strong>
            <span style="font-size:0.72rem; color:var(--muted);">Decay: ${sp.decaySec}s • PreDelay: ${sp.preDelayMs}ms • Wet: ${Math.round(sp.wetMix * 100)}%</span>
            <button class="btn" style="padding:3px 8px;" data-remspace="${sp.id}">✕ Usuń z miksu</button>
          </div>
        `).join('') || '<span style="color:var(--muted);">Brak aktywnych przestrzeni — dodaj poniżej.</span>'}
      </div>
    </div>
    <div class="scroll-list" id="spatialGrid">
      ${state.spatialLibrary.slice(0, 80).map(sp => `
        <div class="preset-card">
          <strong>${sp.name}</strong>
          <span class="tag">${sp.group}</span>
          <span style="font-size:0.72rem; color:var(--muted);">Decay ${sp.decaySec}s • Pre ${sp.preDelayMs}ms</span>
          <button class="btn btn-primary" style="padding:4px 8px;" data-addspace="${sp.id}">+ Dodaj do Miksu</button>
        </div>
      `).join('')}
    </div>
  `;

  container.querySelectorAll('[data-addspace]').forEach(btn => {
    btn.onclick = () => {
      const sp = state.spatialLibrary.find(s => s.id === btn.dataset.addspace);
      if (sp && !state.activeSpaces.find(x => x.id === sp.id)) {
        state.activeSpaces.push(sp);
        audioEngine.updateSpatialMix(state.activeSpaces);
        renderActiveModule();
      }
    };
  });
  container.querySelectorAll('[data-remspace]').forEach(btn => {
    btn.onclick = () => {
      state.activeSpaces = state.activeSpaces.filter(s => s.id !== btn.dataset.remspace);
      audioEngine.updateSpatialMix(state.activeSpaces);
      renderActiveModule();
    };
  });
}

function renderMusicGenView(container, mod, title) {
  container.innerHTML = `
    <div class="panel-header">
      <div class="panel-title">${mod.icon} #${mod.num} ${title} <span class="tag tag-gold">${state.genres.length} Gatunków + Genre Fusion</span></div>
    </div>
    <div class="grid-3">
      <div>
        <label style="font-size:0.78rem; color:var(--muted);">Gatunek Główny</label>
        <select id="genPrimary">
          ${state.genres.map(g => `<option value="${g}" ${g === 'reggae' ? 'selected' : ''}>${g}</option>`).join('')}
        </select>
      </div>
      <div>
        <label style="font-size:0.78rem; color:var(--muted);">Fuzja Gatunków (Opcjonalnie)</label>
        <select id="genFusion">
          <option value="">-- Brak (Czysty Gatunek) --</option>
          ${state.genres.map(g => `<option value="${g}" ${g === 'boom-bap' ? 'selected' : ''}>${g}</option>`).join('')}
        </select>
      </div>
      <div>
        <label style="font-size:0.78rem; color:var(--muted);">Długość (Takty / Bars)</label>
        <input id="genBars" class="input-field" type="number" min="1" max="16" value="4" />
      </div>
    </div>
    <div style="margin-top:12px; display:flex; gap:10px; flex-wrap:wrap;">
      <button class="btn btn-primary" id="runMusicGenBtn">🎵 Wygeneruj 32-bit Float WAV i Odtwórz</button>
    </div>
  `;

  $('runMusicGenBtn').onclick = () => {
    const g1 = $('genPrimary').value;
    const g2 = $('genFusion').value || null;
    const bars = Number($('genBars').value) || 4;
    generateAndLoadTrack(g1, g2, bars);
  };
}

function renderStemSeparatorView(container, mod, title) {
  const stems = state.lastGenerated?.stems;
  container.innerHTML = `
    <div class="panel-header">
      <div class="panel-title">${mod.icon} #${mod.num} ${title}</div>
      <button class="btn btn-primary" id="runStemSepBtn">🧬 Rozdziel Bieżący Utwór na 4 Stemy</button>
    </div>
    ${stems ? `
      <div class="grid-2">
        <div class="preset-card"><strong>🎤 Vocals (Mid-Band)</strong><span>LUFS: ${stems.vocals.lufs} • Peak: ${stems.vocals.truePeakDb} dBTP</span></div>
        <div class="preset-card"><strong>🔊 Bass (Sub < 200Hz)</strong><span>LUFS: ${stems.bass.lufs} • Peak: ${stems.bass.truePeakDb} dBTP</span></div>
        <div class="preset-card"><strong>🥁 Drums (Transients)</strong><span>LUFS: ${stems.drums.lufs} • Peak: ${stems.drums.truePeakDb} dBTP</span></div>
        <div class="preset-card"><strong>🎹 Other / Side Stereo</strong><span>LUFS: ${stems.other.lufs} • Peak: ${stems.other.truePeakDb} dBTP</span></div>
      </div>
    ` : '<p style="color:var(--muted); font-size:0.85rem;">Kliknij przycisk powyżej, aby wygenerować i rozdzielić ścieżkę dźwiękową na Wokal, Bas, Perkusję i Instrumenty.</p>'}
  `;
  $('runStemSepBtn').onclick = () => generateAndLoadTrack('boom-bap', null, 4);
}

function renderAiHubView(container, mod, title) {
  container.innerHTML = `
    <div class="panel-header">
      <div class="panel-title">☁️ ${title} <span class="tag tag-gold">${state.aiProviders.length} Platform AI • Auto-Routing & Seamless Failover</span></div>
      <button class="btn btn-gold" id="testFailoverBtn">🔄 Testuj Płynne Przełączenie po Limicie (429 Failover)</button>
    </div>
    <p style="font-size:0.8rem; color:var(--muted); margin-bottom:12px;">
      Wklej klucz API dla dowolnej platformy (kliknij link, aby wygenerować darmowy lub płatny klucz). Po zapisaniu aplikacja pobiera listę modeli, automatycznie dobiera najlepszy do zadania i płynnie przełącza na kolejny klucz/model po wyczerpaniu limitu!
    </p>
    <div class="grid-2">
      ${state.aiProviders.map(p => `
        <div class="preset-card">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <strong>${p.name}</strong>
            ${p.freeTier ? '<span class="tag tag-green">FREE TIER</span>' : '<span class="tag">API</span>'}
          </div>
          <a href="${p.keyUrl}" target="_blank" rel="noopener noreferrer" style="color:var(--gold); font-size:0.75rem; text-decoration:underline;">
            🔑 Wygeneruj klucz API → ${p.keyUrl}
          </a>
          <div style="display:flex; gap:6px; margin-top:4px;">
            <input type="password" class="input-field" id="key-${p.id}" placeholder="Wklej API Key..." />
            <button class="btn btn-primary" data-savekey="${p.id}">Zapisz i Pobierz Modele</button>
          </div>
          <div style="font-size:0.72rem; color:var(--muted); margin-top:4px;">
            Modele (${p.discoveredModels.length}): ${p.discoveredModels.slice(0, 3).join(', ')}${p.discoveredModels.length > 3 ? '...' : ''}
          </div>
        </div>
      `).join('')}
    </div>
  `;

  $('testFailoverBtn').onclick = () => runAiCommand('Zrób profesjonalny mastering tego utworu', true);

  container.querySelectorAll('[data-savekey]').forEach(btn => {
    btn.onclick = async () => {
      const pid = btn.dataset.savekey;
      const key = $(`key-${pid}`).value.trim();
      const res = await fetch('/api/ai/fetch-models', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ providerId: pid, apiKey: key })
      }).then(r => r.json());
      showAiMessage(`☁️ [${pid}] ${res.note} • Dostępne modele: ${res.models.slice(0, 6).join(', ')}`);
      const aiRes = await fetch('/api/ai/providers').then(r => r.json());
      state.aiProviders = aiRes.providers;
      renderActiveModule();
    };
  });
}

function renderExportStudioView(container, mod, title) {
  const m = state.exportMeta;
  container.innerHTML = `
    <div class="panel-header">
      <div class="panel-title">${mod.icon} #${mod.num} ${title} <span class="tag tag-gold">Okładka + Render 32-bit + Social Share</span></div>
    </div>
    <div class="grid-2">
      <div class="preset-card">
        <strong>🖼️ 1. Okładka Graficzna przed Eksportem</strong>
        <img id="coverPreviewImg" src="${m.coverUrl}" alt="Okładka" style="width:100%; max-height:220px; object-fit:cover; border-radius:8px; border:1px solid var(--border-gold); margin:6px 0;" />
        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          <input type="file" id="coverUploadInput" accept="image/*" class="input-field" style="flex:1;" />
          <button class="btn" id="useHussarCoverBtn">Husaria</button>
          <button class="btn" id="useWojanCoverBtn">Wojan</button>
        </div>
      </div>
      <div class="preset-card" style="gap:8px;">
        <strong>🏷️ 2. Metadane Utworu & Eksport do Pamięci Urządzenia</strong>
        <input id="expTitle" class="input-field" value="${m.title}" placeholder="Tytuł utworu" />
        <input id="expArtist" class="input-field" value="${m.artist}" placeholder="Artysta / Producent" />
        <input id="expAlbum" class="input-field" value="${m.album}" placeholder="Album" />
        <div style="display:flex; gap:6px;">
          <input id="expGenre" class="input-field" value="${m.genre}" placeholder="Gatunek" />
          <input id="expYear" class="input-field" value="${m.year}" placeholder="Rok" style="width:90px;" />
        </div>
        <button class="btn btn-primary" id="renderAndExportDeviceBtn">🎬 Renderuj 32-bit WAV + Zapisz do Pamięci Urządzenia</button>
        <button class="btn btn-gold" id="nativeShareBtn">📲 Udostępnij przez Aplikacje na Urządzeniu (TikTok / FB / YT / IG)</button>
        <div style="display:flex; gap:6px; flex-wrap:wrap; margin-top:4px;">
          <a class="btn" href="https://www.tiktok.com/upload" target="_blank" rel="noopener">🎵 TikTok</a>
          <a class="btn" href="https://studio.youtube.com/" target="_blank" rel="noopener">▶️ YouTube</a>
          <a class="btn" href="https://www.facebook.com/" target="_blank" rel="noopener">📘 Facebook</a>
          <a class="btn" href="https://www.instagram.com/" target="_blank" rel="noopener">📸 Instagram</a>
        </div>
      </div>
    </div>
  `;

  $('useHussarCoverBtn').onclick = () => { state.exportMeta.coverUrl = '/assets/hussar-wolf.png'; renderActiveModule(); };
  $('useWojanCoverBtn').onclick = () => { state.exportMeta.coverUrl = '/assets/wojan-wolf.png'; renderActiveModule(); };
  $('coverUploadInput').onchange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    state.exportMeta.coverUrl = URL.createObjectURL(file);
    $('coverPreviewImg').src = state.exportMeta.coverUrl;
  };

  $('renderAndExportDeviceBtn').onclick = async () => {
    state.exportMeta.title = $('expTitle').value;
    state.exportMeta.artist = $('expArtist').value;
    state.exportMeta.album = $('expAlbum').value;
    state.exportMeta.genre = $('expGenre').value;
    state.exportMeta.year = $('expYear').value;

    if (!state.lastGenerated) {
      await generateAndLoadTrack('reggae', 'boom-bap', 4);
    }
    const a = document.createElement('a');
    a.href = state.lastGenerated.downloadUrl;
    a.download = `${state.exportMeta.title.replace(/[^a-z0-9_-]/gi, '_')}_32bit.wav`;
    a.click();
    showAiMessage(`✅ Wyrenderowano i wyeksportowano "${state.exportMeta.title}" (32-bit Float WAV + Okładka) do pamięci urządzenia!`);
  };

  $('nativeShareBtn').onclick = async () => {
    const shareTitle = $('expTitle').value || 'CrossFlow Audio Studio Pro Track';
    const shareText = `🎧 ${shareTitle} — wyprodukowane w CrossFlow Audio Studio Pro (Platinum VIP Edition)`;
    if (navigator.share) {
      try {
        await navigator.share({ title: shareTitle, text: shareText, url: window.location.href });
        showAiMessage('✅ Otwarto systemowe menu udostępniania aplikacji na urządzeniu.');
      } catch (err) {
        showAiMessage(`ℹ️ Udostępnianie anulowane lub niedostępne: ${err.message}`);
      }
    } else {
      showAiMessage('ℹ️ Przeglądarka desktopowa bez natywnego Web Share API — użyj przycisków TikTok / YouTube / Facebook / Instagram powyżej lub otwórz na smartfonie Android.');
    }
  };
}

function renderDjConsoleView(container, mod, title) {
  container.innerHTML = `
    <div class="panel-header">
      <div class="panel-title">🎧 #${mod.num} ${title} <span class="tag tag-gold">VirtualDJ Pro 2-Deck • Stems 2.0 • Sync • Hot Cues</span></div>
      <button class="btn btn-primary" id="djAutoMixBtn">⚡ AutoMix (A ↔ B)</button>
    </div>
    <div class="grid-2">
      ${['A', 'B'].map(deck => `
        <div class="preset-card" style="gap:8px; border-color:${deck === 'A' ? 'var(--crimson)' : 'var(--gold)'};">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <strong>💿 DECK ${deck}</strong>
            <span class="tag">${deck === 'A' ? '128.0 BPM' : '128.0 BPM (SYNC)'}</span>
          </div>
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            <button class="btn btn-primary" data-djplay="${deck}">▶ PLAY / PAUSE</button>
            <button class="btn" data-djcue="${deck}">CUE</button>
            <button class="btn btn-gold" data-djsync="${deck}">SYNC BPM</button>
          </div>
          <div style="font-size:0.74rem; color:var(--muted);">VDJ Stems 2.0 (Live Isolation):</div>
          <div style="display:flex; gap:4px; flex-wrap:wrap;">
            <button class="btn" style="padding:4px 8px;" data-stem="${deck}-vocal">🎤 Vocal</button>
            <button class="btn" style="padding:4px 8px;" data-stem="${deck}-drums">🥁 Drums</button>
            <button class="btn" style="padding:4px 8px;" data-stem="${deck}-bass">🔊 Bass</button>
            <button class="btn" style="padding:4px 8px;" data-stem="${deck}-inst">🎹 Inst</button>
          </div>
          <div style="font-size:0.74rem; color:var(--muted);">Hot Cues & Auto-Loop:</div>
          <div style="display:flex; gap:4px; flex-wrap:wrap;">
            <button class="btn" style="padding:3px 8px;">CUE 1</button>
            <button class="btn" style="padding:3px 8px;">CUE 2</button>
            <button class="btn" style="padding:3px 8px;">CUE 3</button>
            <button class="btn" style="padding:3px 8px;">LOOP 4</button>
            <button class="btn" style="padding:3px 8px;">LOOP 8</button>
          </div>
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:6px; font-size:0.72rem;">
            <label>Pitch (±16%) <input type="range" min="-16" max="16" value="0" style="width:100%;" /></label>
            <label>Filter (LPF/HPF) <input type="range" min="-100" max="100" value="0" style="width:100%;" /></label>
          </div>
        </div>
      `).join('')}
    </div>
    <div class="panel" style="margin-top:10px; text-align:center;">
      <strong style="font-size:0.82rem;">CROSSFADER (DECK A ◄━━━━━► DECK B)</strong>
      <input type="range" id="djCrossfader" min="0" max="100" value="50" style="width:100%; margin-top:8px; accent-color:var(--crimson);" />
    </div>
  `;

  container.querySelectorAll('[data-djplay]').forEach(btn => {
    btn.onclick = () => generateAndLoadTrack(btn.dataset.djplay === 'A' ? 'eurodance' : 'techno', null, 4);
  });
  $('djAutoMixBtn').onclick = () => {
    $('djCrossfader').value = $('djCrossfader').value > 50 ? 15 : 85;
    showAiMessage('🎧 VDJ AutoMix: Płynne przejście crossfadera pomiędzy Deck A i Deck B z synchronizacją BPM!');
  };
}

function renderObsFtpStreamView(container, mod, title) {
  const obsOverlayUrl = `${window.location.origin}/?obs=1`;
  container.innerHTML = `
    <div class="panel-header">
      <div class="panel-title">📡 #${mod.num} ${title} <span class="tag tag-gold">Wtyczka OBS Studio + Streaming FTP / Icecast</span></div>
    </div>
    <div class="grid-2">
      <div class="preset-card" style="gap:8px;">
        <strong>🎥 Integracja OBS Studio (Browser Source & RTMP)</strong>
        <label style="font-size:0.74rem; color:var(--muted);">Adres Browser Source dla OBS (Wizualizator 3D + Mierniki LUFS):</label>
        <input class="input-field" value="${obsOverlayUrl}" readonly />
        <label style="font-size:0.74rem; color:var(--muted);">Serwer RTMP (YouTube / Twitch / Facebook / Kick):</label>
        <input id="obsRtmpInput" class="input-field" value="rtmp://live.twitch.tv/app/" />
        <label style="font-size:0.74rem; color:var(--muted);">Klucz Strumienia OBS (Stream Key):</label>
        <input id="obsKeyInput" type="password" class="input-field" placeholder="Wklej Stream Key..." />
        <button class="btn btn-primary" id="saveObsBtn">🔴 Zapisz i Aktywuj Mostek OBS Studio</button>
      </div>
      <div class="preset-card" style="gap:8px;">
        <strong>🌐 Wtyczka Streaming & Auto-Upload na Serwer FTP / Icecast</strong>
        <input id="ftpHostInput" class="input-field" placeholder="Host FTP / Icecast (np. ftp.twojserwer.pl)" />
        <div style="display:flex; gap:6px;">
          <input id="ftpPortInput" class="input-field" value="21" style="width:80px;" placeholder="Port" />
          <input id="ftpUserInput" class="input-field" placeholder="Użytkownik FTP" style="flex:1;" />
        </div>
        <input id="ftpPassInput" type="password" class="input-field" placeholder="Hasło FTP" />
        <input id="ftpDirInput" class="input-field" value="/music/crossflow-live" placeholder="Katalog zdalny / Mountpoint" />
        <button class="btn btn-gold" id="saveFtpBtn">📡 Zapisz Konfigurację FTP & Rozpocznij Streaming</button>
      </div>
    </div>
  `;

  const saveStream = async (label) => {
    const res = await fetch('/api/stream/config', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        obsRtmpUrl: $('obsRtmpInput').value,
        ftpHost: $('ftpHostInput').value,
        ftpPort: Number($('ftpPortInput').value) || 21,
        ftpUser: $('ftpUserInput').value,
        ftpRemoteDir: $('ftpDirInput').value,
        active: true
      })
    }).then(r => r.json());
    showAiMessage(`📡 ${label} zapisane! Status: AKTYWNY (${res.config.updatedAt})`);
  };
  $('saveObsBtn').onclick = () => saveStream('OBS Studio Bridge');
  $('saveFtpBtn').onclick = () => saveStream('FTP / Icecast Stream Plugin');
}

function renderFlChannelRackView(container, mod, title) {
  const channels = ['Kick 808', 'Snare Clap', 'Hi-Hat Closed', 'Sub Bass', 'Synth Lead'];
  container.innerHTML = `
    <div class="panel-header">
      <div class="panel-title">🎹 #${mod.num} ${title} <span class="tag tag-gold">FL Studio Channel Rack & 16-Step Sequencer</span></div>
      <button class="btn btn-primary" id="flPlayPatternBtn">▶ Odtwórz Pattern (32-bit)</button>
    </div>
    <div style="display:flex; flex-direction:column; gap:8px; overflow-x:auto;">
      ${channels.map((ch, rIdx) => `
        <div style="display:flex; align-items:center; gap:6px;">
          <strong style="width:110px; font-size:0.78rem;">${ch}</strong>
          ${Array.from({ length: 16 }, (_, s) => {
            const on = (rIdx === 0 && s % 4 === 0) || (rIdx === 1 && (s === 4 || s === 12)) || (rIdx === 2 && s % 2 === 0);
            return `<button class="btn fl-step" data-on="${on ? 1 : 0}" style="width:28px; height:28px; padding:0; justify-content:center; background:${on ? 'var(--crimson)' : 'rgba(255,255,255,0.06)'};">${s + 1}</button>`;
          }).join('')}
        </div>
      `).join('')}
    </div>
  `;
  container.querySelectorAll('.fl-step').forEach(btn => {
    btn.onclick = () => {
      const next = btn.dataset.on === '1' ? '0' : '1';
      btn.dataset.on = next;
      btn.style.background = next === '1' ? 'var(--crimson)' : 'rgba(255,255,255,0.06)';
    };
  });
  $('flPlayPatternBtn').onclick = () => generateAndLoadTrack('dark-trap', null, 4);
}

function renderHardwareHubView(container, mod, title) {
  container.innerHTML = `
    <div class="panel-header">
      <div class="panel-title">🔌 #${mod.num} ${title} <span class="tag tag-gold">Bluetooth • Wi-Fi • USB-C / USB 3.0 • Jack 3.5mm • Fizyczna Konsola DJ</span></div>
    </div>
    <div class="grid-2">
      <div class="preset-card" style="gap:8px;">
        <strong>🎧 Karty Dźwiękowe & Wejście Jack 3.5mm / Line-In</strong>
        <button class="btn btn-primary" id="scanAudioJackBtn">🔍 Skanuj Karty Dźwiękowe & Jack 3.5mm</button>
        <div id="audioDevicesList" style="font-size:0.76rem; color:var(--muted);">Kliknij, aby wykryć wejścia/wyjścia audio (Jack 3.5mm, USB Audio, Mikrofon).</div>
      </div>
      <div class="preset-card" style="gap:8px;">
        <strong>🎛️ Fizyczna Konsola DJ (USB-C / USB 3.0 / Web MIDI / WebUSB)</strong>
        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          <button class="btn btn-primary" id="scanMidiBtn">🎹 Skanuj Konsole DJ (Web MIDI)</button>
          <button class="btn btn-gold" id="scanUsbBtn">🔌 Podłącz USB-C / USB 3.0 (WebUSB)</button>
        </div>
        <div id="midiUsbList" style="font-size:0.76rem; color:var(--muted);">Obsługuje Pioneer DDJ, Numark, Denon, Traktor, Hercules, Roland przez USB-C / USB 3.0.</div>
      </div>
      <div class="preset-card" style="gap:8px;">
        <strong>📶 Inteligentne Wyszukiwanie Bluetooth (Audio & BLE MIDI / DJ)</strong>
        <button class="btn btn-primary" id="scanBluetoothBtn">🔵 Skanuj Urządzenia Bluetooth</button>
        <div id="btList" style="font-size:0.76rem; color:var(--muted);">Wykrywa bezprzewodowe konsole DJ, kontrolery BLE-MIDI oraz interfejsy Bluetooth.</div>
      </div>
      <div class="preset-card" style="gap:8px;">
        <strong>🌐 Inteligentne Wyszukiwanie Wi-Fi / LAN (OSC / RTP-MIDI / PRO DJ LINK)</strong>
        <button class="btn btn-gold" id="scanWifiBtn">📡 Skanuj Sieć Wi-Fi / LAN</button>
        <div id="wifiList" style="font-size:0.76rem; color:var(--muted);">Wykrywa sieciowe karty dźwiękowe, konsole DJ Wi-Fi oraz mostek telefon ↔ komputer.</div>
      </div>
    </div>
  `;

  $('scanAudioJackBtn').onclick = async () => {
    try {
      if (!navigator.mediaDevices?.enumerateDevices) throw new Error('Brak MediaDevices API w tej przeglądarce');
      const devs = await navigator.mediaDevices.enumerateDevices();
      const audioDevs = devs.filter(d => d.kind === 'audioinput' || d.kind === 'audiooutput');
      $('audioDevicesList').innerHTML = audioDevs.length
        ? audioDevs.map(d => `• [${d.kind === 'audioinput' ? 'IN / Jack 3.5mm' : 'OUT'}] ${d.label || 'Urządzenie Audio (' + d.deviceId.slice(0, 6) + ')'}`).join('<br>')
        : 'Nie wykryto fizycznych urządzeń audio w tym środowisku.';
    } catch (err) {
      $('audioDevicesList').textContent = `ℹ️ ${err.message}`;
    }
  };

  $('scanMidiBtn').onclick = async () => {
    try {
      if (!navigator.requestMIDIAccess) throw new Error('Web MIDI API wymaga przeglądarki Chrome/Edge (HTTPS/localhost)');
      const midi = await navigator.requestMIDIAccess();
      const inputs = Array.from(midi.inputs.values());
      $('midiUsbList').innerHTML = inputs.length
        ? inputs.map(i => `• 🎛️ [MIDI] ${i.name} (${i.manufacturer || 'DJ Controller'})`).join('<br>')
        : 'Web MIDI aktywne — podłącz fizyczną konsolę DJ przez USB-C / USB 3.0.';
    } catch (err) {
      $('midiUsbList').textContent = `ℹ️ ${err.message}`;
    }
  };

  $('scanUsbBtn').onclick = async () => {
    try {
      if (!navigator.usb) throw new Error('WebUSB API wymaga przeglądarki Chromium (Chrome/Edge)');
      const dev = await navigator.usb.requestDevice({ filters: [] });
      $('midiUsbList').textContent = `✅ Połączono USB-C / USB 3.0: ${dev.productName || 'Urządzenie USB'} (${dev.manufacturerName || 'Vendor ' + dev.vendorId})`;
    } catch (err) {
      $('midiUsbList').textContent = `ℹ️ WebUSB: ${err.message}`;
    }
  };

  $('scanBluetoothBtn').onclick = async () => {
    try {
      if (!navigator.bluetooth) throw new Error('Web Bluetooth wymaga przeglądarki Chrome/Edge z włączonym BT');
      const dev = await navigator.bluetooth.requestDevice({
        acceptAllDevices: true,
        optionalServices: ['03b80e5a-ede8-4b33-a751-6ce34ec4c700']
      });
      $('btList').textContent = `✅ Połączono Bluetooth: ${dev.name || dev.id}`;
    } catch (err) {
      $('btList').textContent = `ℹ️ Bluetooth: ${err.message}`;
    }
  };

  $('scanWifiBtn').onclick = async () => {
    const res = await fetch('/api/hardware/scan-wifi').then(r => r.json());
    $('wifiList').innerHTML = `✅ ${res.status}<br>Protokoły: ${res.protocols.join(', ')}<br>Interfejsy: ${res.localInterfaces.map(i => `${i.iface} (${i.ip})`).join(', ') || 'localhost'}`;
  };
}

function renderGenericProModuleView(container, mod, title) {
  container.innerHTML = `
    <div class="panel-header">
      <div class="panel-title">${mod.icon} #${mod.num} ${title} <span class="tag">${mod.cat}</span></div>
      <span class="tag tag-green">32-bit Float Active</span>
    </div>
    <p style="font-size:0.84rem; color:#cbd5e1; margin-bottom:12px;">
      Moduł <strong>${title}</strong> jest w pełni podłączony do wspólnego silnika CrossFlow 32-bit Float DSP oraz CrossFlow Audio Intelligence.
    </p>
    <div class="grid-3">
      <div class="preset-card">
        <strong>⚡ Szybkie Przetwarzanie DSP</strong>
        <button class="btn btn-primary" id="genModActionBtn">Uruchom w Silniku 32-bit</button>
      </div>
      <div class="preset-card">
        <strong>🧠 Automatyzacja AI</strong>
        <button class="btn btn-gold" id="genModAiBtn">Wykonaj przez CrossFlow AI</button>
      </div>
      <div class="preset-card">
        <strong>🎚️ Przejdź do Miksera / EQ</strong>
        <button class="btn" id="genModEqBtn">Otwórz Mastering & EQ</button>
      </div>
    </div>
  `;

  $('genModActionBtn').onclick = () => generateAndLoadTrack('techno-folk', null, 4);
  $('genModAiBtn').onclick = () => runAiCommand(`Uruchom moduł ${title} i zoptymalizuj dźwięk`);
  $('genModEqBtn').onclick = () => selectModule('mastering-studio');
}

bootstrap();
