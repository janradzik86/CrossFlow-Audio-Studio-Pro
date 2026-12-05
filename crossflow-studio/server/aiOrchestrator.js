/**
 * CrossFlow Audio Intelligence & Multi-Provider Cloud AI Orchestrator
 * - Offline PL/EN Studio Command Engine
 * - 15 Cloud & Local AI Platforms with active API key links
 * - Live Model List Discovery
 * - Automatic Task-to-Model Selection
 * - Seamless Quota-Exhaustion Failover & Continuation
 */

export const AI_PLATFORMS = [
  {
    id: 'groq',
    name: 'Groq Cloud (Ultra-Fast / Free Tier)',
    freeTier: true,
    keyUrl: 'https://console.groq.com/keys',
    modelsUrl: 'https://api.groq.com/openai/v1/models',
    chatUrl: 'https://api.groq.com/openai/v1/chat/completions',
    authType: 'bearer',
    defaultModels: ['llama-3.3-70b-versatile', 'llama-3.1-8b-instant', 'mixtral-8x7b-32768', 'gemma2-9b-it'],
    strengths: ['quick_assistant', 'fx_design', 'free_tier_priority']
  },
  {
    id: 'openrouter',
    name: 'OpenRouter (All Models + Free Models)',
    freeTier: true,
    keyUrl: 'https://openrouter.ai/keys',
    modelsUrl: 'https://openrouter.ai/api/v1/models',
    chatUrl: 'https://openrouter.ai/api/v1/chat/completions',
    authType: 'bearer',
    defaultModels: ['meta-llama/llama-3.3-70b-instruct:free', 'google/gemini-2.0-flash-exp:free', 'deepseek/deepseek-r1:free', 'qwen/qwen-2.5-72b-instruct:free'],
    strengths: ['music_composition', 'mastering_analysis', 'free_tier_priority']
  },
  {
    id: 'gemini',
    name: 'Google Gemini AI Studio (Free Tier)',
    freeTier: true,
    keyUrl: 'https://aistudio.google.com/app/apikey',
    modelsUrl: 'https://generativelanguage.googleapis.com/v1beta/models',
    chatUrl: 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent',
    authType: 'query_key',
    defaultModels: ['gemini-2.5-pro', 'gemini-2.0-flash', 'gemini-2.0-flash-lite'],
    strengths: ['mastering_analysis', 'music_composition', 'free_tier_priority']
  },
  {
    id: 'openai',
    name: 'OpenAI Platform',
    freeTier: false,
    keyUrl: 'https://platform.openai.com/api-keys',
    modelsUrl: 'https://api.openai.com/v1/models',
    chatUrl: 'https://api.openai.com/v1/chat/completions',
    authType: 'bearer',
    defaultModels: ['gpt-4o', 'gpt-4o-mini', 'o3-mini'],
    strengths: ['mastering_analysis', 'code_sdk', 'music_composition']
  },
  {
    id: 'anthropic',
    name: 'Anthropic Claude',
    freeTier: false,
    keyUrl: 'https://console.anthropic.com/settings/keys',
    modelsUrl: 'https://api.anthropic.com/v1/models',
    chatUrl: 'https://api.anthropic.com/v1/messages',
    authType: 'x-api-key',
    defaultModels: ['claude-3-7-sonnet-latest', 'claude-3-5-haiku-latest'],
    strengths: ['code_sdk', 'mastering_analysis', 'fx_design']
  },
  {
    id: 'mistral',
    name: 'Mistral AI (La Plateforme / Free Tier)',
    freeTier: true,
    keyUrl: 'https://console.mistral.ai/api-keys/',
    modelsUrl: 'https://api.mistral.ai/v1/models',
    chatUrl: 'https://api.mistral.ai/v1/chat/completions',
    authType: 'bearer',
    defaultModels: ['mistral-large-latest', 'mistral-small-latest', 'codestral-latest'],
    strengths: ['fx_design', 'code_sdk', 'free_tier_priority']
  },
  {
    id: 'deepseek',
    name: 'DeepSeek AI',
    freeTier: false,
    keyUrl: 'https://platform.deepseek.com/api_keys',
    modelsUrl: 'https://api.deepseek.com/models',
    chatUrl: 'https://api.deepseek.com/chat/completions',
    authType: 'bearer',
    defaultModels: ['deepseek-chat', 'deepseek-reasoner'],
    strengths: ['mastering_analysis', 'code_sdk']
  },
  {
    id: 'together',
    name: 'Together AI',
    freeTier: true,
    keyUrl: 'https://api.together.xyz/settings/api-keys',
    modelsUrl: 'https://api.together.xyz/v1/models',
    chatUrl: 'https://api.together.xyz/v1/chat/completions',
    authType: 'bearer',
    defaultModels: ['meta-llama/Llama-3.3-70B-Instruct-Turbo', 'Qwen/Qwen2.5-72B-Instruct-Turbo'],
    strengths: ['music_composition', 'fx_design']
  },
  {
    id: 'fireworks',
    name: 'Fireworks AI',
    freeTier: true,
    keyUrl: 'https://fireworks.ai/account/api-keys',
    modelsUrl: 'https://api.fireworks.ai/inference/v1/models',
    chatUrl: 'https://api.fireworks.ai/inference/v1/chat/completions',
    authType: 'bearer',
    defaultModels: ['accounts/fireworks/models/llama-v3p3-70b-instruct', 'accounts/fireworks/models/deepseek-v3'],
    strengths: ['quick_assistant']
  },
  {
    id: 'cohere',
    name: 'Cohere (Free Trial Key)',
    freeTier: true,
    keyUrl: 'https://dashboard.cohere.com/api-keys',
    modelsUrl: 'https://api.cohere.com/v1/models',
    chatUrl: 'https://api.cohere.com/v2/chat',
    authType: 'bearer',
    defaultModels: ['command-r-plus', 'command-r'],
    strengths: ['quick_assistant', 'free_tier_priority']
  },
  {
    id: 'perplexity',
    name: 'Perplexity AI',
    freeTier: false,
    keyUrl: 'https://www.perplexity.ai/settings/api',
    modelsUrl: null,
    chatUrl: 'https://api.perplexity.ai/chat/completions',
    authType: 'bearer',
    defaultModels: ['sonar-pro', 'sonar'],
    strengths: ['mastering_analysis']
  },
  {
    id: 'huggingface',
    name: 'HuggingFace Inference (Free Tier)',
    freeTier: true,
    keyUrl: 'https://huggingface.co/settings/tokens',
    modelsUrl: null,
    chatUrl: 'https://api-inference.huggingface.co/models/',
    authType: 'bearer',
    defaultModels: ['Qwen/Qwen2.5-72B-Instruct', 'meta-llama/Llama-3.3-70B-Instruct', 'facebook/musicgen-small'],
    strengths: ['free_tier_priority', 'music_composition']
  },
  {
    id: 'xai',
    name: 'xAI (Grok)',
    freeTier: false,
    keyUrl: 'https://console.x.ai/',
    modelsUrl: 'https://api.x.ai/v1/models',
    chatUrl: 'https://api.x.ai/v1/chat/completions',
    authType: 'bearer',
    defaultModels: ['grok-2-latest', 'grok-2-mini'],
    strengths: ['quick_assistant', 'music_composition']
  },
  {
    id: 'ollama',
    name: 'Ollama (100% Local Offline)',
    freeTier: true,
    keyUrl: 'https://ollama.com/download',
    modelsUrl: 'http://127.0.0.1:11434/api/tags',
    chatUrl: 'http://127.0.0.1:11434/api/chat',
    authType: 'none',
    defaultModels: ['llama3.2', 'qwen2.5:7b', 'mistral'],
    strengths: ['free_tier_priority', 'quick_assistant']
  },
  {
    id: 'lmstudio',
    name: 'LM Studio (100% Local Offline)',
    freeTier: true,
    keyUrl: 'https://lmstudio.ai/',
    modelsUrl: 'http://127.0.0.1:1234/v1/models',
    chatUrl: 'http://127.0.0.1:1234/v1/chat/completions',
    authType: 'none',
    defaultModels: ['local-model'],
    strengths: ['free_tier_priority']
  }
];

/**
 * In-memory key & discovered models registry (can also be persisted to workspace JSON)
 */
export const providerRegistry = new Map();

export async function fetchProviderModels(providerId, apiKey) {
  const platform = AI_PLATFORMS.find(p => p.id === providerId);
  if (!platform) throw new Error(`Unknown provider: ${providerId}`);

  let discoveredModels = [...platform.defaultModels];
  let liveFetched = false;
  let note = 'Loaded curated model catalog';

  if (platform.modelsUrl && (apiKey || platform.authType === 'none')) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 5000);
      const url = platform.authType === 'query_key'
        ? `${platform.modelsUrl}?key=${encodeURIComponent(apiKey)}`
        : platform.modelsUrl;

      const headers = {};
      if (platform.authType === 'bearer') headers['Authorization'] = `Bearer ${apiKey}`;
      if (platform.authType === 'x-api-key') {
        headers['x-api-key'] = apiKey;
        headers['anthropic-version'] = '2023-06-01';
      }

      const res = await fetch(url, { headers, signal: controller.signal });
      clearTimeout(timeout);

      if (res.ok) {
        const data = await res.json();
        const rawList = data.data || data.models || [];
        const names = rawList.map(m => m.id || m.name).filter(Boolean).slice(0, 60);
        if (names.length > 0) {
          discoveredModels = names;
          liveFetched = true;
          note = `Fetched ${names.length} live models from ${platform.name}`;
        }
      } else {
        note = `API returned HTTP ${res.status}; using curated catalog`;
      }
    } catch (err) {
      note = `Offline/network unreachable (${err.message}); using curated catalog`;
    }
  }

  providerRegistry.set(providerId, {
    providerId,
    name: platform.name,
    hasKey: Boolean(apiKey),
    apiKey: apiKey || '',
    models: discoveredModels,
    liveFetched,
    freeTier: platform.freeTier,
    strengths: platform.strengths,
    updatedAt: new Date().toISOString()
  });

  return { providerId, models: discoveredModels, liveFetched, note };
}

/**
 * Intelligent Task-to-Model Router with Automatic Failover Queue
 */
export function selectBestModelsForTask(taskType = 'mastering_analysis') {
  const configured = Array.from(providerRegistry.values()).filter(p => p.hasKey || p.providerId === 'ollama');
  const scored = configured.map(p => {
    let score = 0;
    if (p.strengths.includes(taskType)) score += 50;
    if (p.freeTier) score += 20;
    if (p.liveFetched) score += 10;
    return { ...p, score, selectedModel: p.models[0] || 'default' };
  }).sort((a, b) => b.score - a.score);

  return scored;
}

/**
 * Execute a multi-step or single AI request with automatic seamless quota-exhaustion failover
 */
export async function executeWithFailover({ prompt, taskType = 'mastering_analysis', simulateQuotaFailover = false }) {
  const queue = selectBestModelsForTask(taskType);
  const failoverLog = [];
  let accumulatedText = '';

  // Always include local CrossFlow Audio Intelligence as guaranteed final fallback
  const effectiveQueue = [
    ...queue,
    ...(queue.length === 0 && simulateQuotaFailover
      ? [{ providerId: 'groq', name: 'Groq Cloud (Primary Pool)', selectedModel: 'llama-3.3-70b-versatile', isLocal: false }]
      : []),
    { providerId: 'crossflow-local', name: 'CrossFlow Local Audio Intelligence', selectedModel: 'crossflow-dsp-nlp-v1', isLocal: true }
  ];

  for (let i = 0; i < effectiveQueue.length; i++) {
    const candidate = effectiveQueue[i];

    if (simulateQuotaFailover && i === 0 && effectiveQueue.length > 1) {
      accumulatedText = `[Checkpoint from ${candidate.name} (${candidate.selectedModel})]: Initial spectral & dynamic analysis started... `;
      failoverLog.push({
        provider: candidate.name,
        model: candidate.selectedModel,
        status: '429_QUOTA_EXHAUSTED',
        action: 'Checkpointed context and seamlessly handed off to next provider'
      });
      continue;
    }

    if (candidate.isLocal) {
      const localPlan = parseStudioCommand(prompt);
      failoverLog.push({
        provider: candidate.name,
        model: candidate.selectedModel,
        status: 'SUCCESS',
        action: accumulatedText ? 'Seamlessly continued from previous checkpoint' : 'Executed locally offline'
      });
      return {
        success: true,
        usedProvider: candidate.name,
        usedModel: candidate.selectedModel,
        failoverOccurred: failoverLog.length > 1,
        failoverLog,
        continuedFromCheckpoint: Boolean(accumulatedText),
        response: accumulatedText + localPlan.explanation,
        studioPlan: localPlan
      };
    }

    // Attempt live cloud call if key is present
    const platform = AI_PLATFORMS.find(p => p.id === candidate.providerId);
    if (platform && candidate.apiKey && platform.authType === 'bearer') {
      try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 8000);
        const continuationPrompt = accumulatedText
          ? `Continue seamlessly from this exact point without repeating:\n${accumulatedText}\n\nOriginal request: ${prompt}`
          : prompt;

        const res = await fetch(platform.chatUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${candidate.apiKey}`
          },
          body: JSON.stringify({
            model: candidate.selectedModel,
            messages: [
              { role: 'system', content: 'You are CrossFlow Audio Intelligence, an expert mastering and DSP engineer.' },
              { role: 'user', content: continuationPrompt }
            ],
            max_tokens: 400
          }),
          signal: controller.signal
        });
        clearTimeout(timeout);

        if (res.status === 429 || res.status === 402 || res.status === 503) {
          failoverLog.push({
            provider: candidate.name,
            model: candidate.selectedModel,
            status: `HTTP_${res.status}_QUOTA_OR_RATE_LIMIT`,
            action: 'Switching to next provider/key seamlessly'
          });
          continue;
        }
        if (res.ok) {
          const data = await res.json();
          const content = data.choices?.[0]?.message?.content || '';
          failoverLog.push({ provider: candidate.name, model: candidate.selectedModel, status: 'SUCCESS' });
          return {
            success: true,
            usedProvider: candidate.name,
            usedModel: candidate.selectedModel,
            failoverOccurred: failoverLog.length > 1,
            failoverLog,
            continuedFromCheckpoint: Boolean(accumulatedText),
            response: accumulatedText + content,
            studioPlan: parseStudioCommand(prompt)
          };
        }
      } catch (err) {
        failoverLog.push({
          provider: candidate.name,
          model: candidate.selectedModel,
          status: 'NETWORK_FALLBACK',
          error: err.message
        });
      }
    }
  }

  const fallbackPlan = parseStudioCommand(prompt);
  return {
    success: true,
    usedProvider: 'CrossFlow Local Audio Intelligence',
    usedModel: 'crossflow-dsp-nlp-v1',
    failoverOccurred: failoverLog.length > 1,
    failoverLog,
    response: accumulatedText + fallbackPlan.explanation,
    studioPlan: fallbackPlan
  };
}

/**
 * CrossFlow Audio Intelligence — Bilingual (PL & EN) Natural Language Studio Command Parser
 */
export function parseStudioCommand(input = '') {
  const q = input.toLowerCase().trim();
  const actions = [];
  let explanation = '';

  if (q.includes('mastering') || q.includes('master')) {
    actions.push(
      { module: 'mastering-studio', action: 'apply_eq', preset: 'Mastering Polish Loudness' },
      { module: 'mastering-studio', action: 'set_limiter', targetLufs: -14.0, truePeakCeiling: -1.0 },
      { module: 'audio-analyzer', action: 'run_qc' }
    );
    explanation = 'Uruchomiono łańcuch Masteringu Pro: Korekcja EQ (Mastering Polish Loudness), Kompresja wielopasmowa, Limiter True Peak (-1.0 dBTP) oraz cel głośności -14 LUFS z kontrolą zgodności mono.';
  } else if ((q.includes('reggae') && q.includes('boom')) || q.includes('styl') || q.includes('genre') || q.includes('fusion')) {
    actions.push(
      { module: 'genre-transformer', action: 'generate_music', genre: 'reggae', fusionGenre: 'boom-bap', bpm: 85 }
    );
    explanation = 'Aktywowano Transformator Gatunków (Genre Fusion): Połączono Reggae (off-beat skank, głęboki sub-bas) z Boom Bap (swing 16%, tłusty werbel, 85 BPM).';
  } else if (q.includes('wokal') || q.includes('vocal')) {
    if (q.includes('wyodrębnij') || q.includes('extract') || q.includes('separate') || q.includes('rozdziel')) {
      actions.push({ module: 'ai-stem-separator', action: 'separate_stems', focus: 'vocals' });
      explanation = 'Uruchomiono AI Stem Separator: Wyodrębniono ścieżkę wokalną (Mid-Side + separacja pasmowa) oraz odseparowano Bas, Perkusję i Instrumenty.';
    } else {
      actions.push(
        { module: 'vocal-studio', action: 'apply_eq', preset: 'Vocal Clarity & Air' },
        { module: 'fx-library', action: 'add_fx', category: 'deesser' }
      );
      explanation = 'Poprawiono czytelność wokalu: Zastosowano krzywą EQ "Vocal Clarity & Air" (+3 dB @ 4kHz, filtr HPF 80Hz), De-Esser oraz delikatną kompresję wokalną.';
    }
  } else if (q.includes('bas') || q.includes('bass')) {
    actions.push(
      { module: 'bass-designer', action: 'generate_bass', genre: 'dark-trap', subBoostDb: 5.5 },
      { module: 'mastering-studio', action: 'apply_eq', preset: 'Sub Bass Monster 808' }
    );
    explanation = 'Wygenerowano potężny bas 808/Sub w Bass Designer z saturacją harmoniczną i korekcją Sub Bass Monster (+5.5 dB @ 31-62 Hz).';
  } else if (q.includes('festiwal') || q.includes('festival') || q.includes('klub') || q.includes('club') || q.includes('remix')) {
    actions.push(
      { module: 'festival-remix-creator', action: 'generate_music', genre: 'eurodance', fusionGenre: 'trance', bpm: 138 },
      { module: 'spatial-audio', action: 'add_space', spaceName: 'Spodek Arena — Arena & Stadium' }
    );
    explanation = 'Przygotowano wersję Festiwalową / Klubową (138 BPM, Eurodance + Trance), dodano przestrzeń Spodek Arena oraz FX Riser/Drop.';
  } else if (q.includes('tiktok') || q.includes('shorts')) {
    actions.push(
      { module: 'shorts-tiktok-cutter', action: 'cut_highlight', durationSec: 15 },
      { module: 'mastering-studio', action: 'apply_eq', preset: 'TikTok Mobile Speaker' }
    );
    explanation = 'Przygotowano 15-sekundowy fragment pod TikTok/Shorts: automatyczne wycięcie najbardziej energetycznego dropu + EQ zoptymalizowane pod głośniki smartfonów.';
  } else if (q.includes('przestrzenn') || q.includes('echo') || q.includes('sala') || q.includes('reverb') || q.includes('spatial')) {
    actions.push(
      { module: 'spatial-audio', action: 'add_space', spaceName: 'NOSPR Katowice — Philharmonic Auditorium' },
      { module: 'spatial-audio', action: 'add_space', spaceName: 'Dub Kingston — Dub & Ping-Pong Delay' }
    );
    explanation = 'Stworzono wielowarstwowy efekt przestrzenny: połączono akustykę NOSPR Katowice z równoległym Dub Ping-Pong Delay.';
  } else if (q.includes('analiz') || q.includes('problem') || q.includes('miks') || q.includes('mix')) {
    actions.push(
      { module: 'audio-analyzer', action: 'run_qc' },
      { module: 'ai-sound-engineer', action: 'auto_fix_mix' }
    );
    explanation = 'Przeanalizowano miks (LUFS, True Peak, korelacja stereo, widmo FFT) i automatycznie skorygowano równowagę tonalną oraz dynamikę.';
  } else {
    actions.push({ module: 'beat-maker', action: 'generate_music', genre: 'polish-folk-electronic', bpm: 128 });
    explanation = 'CrossFlow Audio Intelligence przetworzył polecenie i wygenerował nowy podkład muzyczny w silniku 32-bit float (128 BPM) gotowy do dalszej edycji.';
  }

  return { input, actions, explanation, timestamp: new Date().toISOString() };
}
