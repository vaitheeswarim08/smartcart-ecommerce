import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.ts';
import type { PublicUser, UserRole } from '../models/types.ts';
import { findUserById, toPublicUser } from '../services/store.ts';

export interface AuthenticatedRequest extends Request {
  user?: PublicUser;
}

interface TokenPayload {
  sub: string;
  role: UserRole;
  email: string;
}

export function signToken(user: PublicUser): string {
  const payload: TokenPayload = {
    sub: user.id,
    role: user.role,
    email: user.email,
  };
  return jwt.sign(payload, env.jwtSecret, { expiresIn: env.jwtExpiresIn });
}

function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  const token = header.slice(7).trim();
  return token || null;
}

export async function optionalAuth(
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction
): Promise<void> {
  const token = extractBearerToken(req);
  if (!token) {
    next();
    return;
  }
  try {
    const decoded = jwt.verify(token, env.jwtSecret) as TokenPayload;
    const user = await findUserById(decoded.sub);
    if (user) {
      req.user = toPublicUser(user);
    }
  } catch {
    // Ignore invalid optional token
  }
  next();
}

export async function requireAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  const token = extractBearerToken(req);
  if (!token) {
    res.status(401).json({ error: 'Authentication required. Please sign in.' });
    return;
  }
  try {
    const decoded = jwt.verify(token, env.jwtSecret) as TokenPayload;
    const user = await findUserById(decoded.sub);
    if (!user) {
      res.status(401).json({ error: 'Session is no longer valid. Please sign in again.' });
      return;
    }
    req.user = toPublicUser(user);
    next();
  } catch {
    res.status(401).json({ error: 'Invalid or expired session token.' });
  }
}

export function requireAdmin(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void {
  if (!req.user) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  if (req.user.role !== 'admin') {
    res.status(403).json({ error: 'Admin privileges are required to perform this action.' });
    return;
  }
  next();
}
