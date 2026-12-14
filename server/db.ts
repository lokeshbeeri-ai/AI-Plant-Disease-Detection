import { DatabaseSync } from 'node:sqlite';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

export interface PredictionRecord {
  id: number;
  image_name: string;
  plant_name: string;
  disease_name: string;
  confidence: number;
  prediction_status: string;
  prediction_date: string;
}

export interface PredictionStats {
  total: number;
  healthy: number;
  diseased: number;
  supportedClasses: number;
  byClass: Array<{ disease_name: string; plant_name: string; count: number; avg_confidence: number }>;
  byPlant: Array<{ plant_name: string; count: number }>;
}

const DB_DIR = path.resolve(process.cwd(), 'Plant_Disease_Detection', 'database');
const DB_PATH = path.join(DB_DIR, 'plant_disease.db');

let dbInstance: DatabaseSync | null = null;

export function getDb(): DatabaseSync {
  if (dbInstance) {
    return dbInstance;
  }

  fs.mkdirSync(DB_DIR, { recursive: true });
  const db = new DatabaseSync(DB_PATH);

  db.exec(`
    CREATE TABLE IF NOT EXISTS prediction_history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      image_name TEXT NOT NULL,
      plant_name TEXT NOT NULL,
      disease_name TEXT NOT NULL,
      confidence REAL NOT NULL,
      prediction_status TEXT NOT NULL,
      prediction_date TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      full_name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
  `);

  dbInstance = db;
  return db;
}

export function insertPrediction(entry: Omit<PredictionRecord, 'id'>): PredictionRecord {
  const db = getDb();
  const stmt = db.prepare(`
    INSERT INTO prediction_history (
      image_name, plant_name, disease_name, confidence, prediction_status, prediction_date
    ) VALUES (?, ?, ?, ?, ?, ?)
  `);
  const result = stmt.run(
    entry.image_name,
    entry.plant_name,
    entry.disease_name,
    entry.confidence,
    entry.prediction_status,
    entry.prediction_date
  );
  return {
    id: Number(result.lastInsertRowid),
    ...entry,
  };
}

export function listPredictions(filters?: {
  search?: string;
  plant?: string;
  disease?: string;
}): PredictionRecord[] {
  const db = getDb();
  const conditions: string[] = [];
  const params: unknown[] = [];

  if (filters?.search && filters.search.trim()) {
    const q = `%${filters.search.trim()}%`;
    conditions.push('(image_name LIKE ? OR plant_name LIKE ? OR disease_name LIKE ?)');
    params.push(q, q, q);
  }
  if (filters?.plant && filters.plant !== 'All') {
    conditions.push('plant_name = ?');
    params.push(filters.plant);
  }
  if (filters?.disease && filters.disease !== 'All') {
    conditions.push('disease_name = ?');
    params.push(filters.disease);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const stmt = db.prepare(`
    SELECT id, image_name, plant_name, disease_name, confidence, prediction_status, prediction_date
    FROM prediction_history
    ${whereClause}
    ORDER BY id DESC
  `);

  return stmt.all(...params) as unknown as PredictionRecord[];
}

export function deletePrediction(id: number): boolean {
  const db = getDb();
  const stmt = db.prepare('DELETE FROM prediction_history WHERE id = ?');
  const res = stmt.run(id);
  return Number(res.changes) > 0;
}

export function clearPredictions(): number {
  const db = getDb();
  const res = db.prepare('DELETE FROM prediction_history').run();
  return Number(res.changes);
}

export function getPredictionStats(supportedClassesCount: number): PredictionStats {
  const db = getDb();
  const totals = db.prepare(`
    SELECT
      COUNT(*) as total,
      SUM(CASE WHEN prediction_status = 'Healthy' THEN 1 ELSE 0 END) as healthy,
      SUM(CASE WHEN prediction_status != 'Healthy' THEN 1 ELSE 0 END) as diseased
    FROM prediction_history
  `).get() as { total: number; healthy: number | null; diseased: number | null } | undefined;

  const byClass = db.prepare(`
    SELECT disease_name, plant_name, COUNT(*) as count, ROUND(AVG(confidence), 2) as avg_confidence
    FROM prediction_history
    GROUP BY disease_name, plant_name
    ORDER BY count DESC
  `).all() as Array<{ disease_name: string; plant_name: string; count: number; avg_confidence: number }>;

  const byPlant = db.prepare(`
    SELECT plant_name, COUNT(*) as count
    FROM prediction_history
    GROUP BY plant_name
    ORDER BY count DESC
  `).all() as Array<{ plant_name: string; count: number }>;

  return {
    total: Number(totals?.total ?? 0),
    healthy: Number(totals?.healthy ?? 0),
    diseased: Number(totals?.diseased ?? 0),
    supportedClasses: supportedClassesCount,
    byClass,
    byPlant,
  };
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}
