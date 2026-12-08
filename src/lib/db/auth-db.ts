import crypto from 'crypto';
import { getSqliteDb } from './storage-db';
import { sha256Hex } from '../auth/password';

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  passwordHash: string | null;
  googleId: string | null;
  avatarUrl: string | null;
  authProvider: 'credentials' | 'google' | 'both';
  createdAt: string;
}

let tablesEnsured = false;

export function ensureAuthTables(): void {
  if (tablesEnsured) return;
  const db = getSqliteDb();
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL UNIQUE,
      full_name TEXT NOT NULL,
      password_hash TEXT,
      google_id TEXT UNIQUE,
      avatar_url TEXT,
      auth_provider TEXT NOT NULL DEFAULT 'credentials',
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

    CREATE TABLE IF NOT EXISTS auth_sessions (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      revoked_at TEXT,
      user_agent TEXT,
      ip_address TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
    CREATE INDEX IF NOT EXISTS idx_auth_sessions_user ON auth_sessions(user_id);

    CREATE TABLE IF NOT EXISTS password_reset_tokens (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      token_hash TEXT NOT NULL UNIQUE,
      expires_at TEXT NOT NULL,
      used_at TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
    CREATE INDEX IF NOT EXISTS idx_reset_tokens_hash ON password_reset_tokens(token_hash);
  `);
  tablesEnsured = true;
}

function mapUserRow(row: any): AuthUser | null {
  if (!row) return null;
  return {
    id: row.id,
    email: row.email,
    fullName: row.full_name,
    passwordHash: row.password_hash ?? null,
    googleId: row.google_id ?? null,
    avatarUrl: row.avatar_url ?? null,
    authProvider: (row.auth_provider as AuthUser['authProvider']) || 'credentials',
    createdAt: row.created_at,
  };
}

export function findUserByEmail(email: string): AuthUser | null {
  ensureAuthTables();
  const db = getSqliteDb();
  const row = db.prepare('SELECT * FROM users WHERE email = ?').get(email.toLowerCase()) as any;
  return mapUserRow(row);
}

export function findUserById(id: string): AuthUser | null {
  ensureAuthTables();
  const db = getSqliteDb();
  const row = db.prepare('SELECT * FROM users WHERE id = ?').get(id) as any;
  return mapUserRow(row);
}

export function createCredentialsUser(params: {
  email: string;
  fullName: string;
  passwordHash: string;
}): AuthUser {
  ensureAuthTables();
  const db = getSqliteDb();
  const id = `usr_${crypto.randomUUID()}`;
  db.prepare(`
    INSERT INTO users (id, email, full_name, password_hash, auth_provider, created_at, updated_at)
    VALUES (?, ?, ?, ?, 'credentials', datetime('now'), datetime('now'))
  `).run(id, params.email.toLowerCase(), params.fullName.trim(), params.passwordHash);
  return findUserById(id)!;
}

export function findOrCreateGoogleUser(params: {
  googleId: string;
  email: string;
  fullName: string;
  avatarUrl?: string | null;
}): AuthUser {
  ensureAuthTables();
  const db = getSqliteDb();
  const normalizedEmail = params.email.toLowerCase();

  const byGoogle = db.prepare('SELECT * FROM users WHERE google_id = ?').get(params.googleId) as any;
  if (byGoogle) {
    db.prepare(`
      UPDATE users SET full_name = ?, avatar_url = ?, updated_at = datetime('now')
      WHERE id = ?
    `).run(params.fullName || byGoogle.full_name, params.avatarUrl || byGoogle.avatar_url, byGoogle.id);
    return findUserById(byGoogle.id)!;
  }

  const byEmail = db.prepare('SELECT * FROM users WHERE email = ?').get(normalizedEmail) as any;
  if (byEmail) {
    const nextProvider = byEmail.password_hash ? 'both' : 'google';
    db.prepare(`
      UPDATE users
      SET google_id = ?, avatar_url = COALESCE(?, avatar_url), auth_provider = ?, updated_at = datetime('now')
      WHERE id = ?
    `).run(params.googleId, params.avatarUrl || null, nextProvider, byEmail.id);
    return findUserById(byEmail.id)!;
  }

  const id = `usr_${crypto.randomUUID()}`;
  db.prepare(`
    INSERT INTO users (id, email, full_name, google_id, avatar_url, auth_provider, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, 'google', datetime('now'), datetime('now'))
  `).run(id, normalizedEmail, params.fullName || normalizedEmail.split('@')[0], params.googleId, params.avatarUrl || null);
  return findUserById(id)!;
}

export function createDbSession(params: {
  userId: string;
  expiresAtMs: number;
  userAgent?: string | null;
  ipAddress?: string | null;
}): string {
  ensureAuthTables();
  const db = getSqliteDb();
  const sid = `ses_${crypto.randomUUID()}`;
  const expiresIso = new Date(params.expiresAtMs).toISOString();
  db.prepare(`
    INSERT INTO auth_sessions (id, user_id, expires_at, user_agent, ip_address, created_at)
    VALUES (?, ?, ?, ?, ?, datetime('now'))
  `).run(sid, params.userId, expiresIso, params.userAgent || null, params.ipAddress || null);
  return sid;
}

export function isDbSessionValid(sid: string): boolean {
  ensureAuthTables();
  const db = getSqliteDb();
  const row = db
    .prepare('SELECT id, expires_at, revoked_at FROM auth_sessions WHERE id = ?')
    .get(sid) as any;
  if (!row || row.revoked_at) return false;
  return new Date(row.expires_at).getTime() > Date.now();
}

export function revokeDbSession(sid: string): void {
  ensureAuthTables();
  const db = getSqliteDb();
  db.prepare("UPDATE auth_sessions SET revoked_at = datetime('now') WHERE id = ?").run(sid);
}

export function createPasswordResetToken(userId: string): string {
  ensureAuthTables();
  const db = getSqliteDb();
  // Invalidate any prior unused tokens for this user
  db.prepare("UPDATE password_reset_tokens SET used_at = datetime('now') WHERE user_id = ? AND used_at IS NULL").run(userId);

  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = sha256Hex(rawToken);
  const id = `rst_${crypto.randomUUID()}`;
  const expiresIso = new Date(Date.now() + 30 * 60 * 1000).toISOString(); // 30 minutes
  db.prepare(`
    INSERT INTO password_reset_tokens (id, user_id, token_hash, expires_at, created_at)
    VALUES (?, ?, ?, ?, datetime('now'))
  `).run(id, userId, tokenHash, expiresIso);
  return rawToken;
}

export function consumePasswordResetToken(rawToken: string, newPasswordHash: string): boolean {
  ensureAuthTables();
  const db = getSqliteDb();
  const tokenHash = sha256Hex(rawToken);
  const row = db
    .prepare('SELECT * FROM password_reset_tokens WHERE token_hash = ?')
    .get(tokenHash) as any;

  if (!row || row.used_at || new Date(row.expires_at).getTime() <= Date.now()) {
    return false;
  }

  db.prepare(`
    UPDATE users
    SET password_hash = ?,
        auth_provider = CASE WHEN google_id IS NOT NULL THEN 'both' ELSE 'credentials' END,
        updated_at = datetime('now')
    WHERE id = ?
  `).run(newPasswordHash, row.user_id);

  db.prepare("UPDATE password_reset_tokens SET used_at = datetime('now') WHERE id = ?").run(row.id);
  // Revoke all active sessions for security
  db.prepare("UPDATE auth_sessions SET revoked_at = datetime('now') WHERE user_id = ? AND revoked_at IS NULL").run(row.user_id);
  return true;
}
