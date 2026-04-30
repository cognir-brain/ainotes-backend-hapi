// db.js
import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database(path.join(__dirname, 'data.db'));

// initialize tables
db.exec(`
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT UNIQUE,
  password_hash TEXT,
  name TEXT,
  roles TEXT,
  google_id TEXT,
  avatar TEXT
);

CREATE TABLE IF NOT EXISTS refresh_tokens (
  token TEXT PRIMARY KEY,
  user_id INTEGER,
  expires_at INTEGER,
  revoked INTEGER DEFAULT 0,
  created_at INTEGER DEFAULT (strftime('%s','now')),
  FOREIGN KEY(user_id) REFERENCES users(id)
);
`);

export const getUserByEmail = (email) =>
  db.prepare('SELECT * FROM users WHERE email = ?').get(email);

export const getUserById = (id) =>
  db.prepare('SELECT * FROM users WHERE id = ?').get(id);

export const getUserByGoogleId = (googleId) =>
  db.prepare('SELECT * FROM users WHERE google_id = ?').get(googleId);

export const createUser = ({ email, passwordHash = null, name = null, roles = ['user'], googleId = null }) => {
  const stmt = db.prepare('INSERT INTO users (email, password_hash, name, roles, google_id) VALUES (?, ?, ?, ?, ?)');
  const info = stmt.run(email, passwordHash, name, roles.join(','), googleId);
  return db.prepare('SELECT * FROM users WHERE id = ?').get(info.lastInsertRowid);
};

export const updateUserGoogleId = (userId, googleId) =>
  db.prepare('UPDATE users SET google_id = ? WHERE id = ?').run(googleId, userId);

export const createRefreshToken = ({ token, userId, expiresAtUnix }) => {
  db.prepare('INSERT INTO refresh_tokens (token, user_id, expires_at) VALUES (?, ?, ?)').run(token, userId, expiresAtUnix);
  return db.prepare('SELECT * FROM refresh_tokens WHERE token = ?').get(token);
};

export const getRefreshToken = (token) =>
  db.prepare('SELECT * FROM refresh_tokens WHERE token = ?').get(token);

export const revokeRefreshToken = (token) =>
  db.prepare('UPDATE refresh_tokens SET revoked = 1 WHERE token = ?').run(token);

export const revokeAllUserTokens = (userId) =>
  db.prepare('UPDATE refresh_tokens SET revoked = 1 WHERE user_id = ?').run(userId);

export function updateUserAvatar(userId, avatar) {
  db.prepare(`
    UPDATE users SET avatar = ? WHERE id = ?
  `).run(avatar, userId);
}