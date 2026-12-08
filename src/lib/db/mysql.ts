import mysql from 'mysql2/promise';

let pool: mysql.Pool | null = null;

export function getDbPool(): mysql.Pool | null {
  if (pool) return pool;

  const host = process.env.MYSQL_HOST;
  const user = process.env.MYSQL_USER;
  const password = process.env.MYSQL_PASSWORD;
  const database = process.env.MYSQL_DATABASE;
  const port = Number(process.env.MYSQL_PORT) || 3306;

  if (!host || !user || !database) {
    return null;
  }

  try {
    pool = mysql.createPool({
      host,
      port,
      user,
      password: password || '',
      database,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
      enableKeepAlive: true,
      keepAliveInitialDelay: 0,
    });
    return pool;
  } catch (err) {
    console.warn('Failed to initialize MySQL pool:', err);
    return null;
  }
}

/**
 * Initializes the document_uploads table if it doesn't already exist.
 */
export async function ensureUploadsTable(): Promise<boolean> {
  const db = getDbPool();
  if (!db) return false;

  const createTableQuery = `
    CREATE TABLE IF NOT EXISTS document_uploads (
      id VARCHAR(64) PRIMARY KEY,
      project_name VARCHAR(255) NULL,
      client_name VARCHAR(255) NULL,
      file_name VARCHAR(500) NOT NULL,
      file_size_bytes BIGINT NOT NULL,
      file_type VARCHAR(150) NULL,
      storage_key VARCHAR(1000) NOT NULL,
      storage_url TEXT NULL,
      status ENUM('pending', 'uploading', 'uploaded', 'processing', 'extracted', 'failed') DEFAULT 'pending',
      error_message TEXT NULL,
      extracted_data JSON NULL,
      evidence_list JSON NULL,
      conflicts JSON NULL,
      missing_fields JSON NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      INDEX idx_status (status),
      INDEX idx_created (created_at)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `;

  try {
    await db.query(createTableQuery);
    return true;
  } catch (err) {
    console.error('Failed to ensure document_uploads table in MySQL:', err);
    return false;
  }
}
