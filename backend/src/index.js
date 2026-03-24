import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';
import fs from 'fs';
import morgan from 'morgan';
import { OpenAI } from 'openai';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const publicDirCandidates = [
  path.resolve(__dirname, '..', 'public'),
  path.resolve(__dirname, '..', '..', 'frontend', 'dist')
];
const publicDir = publicDirCandidates.find((dir) => fs.existsSync(path.join(dir, 'index.html')));

const app = express();
const port = Number(process.env.PORT || 8080);
const model = process.env.OPENAI_MODEL || 'gpt-4o-mini';
const corsOrigin = process.env.CORS_ORIGIN || '*';
const systemPrompt =
  process.env.SYSTEM_PROMPT ||
  'You write short, natural Chinese social comments based on the user topic. Return only the final comment.';

const openai = process.env.OPENAI_API_KEY
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;

app.use(
  cors({
    origin: corsOrigin === '*' ? true : corsOrigin.split(',').map((item) => item.trim())
  })
);
app.use(express.json({ limit: '1mb' }));
app.use(morgan('tiny'));

app.get('/healthz', (_req, res) => {
  res.json({
    ok: true,
    service: 'ai-hot-comments-backend',
    model,
    openaiConfigured: Boolean(openai)
  });
});

app.get('/api/meta', (_req, res) => {
  res.json({
    appName: 'AI Hot Comments',
    model,
    openaiConfigured: Boolean(openai)
  });
});

app.post('/api/generate-hot-comment', async (req, res) => {
  try {
    const prompt = String(req.body?.prompt || '').trim();
    const tone = String(req.body?.tone || 'sharp and natural').trim();
    const length = Math.max(10, Math.min(120, Number(req.body?.length || 40)));

    if (!prompt) {
      return res.status(400).json({ error: 'prompt is required' });
    }

    if (!openai) {
      return res.json({
        comment: `[local-mode] ${prompt.slice(0, 32)}${prompt.length > 32 ? '...' : ''} | ${tone} | ~${length} chars`
      });
    }

    const response = await openai.chat.completions.create({
      model,
      temperature: 0.7,
      max_tokens: 160,
      messages: [
        { role: 'system', content: systemPrompt },
        {
          role: 'user',
          content: [
            `Topic: ${prompt}`,
            `Tone: ${tone}`,
            `Target length: about ${length} Chinese characters`,
            'Write one comment only. No explanations.'
          ].join('\n')
        }
      ]
    });

    const comment = response.choices?.[0]?.message?.content?.trim();
    return res.json({ comment: comment || '' });
  } catch (error) {
    return res.status(500).json({
      error: 'generation_failed',
      detail: String(error?.message || error)
    });
  }
});

if (publicDir) {
  app.use(express.static(publicDir));
}

app.get('*', (_req, res) => {
  const indexFile = publicDir ? path.join(publicDir, 'index.html') : '';

  if (!indexFile || !fs.existsSync(indexFile)) {
    return res.status(200).send('Backend is running. Build the frontend or start Vite dev server at http://localhost:5173.');
  }

  return res.sendFile(indexFile);
});

app.listen(port, () => {
  console.log(`Backend listening on ${port}`);
});
