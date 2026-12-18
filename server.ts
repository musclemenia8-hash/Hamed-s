import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import zlib from 'zlib';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const ALLOWED_IMAGE_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || '',
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

async function createApp() {
  const app = express();
  app.use(express.json({ limit: '12mb' }));

  app.use('/assets/opt', (req, res, next) => {
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    next();
  });

  app.use('/assets/aistudio', (req, res, next) => {
    res.setHeader('Cache-Control', 'public, max-age=604800, stale-while-revalidate=86400');
    next();
  });

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  app.post('/api/analyze-product', async (req, res) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        return res.status(503).json({
          error: 'AI analysis requires GEMINI_API_KEY configured in server secrets.',
        });
      }

      const { imageBase64, mimeType, fileName } = req.body ?? {};
      if (
        typeof imageBase64 !== 'string' ||
        imageBase64.length === 0 ||
        imageBase64.length > 10_000_000 ||
        typeof mimeType !== 'string' ||
        !ALLOWED_IMAGE_MIME_TYPES.has(mimeType)
      ) {
        return res.status(400).json({
          error: 'Please provide a valid JPEG, PNG, or WebP perfume photograph under 7 MB.',
        });
      }

      const safeFileHint = typeof fileName === 'string' ? fileName.slice(0, 120) : '';

      const interaction = await ai.interactions.create({
        model: 'gemini-4-hydrogen',
        store: false,
        system_instruction:
          "You are a luxury fragrance catalog archivist for HAMED'S ROYAL (correct spelling: HAMED'S, never HAMID'S). " +
          'Analyze the uploaded perfume product photograph carefully. ' +
          'Rules: ' +
          '1. If a product name is visible on the bottle or box (such as AZLAN, ZAYN, RAZEN, ZAHRA, or another visible label), extract it accurately in uppercase. If no name is visible, suggest a refined single-word luxury title. ' +
          '2. Identify the bottle/packaging presentation and dominant color. ' +
          "3. Classify target genderCollection as \"Men's\", \"Women's\", or \"Unisex\" based on visible labeling or bottle aesthetic. " +
          "4. Assign collectionCategory from: \"Men's Fragrances\", \"Women's Fragrances\", \"Unisex Fragrances\", \"Signature Collection\", \"Arabian Fragrances\". " +
          '5. Write a polished, evocative 2-3 sentence luxury product description focusing on visual presence, character, and wearing occasion. ' +
          '6. CRITICAL: NEVER invent fragrance notes, ingredients, oil concentrations, certifications, longevity claims, or manufacturing details not visibly printed on the bottle.',
        input: [
          {
            type: 'image',
            mime_type: mimeType,
            data: imageBase64,
          },
          {
            type: 'text',
            text: `Analyze this HAMED'S ROYAL fragrance photograph${safeFileHint ? ` (filename hint: ${safeFileHint})` : ''} and return structured catalog metadata.`,
          },
        ],
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              detectedName: {
                type: 'string',
                description: 'Product name visible on the bottle/packaging, or a refined luxury title.',
              },
              subtitle: {
                type: 'string',
                description: 'Short luxury subtitle (max 8 words).',
              },
              genderCategory: {
                type: 'string',
                enum: ["Men's", "Women's", 'Unisex'],
              },
              collectionCategory: {
                type: 'string',
                enum: [
                  "Men's Fragrances",
                  "Women's Fragrances",
                  "Unisex Fragrances",
                  'Signature Collection',
                  'Arabian Fragrances',
                ],
              },
              dominantColor: {
                type: 'string',
                description: 'Dominant bottle/packaging color.',
              },
              packagingStyle: {
                type: 'string',
                description: 'Concise description of bottle silhouette, glass finish, and cap.',
              },
              description: {
                type: 'string',
                description: 'Luxury 2-3 sentence editorial product description without fabricated notes or claims.',
              },
              volumeDetected: {
                type: 'string',
                description: 'Volume if visible on bottle (default 50 ML).',
              },
            },
            required: [
              'detectedName',
              'subtitle',
              'genderCategory',
              'collectionCategory',
              'dominantColor',
              'packagingStyle',
              'description',
              'volumeDetected',
            ],
          },
        },
      });

      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        return res.status(502).json({ error: 'No analysis returned from AI model.' });
      }

      const parsed = JSON.parse(rawText);
      return res.json({ analysis: parsed });
    } catch (error) {
      console.error('Product analysis error:', error);
      return res.status(500).json({
        error: 'Unable to analyze the perfume photograph right now. Please try again.',
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use((req, res, next) => {
      const acceptEnc = String(req.headers['accept-encoding'] || '');
      const isCompressible = /\.(js|css|html|json|svg|txt)$/i.test(req.path) || req.path === '/';
      if (!isCompressible || !acceptEnc.includes('gzip')) {
        return next();
      }
      const origSend = res.send.bind(res);
      res.send = ((body: unknown) => {
        if (typeof body === 'string' || Buffer.isBuffer(body)) {
          const buf = Buffer.isBuffer(body) ? body : Buffer.from(body);
          if (buf.length > 1024) {
            res.setHeader('Content-Encoding', 'gzip');
            res.setHeader('Vary', 'Accept-Encoding');
            return res.end(zlib.gzipSync(buf, { level: 6 }));
          }
        }
        return origSend(body);
      }) as typeof res.send;
      next();
    });

    app.use(
      express.static(distPath, {
        maxAge: '1y',
        immutable: true,
        setHeaders: (res, filePath) => {
          if (filePath.endsWith('index.html')) {
            res.setHeader('Cache-Control', 'no-cache, must-revalidate');
          }
        },
      })
    );
    app.get('*', (_req, res) => {
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.setHeader('Cache-Control', 'no-cache, must-revalidate');
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Application build not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`HAMED'S ROYAL server running on port ${PORT}`);
  });
}

createApp();
