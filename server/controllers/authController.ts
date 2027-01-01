import bcrypt from 'bcryptjs';
import type { Request, Response } from 'express';
import { getConnectionDetail, getStorageMode } from '../config/db.ts';
import type { AuthenticatedRequest } from '../middleware/auth.ts';
import { signToken } from '../middleware/auth.ts';
import { asCleanString, hasNoSqlOperator, isValidEmail } from '../middleware/validate.ts';
import { countAdmins, createUser, findUserByEmail, toPublicUser } from '../services/store.ts';

export async function getMeta(_req: Request, res: Response): Promise<void> {
  const admins = await countAdmins();
  res.json({
    mode: getStorageMode(),
    detail: getConnectionDetail(),
    adminClaimed: admins > 0,
    sampleNotice:
      'Product listings and prices shown in the starter catalog are realistic sample data for discovery and comparison—not live retailer feeds.',
  });
}

export async function getAdminStatus(_req: Request, res: Response): Promise<void> {
  const admins = await countAdmins();
  res.json({
    adminClaimed: admins > 0,
    mode: getStorageMode(),
  });
}

export async function registerUser(req: Request, res: Response): Promise<void> {
  if (hasNoSqlOperator(req.body)) {
    res.status(400).json({ error: 'Invalid input format.' });
    return;
  }

  const name = asCleanString(req.body?.name, 80);
  const email = asCleanString(req.body?.email, 160).toLowerCase();
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  if (name.length < 2) {
    res.status(400).json({ error: 'Please enter your full name (at least 2 characters).' });
    return;
  }
  if (!isValidEmail(email)) {
    res.status(400).json({ error: 'Please enter a valid email address.' });
    return;
  }
  if (password.length < 8) {
    res.status(400).json({ error: 'Password must be at least 8 characters long.' });
    return;
  }

  const existing = await findUserByEmail(email);
  if (existing) {
    res.status(409).json({ error: 'An account with this email already exists.' });
    return;
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await createUser({ name, email, passwordHash, role: 'user' });
  const publicUser = toPublicUser(user);
  const token = signToken(publicUser);

  res.status(201).json({
    message: 'Account created successfully.',
    token,
    user: publicUser,
    storageMode: getStorageMode(),
  });
}

export async function claimInitialAdmin(req: Request, res: Response): Promise<void> {
  if (hasNoSqlOperator(req.body)) {
    res.status(400).json({ error: 'Invalid input format.' });
    return;
  }

  const admins = await countAdmins();
  if (admins > 0) {
    res.status(409).json({ error: 'An admin account has already been configured for this workspace.' });
    return;
  }

  const name = asCleanString(req.body?.name, 80) || 'SmartCart Admin';
  const email = asCleanString(req.body?.email, 160).toLowerCase();
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  if (!isValidEmail(email)) {
    res.status(400).json({ error: 'Please enter a valid admin email address.' });
    return;
  }
  if (password.length < 8) {
    res.status(400).json({ error: 'Admin password must be at least 8 characters long.' });
    return;
  }

  const existing = await findUserByEmail(email);
  if (existing) {
    res.status(409).json({ error: 'An account with this email already exists. Use a different email.' });
    return;
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const adminUser = await createUser({ name, email, passwordHash, role: 'admin' });
  const publicUser = toPublicUser(adminUser);
  const token = signToken(publicUser);

  res.status(201).json({
    message: 'Initial admin account created and signed in.',
    token,
    user: publicUser,
    storageMode: getStorageMode(),
  });
}

export async function loginUser(req: Request, res: Response): Promise<void> {
  if (hasNoSqlOperator(req.body)) {
    res.status(400).json({ error: 'Invalid input format.' });
    return;
  }

  const email = asCleanString(req.body?.email, 160).toLowerCase();
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  if (!isValidEmail(email) || !password) {
    res.status(400).json({ error: 'Please enter both a valid email and password.' });
    return;
  }

  const user = await findUserByEmail(email);
  if (!user) {
    res.status(401).json({ error: 'Invalid email or password.' });
    return;
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    res.status(401).json({ error: 'Invalid email or password.' });
    return;
  }

  const publicUser = toPublicUser(user);
  const token = signToken(publicUser);

  res.json({
    message: 'Signed in successfully.',
    token,
    user: publicUser,
    storageMode: getStorageMode(),
  });
}

export async function getCurrentUser(req: AuthenticatedRequest, res: Response): Promise<void> {
  if (!req.user) {
    res.status(401).json({ error: 'Not authenticated.' });
    return;
  }
  res.json({ user: req.user, storageMode: getStorageMode() });
}
