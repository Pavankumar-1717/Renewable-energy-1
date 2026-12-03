import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import type { Request, Response, NextFunction } from 'express';
import { db } from './db.ts';
import type { AuthUser, UserRole } from '../src/types/portal.ts';

export interface AuthenticatedRequest extends Request {
  authUser?: AuthUser;
  authToken?: string;
}

export function hashPassword(plain: string): string {
  return bcrypt.hashSync(plain, 10);
}

export function verifyPassword(plain: string, hash: string): boolean {
  return bcrypt.compareSync(plain, hash);
}

export function createSessionToken(userId: number): string {
  const token = crypto.randomBytes(32).toString('hex');
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
  db.prepare('INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)').run(
    token,
    userId,
    expiresAt
  );
  return token;
}

export function deleteSessionToken(token: string): void {
  db.prepare('DELETE FROM sessions WHERE token = ?').run(token);
}

export function getFullUserById(userId: number): AuthUser | null {
  const row = db
    .prepare(
      `SELECT u.id, u.name, u.email, u.role, u.active, u.created_at,
              COALESCE(p.phone, '') as phone,
              COALESCE(p.address, '') as address,
              COALESCE(p.city, 'Pune') as city,
              COALESCE(p.household_size, 4) as household_size,
              COALESCE(p.rooftop_area_sqft, 450) as rooftop_area_sqft,
              COALESCE(p.monthly_target_kwh, 220) as monthly_target_kwh,
              COALESCE(p.bio, '') as bio,
              COALESCE(pts.points, 0) as points
       FROM users u
       LEFT JOIN user_profiles p ON p.user_id = u.id
       LEFT JOIN user_points pts ON pts.user_id = u.id
       WHERE u.id = ?`
    )
    .get(userId) as Record<string, unknown> | undefined;

  if (!row) return null;

  return {
    id: Number(row.id),
    name: String(row.name),
    email: String(row.email),
    role: (row.role === 'ADMIN' ? 'ADMIN' : 'USER') as UserRole,
    active: Number(row.active) === 1,
    points: Number(row.points ?? 0),
    createdAt: String(row.created_at),
    profile: {
      phone: String(row.phone ?? ''),
      address: String(row.address ?? ''),
      city: String(row.city ?? 'Pune'),
      householdSize: Number(row.household_size ?? 4),
      rooftopAreaSqft: Number(row.rooftop_area_sqft ?? 450),
      monthlyTargetKwh: Number(row.monthly_target_kwh ?? 220),
      bio: String(row.bio ?? ''),
    },
  };
}

export function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  const token = header.slice(7).trim();
  return token.length > 0 ? token : null;
}

export function optionalAuth(req: AuthenticatedRequest, _res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  if (!token) {
    next();
    return;
  }

  const session = db
    .prepare('SELECT user_id, expires_at FROM sessions WHERE token = ?')
    .get(token) as { user_id: number; expires_at: string } | undefined;

  if (session && new Date(session.expires_at).getTime() > Date.now()) {
    const user = getFullUserById(session.user_id);
    if (user && user.active) {
      req.authUser = user;
      req.authToken = token;
    }
  }
  next();
}

export function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  optionalAuth(req, res, () => {
    if (!req.authUser) {
      res.status(401).json({ error: 'Authentication required. Please sign in.' });
      return;
    }
    next();
  });
}

export function requireAdmin(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  requireAuth(req, res, () => {
    if (!req.authUser || req.authUser.role !== 'ADMIN') {
      res.status(403).json({ error: 'Administrator access required.' });
      return;
    }
    next();
  });
}

export function safeEqualSecret(a: string, b: string): boolean {
  const ha = crypto.createHash('sha256').update(a).digest();
  const hb = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(ha, hb);
}
