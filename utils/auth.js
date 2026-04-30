// auth.js
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import bcrypt from 'bcrypt';
// import { createRefreshToken as dbCreateRefreshToken } from './db.js';
import SupabaseService from './supabase.js';
import dotenv from 'dotenv';
dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret';
const ACCESS_EXPIRES = process.env.ACCESS_TOKEN_EXPIRES_IN || '15m';
const REFRESH_DAYS = parseInt(process.env.REFRESH_TOKEN_EXPIRES_DAYS || '30', 10);

const supabase = new SupabaseService();

export function signAccessToken(user) {
  const payload = {
    sub: user.id,
    email: user.email,
    role: ['user']
  };
  return jwt.sign(payload, JWT_SECRET, { expiresIn: ACCESS_EXPIRES });
}

export function verifyAccessToken(token) {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (err) {
    return null;
  }
}

export function generateRefreshToken() {
  return crypto.randomBytes(48).toString('hex');
}

export async function hashPassword(plain) {
  const saltRounds = 12;
  return bcrypt.hash(plain, saltRounds);
}

export async function comparePassword(plain, hash) {
  return bcrypt.compare(plain, hash);
}

export async function storeRefreshTokenForUser(userId) {
  const token = generateRefreshToken();
  const expiresAt = Math.floor(Date.now() / 1000) + REFRESH_DAYS * 24 * 60 * 60;
  await supabase.createRefreshToken({ token, userId, expiresAtUnix: expiresAt });
  return { token, expiresAt };
}


