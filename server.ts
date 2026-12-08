import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

// Shared server-side Gemini clients (free-tier models only; never exposes key to browser)
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

// Dedicated v1beta client for Gemini 3.8 Flash Lite TTS (free-tier speech synthesis)
const ttsAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const SRD_BASE = 'https://www.dnd5eapi.co/api/2014';
const ALLOWED_SRD_CATEGORIES = new Set(['spells', 'monsters', 'conditions', 'equipment']);
const SAFE_SLUG = /^[a-z0-9-]+$/;

// Lightweight in-memory TTL cache for public SRD responses
const srdCache = new Map<string, { expiresAt: number; data: unknown }>();
const SRD_CACHE_TTL_MS = 1000 * 60 * 15;

async function fetchSrdJson(apiPath: string): Promise<unknown> {
  const now = Date.now();
  const cached = srdCache.get(apiPath);
  if (cached && cached.expiresAt > now) {
    return cached.data;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 9000);
  try {
    const res = await fetch(`${SRD_BASE}${apiPath}`, {
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
    if (!res.ok) {
      throw new Error(`SRD upstream returned HTTP ${res.status}`);
    }
    const data: unknown = await res.json();
    srdCache.set(apiPath, { expiresAt: now + SRD_CACHE_TTL_MS, data });
    return data;
  } finally {
    clearTimeout(timeout);
  }
}

function getUpstreamErrorStatus(err: unknown): { status: number; message: string } {
  const msg = err instanceof Error ? err.message : String(err);
  if (/API_KEY|PERMISSION_DENIED|401|403/i.test(msg)) {
    return {
      status: 403,
      message:
        'Gemini API key error. Please verify your API key in Settings > Secrets.',
    };
  }
  if (/RESOURCE_EXHAUSTED|429/i.test(msg)) {
    return {
      status: 429,
      message: 'Rate limit reached on the free Gemini tier. Please retry in a moment.',
    };
  }
  return { status: 500, message: msg || 'Upstream service request failed.' };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  // 1. Live Grounded Vistani Lore Research (gemini-4-hydrogen + Google Search grounding — free tier)
  app.post('/api/research/query', async (req, res) => {
    try {
      const rawQuery = typeof req.body?.query === 'string' ? req.body.query.trim() : '';
      const focusArea = typeof req.body?.focusArea === 'string' ? req.body.focusArea.trim() : '';

      if (!rawQuery || rawQuery.length > 600) {
        return res.status(400).json({ error: 'Please provide a research question (1–600 characters).' });
      }
      if (!process.env.GEMINI_API_KEY) {
        return res.status(503).json({
          error: 'GEMINI_API_KEY is not configured in the server environment.',
        });
      }

      const systemInstruction = [
        'You are a Ravenloft scholar compiling entries strictly grounded in classic AD&D 2nd Edition lore, especially "Van Richten\'s Guide to the Vistani" (TSR #9496, 1995, David Wise).',
        'Distinguish clearly between the three Tasques (Kaldresh: Kamii, Equaar, Vatraska; Boem: Naiat, Corvara; Manusa: Canjar, Zarovan) as well as Mortu exiles and Giomorgo half-Vistani.',
        'Include authentic Patterna terminology (doroq, raunie, captain, paatern, prastona, giorgio, vardo, Static Burn, Lunacy, Evil Eye, Prescient Sight, Dukkar) and cite specific chapter references from Van Richten\'s Guide to the Vistani whenever relevant.',
        'Format cleanly with concise Markdown headings and bullet points suitable for a Dungeon Master preparing a Barovia session (300–550 words).',
      ].join(' ');

      const prompt = focusArea
        ? `Research Focus: ${focusArea}\n\nQuestion: ${rawQuery}\n\nReference Van Richten's Guide to the Vistani thoroughly and include practical DM table applications.`
        : `Question: ${rawQuery}\n\nReference Van Richten's Guide to the Vistani thoroughly and include practical DM table applications.`;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction,
          tools: [{ googleSearch: {} }],
        },
      });

      const answer = response.text?.trim() || '';
      const rawChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks ?? [];
      const seenUris = new Set<string>();
      const sources: { title: string; uri: string }[] = [];

      for (const chunk of rawChunks) {
        const uri = chunk.web?.uri;
        const title = chunk.web?.title;
        if (uri && !seenUris.has(uri)) {
          seenUris.add(uri);
          sources.push({ title: title || uri, uri });
        }
      }

      return res.json({ answer, sources });
    } catch (err) {
      const { status, message } = getUpstreamErrorStatus(err);
      return res.status(status).json({ error: message });
    }
  });

  // 2. Live Interactive Vistani Camp Scene Weaver (gemini-4-hydrogen structured JSON — free tier)
  app.post('/api/narrator/scene', async (req, res) => {
    try {
      const tribeName = typeof req.body?.tribeName === 'string' ? req.body.tribeName.slice(0, 80) : 'Naiat';
      const tasque = typeof req.body?.tasque === 'string' ? req.body.tasque.slice(0, 40) : 'Boem';
      const timeOfDay = typeof req.body?.timeOfDay === 'string' ? req.body.timeOfDay.slice(0, 40) : 'Twilight';
      const landmark = typeof req.body?.landmark === 'string' ? req.body.landmark.slice(0, 80) : 'Central Doroq Hearth';
      const standingSignal = typeof req.body?.standingSignal === 'string' ? req.body.standingSignal.slice(0, 20) : 'yellow';
      const partyAction = typeof req.body?.partyAction === 'string' ? req.body.partyAction.trim().slice(0, 400) : '';
      const previousSummary = typeof req.body?.previousSummary === 'string' ? req.body.previousSummary.slice(0, 500) : '';

      if (!process.env.GEMINI_API_KEY) {
        return res.status(503).json({
          error: 'GEMINI_API_KEY is not configured in the server environment.',
        });
      }

      const prompt = [
        `Active Vistani Camp: ${tribeName} (${tasque} Tasque)`,
        `Time of Day: ${timeOfDay}`,
        `Camp Focal Landmark: ${landmark}`,
        `Current Standing Signal: ${standingSignal.toUpperCase()}`,
        previousSummary ? `Previous Beat: ${previousSummary}` : '',
        partyAction
          ? `Party Action: ${partyAction}`
          : 'Generate an atmospheric opening arrival beat for the party approaching this camp landmark.',
      ]
        .filter(Boolean)
        .join('\n');

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction:
            'You are a classic Ravenloft Dungeon Master narrating an interactive Vistani encampment strictly faithful to Van Richten\'s Guide to the Vistani. Never break character; keep read-aloud vivid, grounded in sensory detail (woodsmoke, painted vardos, kettle stew, fiddles, horseflesh, Mist), and offer meaningful branching choices.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              sceneTitle: { type: Type.STRING, description: 'Evocative 3-7 word scene title.' },
              readAloud: {
                type: Type.STRING,
                description: '2-3 atmospheric sentences of DM boxed text to read aloud to players.',
              },
              patternaLine: {
                type: Type.STRING,
                description: 'A short spoken Vistani line incorporating an authentic Patterna term with brief translation.',
              },
              dmReality: {
                type: Type.STRING,
                description: 'Concise behind-the-screen truth (decoy leader tell, hidden motive, or camp law risk).',
              },
              choices: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'Exactly 3 distinct, actionable player choices to continue the camp scene.',
              },
            },
            required: ['sceneTitle', 'readAloud', 'patternaLine', 'dmReality', 'choices'],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      return res.json(parsed);
    } catch (err) {
      const { status, message } = getUpstreamErrorStatus(err);
      return res.status(status).json({ error: message });
    }
  });

  // 3. Live Voice Read-Aloud TTS (gemini-3.8-flash-lite-tts on v1beta — free tier, returns audio/wav)
  app.post('/api/narrator/speak', async (req, res) => {
    try {
      const text = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
      const persona = req.body?.persona === 'van-richten' ? 'van-richten' : 'raunie';

      if (!text || text.length > 1400) {
        return res.status(400).json({ error: 'Provide between 1 and 1400 characters to read aloud.' });
      }
      if (!process.env.GEMINI_API_KEY) {
        return res.status(503).json({
          error: 'GEMINI_API_KEY is not configured in the server environment.',
        });
      }

      const voiceName = persona === 'van-richten' ? 'Charon' : 'Kore';
      const style =
        persona === 'van-richten'
          ? 'Measured, scholarly 19th-century gothic monster hunter recording archival notes by candlelight'
          : 'Warm, resonant, enigmatic Ravenloft fortune-teller speaking beside a crackling campfire';

      const response = await ttsAi.models.generateContent({
        model: 'gemini-3.8-flash-lite-tts',
        contents: [
          {
            role: 'user',
            parts: [
              {
                text,
                speechMetadata: { style },
              } as Record<string, unknown>,
            ],
          },
        ],
        config: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName },
            },
          },
        },
      });

      const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (!base64Audio) {
        return res.status(502).json({ error: 'Voice synthesis returned no audio payload.' });
      }

      return res.json({ mimeType: 'audio/wav', audioBase64: base64Audio });
    } catch (err) {
      const { status, message } = getUpstreamErrorStatus(err);
      return res.status(status).json({ error: message });
    }
  });

  // 4. Open D&D 5e SRD Live Reference Proxy (dnd5eapi.co — requires ZERO API key!)
  app.get('/api/srd/:category', async (req, res) => {
    const { category } = req.params;
    if (!ALLOWED_SRD_CATEGORIES.has(category)) {
      return res.status(400).json({ error: 'Unsupported SRD category.' });
    }
    const q = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';
    try {
      const payload = (await fetchSrdJson(`/${category}`)) as {
        results?: { index: string; name: string; url: string }[];
      };
      const items = Array.isArray(payload.results) ? payload.results : [];
      const filtered = q
        ? items.filter((item) => item.name.toLowerCase().includes(q)).slice(0, 24)
        : items.slice(0, 24);
      return res.json({ category, results: filtered });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to reach public D&D 5e SRD API.';
      return res.status(502).json({ error: message });
    }
  });

  app.get('/api/srd/:category/:slug', async (req, res) => {
    const { category, slug } = req.params;
    if (!ALLOWED_SRD_CATEGORIES.has(category) || !SAFE_SLUG.test(slug)) {
      return res.status(400).json({ error: 'Invalid SRD resource identifier.' });
    }
    try {
      const payload = await fetchSrdJson(`/${category}/${slug}`);
      return res.json(payload);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to load SRD entry.';
      return res.status(502).json({ error: message });
    }
  });

  // Mount Vite dev middleware in development or serve built dist/ in production
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Vistani Camp Compendium server running on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
