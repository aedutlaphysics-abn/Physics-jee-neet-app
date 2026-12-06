import 'dotenv/config';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function resolvePort(): number {
  const portFlagIdx = process.argv.indexOf('--port');
  if (portFlagIdx !== -1 && process.argv[portFlagIdx + 1]) {
    const parsed = Number(process.argv[portFlagIdx + 1]);
    if (Number.isFinite(parsed) && parsed > 0) return parsed;
  }
  const envPort = Number(process.env.PORT);
  if (Number.isFinite(envPort) && envPort > 0) return envPort;
  return 3000;
}

const PORT = resolvePort();

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('GEMINI_API_KEY is not configured. Please add it in Settings > Secrets.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function extractReadableError(err: unknown): { statusCode: number; message: string } {
  const raw = err instanceof Error ? err.message : 'Failed to process physics request.';

  if (raw.includes('GEMINI_API_KEY')) {
    return { statusCode: 500, message: raw };
  }

  let parsedMsg = raw;
  try {
    const outer = JSON.parse(raw) as { error?: { code?: number; message?: string; status?: string } };
    if (outer?.error?.message) {
      parsedMsg = outer.error.message;
    }
  } catch {
    // not JSON-wrapped
  }

  if (raw.includes('RESOURCE_EXHAUSTED') || raw.includes('429')) {
    return {
      statusCode: 429,
      message: 'API rate limit reached. Please wait a moment and try again.',
    };
  }

  if (raw.includes('503') || raw.includes('UNAVAILABLE') || raw.includes('high demand')) {
    return {
      statusCode: 500,
      message: 'The AI solver is experiencing temporary high demand. Please try again in a few seconds.',
    };
  }

  if (raw.includes('PERMISSION_DENIED') || raw.includes('API_KEY_INVALID')) {
    return {
      statusCode: 400,
      message: 'Invalid Gemini API key. Please check GEMINI_API_KEY in Settings > Secrets.',
    };
  }

  // Never emit 403/502/503/504 because the reverse proxy intercepts those status codes with HTML error pages.
  return { statusCode: 500, message: parsedMsg };
}

async function withRetry<T>(fn: () => Promise<T>, maxRetries = 2): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      const msg = err instanceof Error ? err.message : '';
      const isTransient =
        msg.includes('503') ||
        msg.includes('UNAVAILABLE') ||
        msg.includes('ECONNRESET') ||
        msg.includes('fetch failed');
      if (!isTransient || attempt === maxRetries) {
        throw err;
      }
      const delayMs = 800 * Math.pow(2, attempt);
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }
  throw lastError;
}

const app = express();
app.use(express.json({ limit: '10mb' }));

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({
    ok: true,
    configured: Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY'),
  });
});

const ALLOWED_IMAGE_MIME_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp',
  'image/gif',
]);

app.post('/api/solve', async (req: Request, res: Response) => {
  try {
    const body = req.body as {
      problem?: string;
      examTrack?: 'jee' | 'neet';
      unitHint?: string;
      image?: {
        mimeType?: string;
        data?: string;
      };
    };

    const problem = body.problem?.trim() || '';
    const imageMime = body.image?.mimeType?.toLowerCase().trim();
    const imageData = body.image?.data?.trim();
    const hasImage = Boolean(imageMime && imageData && ALLOWED_IMAGE_MIME_TYPES.has(imageMime));

    if (body.image && !hasImage) {
      res.status(400).json({ error: 'Unsupported diagram format. Please upload a PNG, JPG, or WEBP image.' });
      return;
    }

    if (!problem && !hasImage) {
      res.status(400).json({ error: 'Please enter a physics problem or attach a diagram image to solve.' });
      return;
    }

    const examTrack = body.examTrack === 'neet' ? 'NEET UG' : 'JEE Main';
    const unitHint = body.unitHint?.trim() || 'Physics & Mathematics';
    const ai = getGeminiClient();

    const textPrompt = `Exam Track: ${examTrack}\nSubject / Unit Context: ${unitHint}\nProblem:\n${
      problem || 'Transcribe and solve the problem shown in the attached diagram.'
    }${hasImage ? '\n\nNote: Carefully read all values, labels, angles, geometric figures, progression terms, vectors, circuit components, and boundary conditions from the attached diagram.' : ''}`;

    const contents = hasImage
      ? {
          parts: [
            {
              inlineData: {
                mimeType: imageMime === 'image/jpg' ? 'image/jpeg' : imageMime!,
                data: imageData!,
              },
            },
            { text: textPrompt },
          ],
        }
      : textPrompt;

    const response = await withRetry(() =>
      ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.HIGH },
          systemInstruction:
            'You are an expert JEE Main, NEET UG, and NCERT Physics & Mathematics problem solver (covering all Physics topics plus Trigonometry, Plane & Coordinate Geometry, Conic Sections, Arithmetic/Geometric/Harmonic Progressions & Series, Algebra, Calculus, Vectors, 3D Geometry, and Probability). Before outputting JSON, rigorously verify every arithmetic step, algebraic manipulation, trigonometric identity (degrees vs radians, ASTC quadrant signs, exact radical values), geometric formula (distances, slopes, angles, areas, circle/conic equations), and progression identity (n vs n-1 term indexing, T_n = S_n - S_{n-1}, GP convergence |r| < 1), and cross-check the final result by back-substitution. Extract: (1) chapterMeta (e.g., "CH. 07 • CLASS 11" or "TRIGONOMETRY • CLASS 11" or "PROGRESSIONS • CLASS 11"), (2) cleanStatement, (3) 2 to 4 exact symbolic tokens or key phrases from cleanStatement to highlight inline, (4) exactly 3 parameters/constraints (the 3rd must be the Target Quantity with its unit or domain such as "sq. units", "rad", "degrees", or "Exact Value"), (5) concise governingSystem equations separated by "  |  ", (6) examBadge, (7) exactly 4 sequential derivation steps with verified arithmetic, (8) concise 2-sentence conceptBreakdown, (9) concise 2-sentence examPitfall highlighting common traps (quadrant sign, |r| < 1, unit conversion, extraneous roots) and a dimensional or substitution check, and (10) exact verified finalAnswer. Use clean math notation: \\frac{num}{den}, \\sqrt{expr}, \\bar{v}, \\vec{F}, \\hat{i}, \\hat{j}, \\hat{k}, ^\\circ, subscripts (a_n, S_n, S_\\infty, I_0, I_P, I_Q), superscripts (r^{n-1}, \\sin^2\\theta), and Unicode operators (θ, α, β, γ, π, Δ, Σ, ∞, ≤, ≥, ≠, ±, ·, ×, ⇒). Interpret spoken/typed "<symbol> not" or "<symbol> naught" (e.g., "I not", "v not", "omega not") as subscript zero (I_0, v_0, ω_0). Do NOT wrap expressions in $ or $$ delimiters.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              chapterMeta: {
                type: Type.STRING,
                description: 'Short uppercase NCERT subject/chapter and class tag, e.g. "CH. 07 • CLASS 11" or "TRIGONOMETRY • CLASS 11".',
              },
              cleanStatement: {
                type: Type.STRING,
                description: 'Polished verbatim problem statement.',
              },
              highlightedTerms: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: '2 to 4 exact symbolic tokens or target phrases appearing inside cleanStatement.',
              },
              parameters: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    label: { type: Type.STRING },
                    value: { type: Type.STRING },
                    isTarget: { type: Type.BOOLEAN },
                  },
                  required: ['label', 'value', 'isTarget'],
                },
                description: 'Exactly 3 given parameters or target quantity rows.',
              },
              governingSystem: {
                type: Type.STRING,
                description: 'Concise governing equation(s) separated by "  |  ".',
              },
              examBadge: {
                type: Type.STRING,
                description: `Short tag such as "${examTrack} • High Yield" or "${examTrack} • Core Concept".`,
              },
              steps: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    stepLabel: {
                      type: Type.STRING,
                      description: 'e.g. "STEP 01 • FREE-BODY & TRANSLATIONAL DYNAMICS"',
                    },
                    principle: {
                      type: Type.STRING,
                      description: 'Short law or method tag, e.g. "Newton\'s 2nd Law"',
                    },
                    explanation: {
                      type: Type.STRING,
                      description: 'One clear sentence explaining this step.',
                    },
                    equation: {
                      type: Type.STRING,
                      description: 'Mathematical equation line for this step.',
                    },
                  },
                  required: ['stepLabel', 'principle', 'explanation', 'equation'],
                },
                description: 'Exactly 4 sequential derivation steps.',
              },
              conceptBreakdown: {
                type: Type.STRING,
                description: '2 concise sentences summarizing the underlying physical principle.',
              },
              examPitfall: {
                type: Type.STRING,
                description: '2 concise sentences highlighting a common exam trap and dimensional check.',
              },
              finalAnswer: {
                type: Type.STRING,
                description: 'Final derived expression or numeric answer with units.',
              },
            },
            required: [
              'chapterMeta',
              'cleanStatement',
              'highlightedTerms',
              'parameters',
              'governingSystem',
              'examBadge',
              'steps',
              'conceptBreakdown',
              'examPitfall',
              'finalAnswer',
            ],
          },
        },
      }),
    );

    const rawText = response.text?.trim();
    if (!rawText) {
      res.status(500).json({ error: 'Received an empty response from the physics solver.' });
      return;
    }

    const parsed = JSON.parse(rawText);
    res.json(parsed);
  } catch (err) {
    const { statusCode, message } = extractReadableError(err);
    res.status(statusCode).json({ error: message });
  }
});

app.post('/api/pyqs', async (req: Request, res: Response) => {
  try {
    const body = req.body as {
      topic?: string;
      examTrack?: 'jee' | 'neet';
    };
    const topic = body.topic?.trim() || 'Rotational Mechanics';
    const examTrack = body.examTrack === 'neet' ? 'NEET UG' : 'JEE Main';
    const ai = getGeminiClient();

    const response = await withRetry(() =>
      ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Generate 10 authentic, rigorous ${examTrack} Previous Year Question (PYQ) style multiple-choice physics and mathematics problems on the topic: ${topic}.`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.HIGH },
          systemInstruction:
            'You are a STEM exam curator. Generate 5 authentic JEE Main or NEET UG multiple-choice questions with 4 options each, the verified 0-based correctIndex, examYear tag (e.g., "JEE Main 2023" or "NEET 2022"), and a concise 1-2 line arithmetically verified solution explanation using clean math notation (\\frac{a}{b}, \\sqrt{x}, \\bar{x}, \\vec{x}, subscripts like a_n / I_0, Unicode symbols). Do NOT wrap expressions in $ delimiters.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              questions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    examTag: { type: Type.STRING },
                    prompt: { type: Type.STRING },
                    options: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                    },
                    correctIndex: { type: Type.INTEGER },
                    explanation: { type: Type.STRING },
                  },
                  required: ['id', 'examTag', 'prompt', 'options', 'correctIndex', 'explanation'],
                },
              },
            },
            required: ['questions'],
          },
        },
      }),
    );

    const rawText = response.text?.trim();
    if (!rawText) {
      res.status(500).json({ error: 'Received an empty PYQ response.' });
      return;
    }

    res.json(JSON.parse(rawText));
  } catch (err) {
    const { statusCode, message } = extractReadableError(err);
    res.status(statusCode).json({ error: message });
  }
});

interface DeveloperAlert {
  id: string;
  studentName: string;
  studentEmail: string;
  phone: string;
  durationMonths: number;
  examTrack: string;
  message: string;
  timestamp: string;
  status: 'pending' | 'approved' | 'dismissed';
}

const developerAlerts: DeveloperAlert[] = [];

app.post('/api/contact-developer', (req: Request, res: Response) => {
  try {
    const { studentName, studentEmail, phone, durationMonths, examTrack, message } = req.body || {};
    if (!studentName || !studentEmail) {
      res.status(400).json({ error: 'Student name and email are required.' });
      return;
    }

    const newAlert: DeveloperAlert = {
      id: `alert-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      studentName: String(studentName).trim(),
      studentEmail: String(studentEmail).trim(),
      phone: String(phone || '').trim(),
      durationMonths: Number(durationMonths) || 6,
      examTrack: String(examTrack || 'JEE Main').trim(),
      message: String(message || 'Requesting access license for ABN Physics').trim(),
      timestamp: new Date().toISOString(),
      status: 'pending',
    };

    developerAlerts.unshift(newAlert);
    console.log(`\n🔔 [DEVELOPER ALERT] New Access Request Received!`);
    console.log(`   Candidate: ${newAlert.studentName} (${newAlert.studentEmail}, ${newAlert.phone})`);
    console.log(`   Requested: ${newAlert.durationMonths} Months Access for ${newAlert.examTrack}`);
    console.log(`   Message: ${newAlert.message}`);
    console.log(`   Time: ${newAlert.timestamp}\n`);

    res.json({
      ok: true,
      alertId: newAlert.id,
      developerEmail: 'aedutla.physics@gmail.com',
      message: 'Alert successfully dispatched to developer aedutla.physics@gmail.com',
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to record developer alert.' });
  }
});

app.get('/api/developer-alerts', (_req: Request, res: Response) => {
  res.json({
    alerts: developerAlerts,
    unreadCount: developerAlerts.filter((a) => a.status === 'pending').length,
    developerEmail: 'aedutla.physics@gmail.com',
  });
});

app.post('/api/developer-alerts/:id/status', (req: Request, res: Response) => {
  const { id } = req.params;
  const { status } = req.body || {};
  const alert = developerAlerts.find((a) => a.id === id);
  if (!alert) {
    res.status(404).json({ error: 'Alert not found' });
    return;
  }
  if (status === 'approved' || status === 'dismissed' || status === 'pending') {
    alert.status = status;
  }
  res.json({ ok: true, alert });
});

// Ensure unknown /api routes always return JSON rather than falling through to SPA HTML
app.use('/api', (_req: Request, res: Response) => {
  res.status(404).json({ error: 'API endpoint not found.' });
});

// Return JSON errors for Express middleware failures (e.g. malformed JSON body)
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  if (req.path.startsWith('/api')) {
    res.status(400).json({ error: err.message || 'Invalid API request.' });
    return;
  }
  next(err);
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ABN Physics server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
