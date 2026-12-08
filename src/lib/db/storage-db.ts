import { DatabaseSync } from 'node:sqlite';
import path from 'path';
import fs from 'fs';
import { getDbPool } from './mysql';

const DB_PATH = path.join(process.cwd(), 'tdd_storage.db');
let sqliteDb: DatabaseSync | null = null;

export function getSqliteDb(): DatabaseSync {
  if (sqliteDb) return sqliteDb;

  const dbDir = path.dirname(DB_PATH);
  if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
  }

  sqliteDb = new DatabaseSync(DB_PATH);

  // Initialize document_uploads table
  sqliteDb.exec(`
    CREATE TABLE IF NOT EXISTS document_uploads (
      id TEXT PRIMARY KEY,
      project_name TEXT,
      client_name TEXT,
      file_name TEXT NOT NULL,
      file_size_bytes INTEGER NOT NULL,
      file_type TEXT,
      file_path TEXT NOT NULL,
      status TEXT DEFAULT 'pending',
      error_message TEXT,
      extracted_data TEXT,
      evidence_list TEXT,
      conflicts TEXT,
      missing_fields TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_status ON document_uploads(status);
    CREATE INDEX IF NOT EXISTS idx_created_at ON document_uploads(created_at);

    CREATE TABLE IF NOT EXISTS ocr_cache (
      file_hash TEXT PRIMARY KEY,
      file_name TEXT,
      ocr_text TEXT,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS extraction_cache (
      content_hash TEXT PRIMARY KEY,
      result_json TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now'))
    );
  `);

  return sqliteDb;
}

export function getExtractionCache(contentHash: string): any | null {
  try {
    const db = getSqliteDb();
    const row = db.prepare('SELECT result_json FROM extraction_cache WHERE content_hash = ?').get(contentHash) as any;
    if (row?.result_json) {
      return JSON.parse(row.result_json);
    }
    return null;
  } catch {
    return null;
  }
}

export function setExtractionCache(contentHash: string, result: any): void {
  try {
    const db = getSqliteDb();
    db.prepare(`
      INSERT OR REPLACE INTO extraction_cache (content_hash, result_json, created_at)
      VALUES (?, ?, datetime('now'))
    `).run(contentHash, JSON.stringify(result));
  } catch (err) {
    console.warn('Failed to cache extraction result:', err);
  }
}

export function getOcrCache(fileHash: string): string | null {
  try {
    const db = getSqliteDb();
    const row = db.prepare('SELECT ocr_text FROM ocr_cache WHERE file_hash = ?').get(fileHash) as any;
    return row?.ocr_text || null;
  } catch {
    return null;
  }
}

export function setOcrCache(fileHash: string, fileName: string, ocrText: string): void {
  try {
    const db = getSqliteDb();
    db.prepare(`
      INSERT OR REPLACE INTO ocr_cache (file_hash, file_name, ocr_text, created_at)
      VALUES (?, ?, ?, datetime('now'))
    `).run(fileHash, fileName, ocrText);
  } catch (err) {
    console.warn('Failed to cache OCR result:', err);
  }
}

export interface UploadRecord {
  id: string;
  projectName?: string;
  clientName?: string;
  fileName: string;
  fileSizeBytes: number;
  fileType?: string;
  filePath: string;
  status: 'pending' | 'uploading' | 'uploaded' | 'processing' | 'extracted' | 'failed';
  errorMessage?: string;
  extractedData?: any;
  evidenceList?: any[];
  conflicts?: any[];
  missingFields?: any[];
  createdAt?: string;
  updatedAt?: string;
}

export function createUploadRecord(record: UploadRecord): void {
  const db = getSqliteDb();
  const stmt = db.prepare(`
    INSERT OR REPLACE INTO document_uploads 
      (id, project_name, client_name, file_name, file_size_bytes, file_type, file_path, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  stmt.run(
    record.id,
    record.projectName || null,
    record.clientName || null,
    record.fileName,
    record.fileSizeBytes,
    record.fileType || null,
    record.filePath,
    record.status
  );

  // Optional: Also sync to MySQL if configured
  const mysqlPool = getDbPool();
  if (mysqlPool) {
    mysqlPool.execute(
      `INSERT INTO document_uploads 
        (id, project_name, client_name, file_name, file_size_bytes, file_type, storage_key, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        record.id,
        record.projectName || null,
        record.clientName || null,
        record.fileName,
        record.fileSizeBytes,
        record.fileType || null,
        record.filePath,
        record.status,
      ]
    ).catch(() => {});
  }
}

export function updateUploadStatus(
  id: string,
  status: UploadRecord['status'],
  errorMessage?: string
): void {
  const db = getSqliteDb();
  const stmt = db.prepare(`
    UPDATE document_uploads 
    SET status = ?, error_message = ?, updated_at = datetime('now')
    WHERE id = ?
  `);
  stmt.run(status, errorMessage || null, id);

  const mysqlPool = getDbPool();
  if (mysqlPool) {
    mysqlPool.execute(
      'UPDATE document_uploads SET status = ?, error_message = ? WHERE id = ?',
      [status, errorMessage || null, id]
    ).catch(() => {});
  }
}

export function saveExtractedData(
  id: string,
  extractedData: any,
  evidenceList: any[],
  conflicts: any[],
  missingFields: any[]
): void {
  const db = getSqliteDb();
  const existing = db.prepare('SELECT id FROM document_uploads WHERE id = ?').get(id);
  if (!existing) {
    db.prepare(`
      INSERT INTO document_uploads 
        (id, file_name, file_size_bytes, file_path, status)
      VALUES (?, ?, ?, ?, ?)
    `).run(id, id, 0, id, 'extracted');
  }

  const stmt = db.prepare(`
    UPDATE document_uploads 
    SET status = 'extracted',
        extracted_data = ?,
        evidence_list = ?,
        conflicts = ?,
        missing_fields = ?,
        updated_at = datetime('now')
    WHERE id = ?
  `);

  stmt.run(
    JSON.stringify(extractedData || {}),
    JSON.stringify(evidenceList || []),
    JSON.stringify(conflicts || []),
    JSON.stringify(missingFields || []),
    id
  );

  const mysqlPool = getDbPool();
  if (mysqlPool) {
    mysqlPool.execute(
      `UPDATE document_uploads 
       SET status = 'extracted',
           extracted_data = ?,
           evidence_list = ?,
           conflicts = ?,
           missing_fields = ?
       WHERE id = ?`,
      [
        JSON.stringify(extractedData || {}),
        JSON.stringify(evidenceList || []),
        JSON.stringify(conflicts || []),
        JSON.stringify(missingFields || []),
        id,
      ]
    ).catch(() => {});
  }
}

export function getUploadRecord(id: string): UploadRecord | null {
  const db = getSqliteDb();
  const stmt = db.prepare('SELECT * FROM document_uploads WHERE id = ?');
  const row = stmt.get(id) as any;
  if (!row) return null;

  return {
    id: row.id,
    projectName: row.project_name,
    clientName: row.client_name,
    fileName: row.file_name,
    fileSizeBytes: row.file_size_bytes,
    fileType: row.file_type,
    filePath: row.file_path,
    status: row.status,
    errorMessage: row.error_message,
    extractedData: row.extracted_data ? JSON.parse(row.extracted_data) : null,
    evidenceList: row.evidence_list ? JSON.parse(row.evidence_list) : [],
    conflicts: row.conflicts ? JSON.parse(row.conflicts) : [],
    missingFields: row.missing_fields ? JSON.parse(row.missing_fields) : [],
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function listRecentUploads(limit = 20): any[] {
  const db = getSqliteDb();
  const stmt = db.prepare(`
    SELECT id, project_name, client_name, file_name, file_size_bytes, file_type, status, created_at, updated_at
    FROM document_uploads
    ORDER BY created_at DESC
    LIMIT ?
  `);
  return stmt.all(limit);
}
