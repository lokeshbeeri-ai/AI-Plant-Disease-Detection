import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import JSZip from 'jszip';
import { GoogleGenAI, Type } from '@google/genai';
import {
  clearPredictions,
  deletePrediction,
  getDb,
  getPredictionStats,
  insertPrediction,
  listPredictions,
} from './server/db.ts';
import { DISEASE_BY_CLASS_ID, SUPPORTED_DISEASES } from './src/data/diseaseInfo.ts';

const PORT = Number(process.env.PORT || 3000);
const ROOT_DIR = process.cwd();
const PYTHON_PROJECT_DIR = path.join(ROOT_DIR, 'Plant_Disease_Detection');
const MODELS_DIR = path.join(PYTHON_PROJECT_DIR, 'models');

function createAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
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

function collectProjectFiles(dirPath: string, baseDir: string): Array<{ path: string; size: number; isBinary: boolean }> {
  if (!fs.existsSync(dirPath)) {
    return [];
  }
  const results: Array<{ path: string; size: number; isBinary: boolean }> = [];
  const entries = fs.readdirSync(dirPath, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.name === '__pycache__' || entry.name === '.venv' || entry.name === 'plant_disease.db') {
      continue;
    }
    const fullPath = path.join(dirPath, entry.name);
    const relPath = path.relative(baseDir, fullPath).replace(/\\/g, '/');
    if (entry.isDirectory()) {
      results.push(...collectProjectFiles(fullPath, baseDir));
    } else {
      const stat = fs.statSync(fullPath);
      const ext = path.extname(entry.name).toLowerCase();
      const isBinary = ['.png', '.jpg', '.jpeg', '.keras', '.h5', '.db', '.ico'].includes(ext);
      results.push({ path: relPath, size: stat.size, isBinary });
    }
  }
  return results.sort((a, b) => a.path.localeCompare(b.path));
}

async function startServer() {
  // Initialize SQLite database at startup
  getDb();

  const app = express();
  app.use(express.json({ limit: '15mb' }));

  // Health check
  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok', database: 'sqlite', supportedClasses: SUPPORTED_DISEASES.length });
  });

  // Get prediction history & stats
  app.get('/api/predictions', (req: Request, res: Response) => {
    try {
      const search = typeof req.query.search === 'string' ? req.query.search : undefined;
      const plant = typeof req.query.plant === 'string' ? req.query.plant : undefined;
      const disease = typeof req.query.disease === 'string' ? req.query.disease : undefined;
      const items = listPredictions({ search, plant, disease });
      const stats = getPredictionStats(SUPPORTED_DISEASES.length);
      res.json({ items, stats });
    } catch (error) {
      res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to read prediction history.' });
    }
  });

  // Delete single prediction
  app.delete('/api/predictions/:id', (req: Request, res: Response) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid prediction ID.' });
      return;
    }
    try {
      const deleted = deletePrediction(id);
      if (!deleted) {
        res.status(404).json({ error: 'Prediction record not found.' });
        return;
      }
      res.json({ deleted: true });
    } catch (error) {
      res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to delete record.' });
    }
  });

  // Clear all predictions
  app.delete('/api/predictions', (_req: Request, res: Response) => {
    try {
      const count = clearPredictions();
      res.json({ cleared: count });
    } catch (error) {
      res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to clear history.' });
    }
  });

  // Analyze uploaded leaf image
  app.post('/api/predict', async (req: Request, res: Response) => {
    const { imageBase64, mimeType, imageName } = req.body as {
      imageBase64?: string;
      mimeType?: string;
      imageName?: string;
    };

    if (!imageBase64 || !mimeType || !imageName) {
      res.status(400).json({ error: 'Missing required image payload (imageBase64, mimeType, imageName).' });
      return;
    }

    const allowedMime = ['image/jpeg', 'image/jpg', 'image/png'];
    if (!allowedMime.includes(mimeType.toLowerCase())) {
      res.status(400).json({ error: 'Unsupported file format. Please upload a JPG, JPEG, or PNG leaf image.' });
      return;
    }

    const ai = createAiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Gemini API key is not configured on the server. Add GEMINI_API_KEY in Settings > Secrets or run the local TensorFlow model via Streamlit.',
      });
      return;
    }

    const validClassIds = SUPPORTED_DISEASES.map((d) => d.classId);

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: {
          parts: [
            {
              inlineData: {
                mimeType: mimeType === 'image/jpg' ? 'image/jpeg' : mimeType,
                data: imageBase64,
              },
            },
            {
              text:
                'Analyze this image for the PlantVillage Plant Disease Detection System. ' +
                'First verify if the image clearly shows a plant leaf. ' +
                'Second verify if the leaf belongs to one of the 3 supported crop species: Tomato, Potato, or Pepper Bell. ' +
                'If it is not a plant leaf or not one of these 3 crops, set isPlantLeaf or isSupportedSpecies to false and classId to "UNSUPPORTED". ' +
                `Otherwise classify it strictly into one of these 11 PlantVillage classes: ${validClassIds.join(', ')}. ` +
                'Provide a realistic visual confidence percentage (0 to 100) and 2 to 3 concise visual observations directly grounded in the leaf symptoms visible in the photo.',
            },
          ],
        },
        config: {
          systemInstruction:
            'You are a careful agricultural plant pathology vision classifier calibrated to the PlantVillage dataset (Tomato, Potato, and Pepper Bell classes only). Never fabricate certainty or accept non-leaf / out-of-scope plant species.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              isPlantLeaf: {
                type: Type.BOOLEAN,
                description: 'True only if the image actually shows a plant leaf.',
              },
              isSupportedSpecies: {
                type: Type.BOOLEAN,
                description: 'True only if the leaf belongs to Tomato, Potato, or Pepper Bell.',
              },
              detectedSubject: {
                type: Type.STRING,
                description: 'Short plain description of what appears in the uploaded image.',
              },
              classId: {
                type: Type.STRING,
                description: `One of: ${validClassIds.join(', ')}, or UNSUPPORTED.`,
              },
              confidence: {
                type: Type.NUMBER,
                description: 'Visual classification confidence percentage from 0 to 100.',
              },
              visualObservations: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'Specific visible leaf cues observed in the uploaded image.',
              },
            },
            required: [
              'isPlantLeaf',
              'isSupportedSpecies',
              'detectedSubject',
              'classId',
              'confidence',
              'visualObservations',
            ],
          },
        },
      });

      const rawText = (response.text ?? '').trim();
      const parsed = JSON.parse(rawText) as {
        isPlantLeaf: boolean;
        isSupportedSpecies: boolean;
        detectedSubject: string;
        classId: string;
        confidence: number;
        visualObservations: string[];
      };

      if (!parsed.isPlantLeaf) {
        res.status(422).json({
          code: 'NOT_A_LEAF',
          error: `Unsupported image content: "${parsed.detectedSubject}". Please upload a clear photograph of a Tomato, Potato, or Pepper Bell leaf.`,
        });
        return;
      }

      if (!parsed.isSupportedSpecies || parsed.classId === 'UNSUPPORTED' || !DISEASE_BY_CLASS_ID[parsed.classId]) {
        res.status(422).json({
          code: 'UNSUPPORTED_SPECIES',
          error: `Outside trained PlantVillage scope: "${parsed.detectedSubject}". This system only classifies Tomato, Potato, and Pepper Bell leaves.`,
        });
        return;
      }

      const profile = DISEASE_BY_CLASS_ID[parsed.classId];
      const clampedConfidence = Math.max(1, Math.min(99.9, Number(parsed.confidence.toFixed(2))));
      const predictionStatus = profile.isHealthy ? 'Healthy' : 'Possible Disease Detected';
      const nowIso = new Date().toISOString().replace('T', ' ').slice(0, 19);

      const savedRecord = insertPrediction({
        image_name: imageName.slice(0, 160),
        plant_name: profile.plantName,
        disease_name: profile.displayName,
        confidence: clampedConfidence,
        prediction_status: predictionStatus,
        prediction_date: nowIso,
      });

      res.json({
        record: savedRecord,
        profile,
        visualObservations: parsed.visualObservations ?? [],
        detectedSubject: parsed.detectedSubject,
      });
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Vision classification failed.';
      res.status(500).json({ error: msg });
    }
  });

  // Read genuine trained model artifacts from Plant_Disease_Detection/models/ if they exist
  app.get('/api/model-status', (_req: Request, res: Response) => {
    const modelPath = path.join(MODELS_DIR, 'plant_disease_model.keras');
    const classesPath = path.join(MODELS_DIR, 'class_names.txt');
    const historyPath = path.join(MODELS_DIR, 'training_history.json');
    const evalPath = path.join(MODELS_DIR, 'evaluation_metrics.json');

    const hasKerasModel = fs.existsSync(modelPath);
    const classNames = fs.existsSync(classesPath)
      ? fs
          .readFileSync(classesPath, 'utf-8')
          .split(/\r?\n/)
          .map((s) => s.trim())
          .filter(Boolean)
      : [];

    let trainingHistory: Record<string, number[]> | null = null;
    if (fs.existsSync(historyPath)) {
      try {
        trainingHistory = JSON.parse(fs.readFileSync(historyPath, 'utf-8')) as Record<string, number[]>;
      } catch {
        trainingHistory = null;
      }
    }

    let evaluationMetrics: Record<string, unknown> | null = null;
    if (fs.existsSync(evalPath)) {
      try {
        evaluationMetrics = JSON.parse(fs.readFileSync(evalPath, 'utf-8')) as Record<string, unknown>;
      } catch {
        evaluationMetrics = null;
      }
    }

    res.json({
      hasKerasModel,
      classNames,
      trainingHistory,
      evaluationMetrics,
    });
  });

  // List Python project files and read individual file content
  app.get('/api/project-files', (req: Request, res: Response) => {
    const fileParam = typeof req.query.file === 'string' ? req.query.file : null;
    const files = collectProjectFiles(PYTHON_PROJECT_DIR, PYTHON_PROJECT_DIR);

    if (fileParam) {
      const resolved = path.resolve(PYTHON_PROJECT_DIR, fileParam);
      if (!resolved.startsWith(PYTHON_PROJECT_DIR) || !fs.existsSync(resolved)) {
        res.status(404).json({ error: 'File not found in Plant_Disease_Detection.' });
        return;
      }
      const ext = path.extname(resolved).toLowerCase();
      if (['.png', '.jpg', '.jpeg', '.keras', '.db'].includes(ext)) {
        res.json({ path: fileParam, isBinary: true, content: null });
        return;
      }
      const content = fs.readFileSync(resolved, 'utf-8');
      res.json({ path: fileParam, isBinary: false, content });
      return;
    }

    res.json({ rootName: 'Plant_Disease_Detection', files });
  });

  // Download complete Plant_Disease_Detection folder as ZIP
  app.get('/api/project-download', async (_req: Request, res: Response) => {
    try {
      const files = collectProjectFiles(PYTHON_PROJECT_DIR, PYTHON_PROJECT_DIR);
      const zip = new JSZip();
      const folder = zip.folder('Plant_Disease_Detection');
      if (!folder) {
        res.status(500).json({ error: 'Unable to initialize archive.' });
        return;
      }

      for (const file of files) {
        const fullPath = path.join(PYTHON_PROJECT_DIR, file.path);
        const buffer = fs.readFileSync(fullPath);
        folder.file(file.path, buffer);
      }

      const zipBuffer = await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' });
      res.setHeader('Content-Type', 'application/zip');
      res.setHeader('Content-Disposition', 'attachment; filename="Plant_Disease_Detection.zip"');
      res.send(zipBuffer);
    } catch (error) {
      res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to build zip archive.' });
    }
  });

  // Vite dev middleware or production static build
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.join(ROOT_DIR, 'dist');
    app.use(express.static(distDir));
    app.get('/{*path}', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
