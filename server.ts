import 'dotenv/config';
import express from 'express';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import JSZip from 'jszip';
import { createServer as createViteServer } from 'vite';
import { db, initializeDatabase, awardGreenPoints } from './server/db.ts';
import { seedDemonstrationData } from './server/seed.ts';
import {
  AuthenticatedRequest,
  createSessionToken,
  deleteSessionToken,
  getFullUserById,
  hashPassword,
  optionalAuth,
  requireAdmin,
  requireAuth,
  safeEqualSecret,
  verifyPassword,
} from './server/auth.ts';
import { askEnergyAssistant } from './server/gemini.ts';

initializeDatabase();
seedDemonstrationData();

const app = express();
const PORT = Number(process.env.PORT || 3000);

app.use(express.json({ limit: '1mb' }));

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// ---------------- AUTH & USER PROFILE ROUTES ----------------

app.get('/api/auth/admin-status', (_req, res) => {
  const adminCount = (
    db.prepare("SELECT COUNT(*) as count FROM users WHERE role = 'ADMIN'").get() as { count: number }
  ).count;
  const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();
  res.json({
    hasAdmin: adminCount > 0,
    envPasscodeConfigured: envPasscode.length > 0,
  });
});

app.post('/api/auth/register', (req, res) => {
  const name = String(req.body?.name ?? '').trim();
  const email = String(req.body?.email ?? '').trim().toLowerCase();
  const password = String(req.body?.password ?? '');
  const city = String(req.body?.city ?? 'Pune').trim() || 'Pune';
  const rooftopAreaSqft = Math.max(0, Number(req.body?.rooftopAreaSqft ?? 450) || 450);

  if (name.length < 2 || name.length > 80) {
    res.status(400).json({ error: 'Full name must be between 2 and 80 characters.' });
    return;
  }
  if (!isValidEmail(email)) {
    res.status(400).json({ error: 'Please enter a valid email address.' });
    return;
  }
  if (password.length < 6) {
    res.status(400).json({ error: 'Password must be at least 6 characters long.' });
    return;
  }

  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
  if (existing) {
    res.status(409).json({ error: 'An account with this email already exists.' });
    return;
  }

  const passwordHash = hashPassword(password);
  const result = db
    .prepare("INSERT INTO users (name, email, password_hash, role, active) VALUES (?, ?, ?, 'USER', 1)")
    .run(name, email, passwordHash);
  const userId = Number(result.lastInsertRowid);

  db.prepare(
    'INSERT INTO user_profiles (user_id, city, rooftop_area_sqft) VALUES (?, ?, ?)'
  ).run(userId, city, rooftopAreaSqft);
  db.prepare('INSERT INTO user_points (user_id, points) VALUES (?, ?)').run(userId, 25);
  db.prepare(
    'INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)'
  ).run(
    userId,
    'Welcome to the Renewable Energy Portal',
    'You earned 25 starter Green Points! Log your monthly electricity usage or take the awareness quiz to earn more.',
    'WELCOME'
  );

  const token = createSessionToken(userId);
  const user = getFullUserById(userId);
  res.status(201).json({ token, user });
});

app.post('/api/auth/login', (req, res) => {
  const email = String(req.body?.email ?? '').trim().toLowerCase();
  const password = String(req.body?.password ?? '');

  if (!isValidEmail(email) || !password) {
    res.status(400).json({ error: 'Valid email and password are required.' });
    return;
  }

  const row = db
    .prepare('SELECT id, password_hash, active FROM users WHERE email = ?')
    .get(email) as { id: number; password_hash: string; active: number } | undefined;

  if (!row || !verifyPassword(password, row.password_hash)) {
    res.status(401).json({ error: 'Invalid email or password.' });
    return;
  }
  if (row.active !== 1) {
    res.status(403).json({ error: 'This account has been deactivated by an administrator.' });
    return;
  }

  const token = createSessionToken(row.id);
  const user = getFullUserById(row.id);
  res.json({ token, user });
});

app.post('/api/auth/admin-claim', optionalAuth, (req: AuthenticatedRequest, res) => {
  const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();
  const adminCount = (
    db.prepare("SELECT COUNT(*) as count FROM users WHERE role = 'ADMIN'").get() as { count: number }
  ).count;

  if (envPasscode.length > 0) {
    const supplied = String(req.body?.passcode ?? '');
    if (!supplied || !safeEqualSecret(supplied, envPasscode)) {
      res.status(403).json({ error: 'Invalid administrator passcode.' });
      return;
    }
    if (!req.authUser) {
      res.status(401).json({ error: 'Sign in with your account first, then enter the administrator passcode.' });
      return;
    }
    db.prepare("UPDATE users SET role = 'ADMIN' WHERE id = ?").run(req.authUser.id);
    const updated = getFullUserById(req.authUser.id);
    res.json({ user: updated });
    return;
  }

  if (adminCount > 0) {
    res.status(403).json({ error: 'An administrator account has already been configured. Sign in with your admin email and password.' });
    return;
  }

  if (req.authUser) {
    db.prepare("UPDATE users SET role = 'ADMIN' WHERE id = ?").run(req.authUser.id);
    const updated = getFullUserById(req.authUser.id);
    res.json({ user: updated });
    return;
  }

  const name = String(req.body?.name ?? '').trim();
  const email = String(req.body?.email ?? '').trim().toLowerCase();
  const password = String(req.body?.password ?? '');
  if (name.length < 2 || !isValidEmail(email) || password.length < 6) {
    res.status(400).json({ error: 'Provide a valid name, email, and password (min 6 chars) to claim the first administrator account.' });
    return;
  }

  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email) as { id: number } | undefined;
  let userId: number;
  if (existing) {
    const userRow = db.prepare('SELECT password_hash FROM users WHERE id = ?').get(existing.id) as { password_hash: string };
    if (!verifyPassword(password, userRow.password_hash)) {
      res.status(401).json({ error: 'Email already exists; enter its matching password to promote to administrator.' });
      return;
    }
    db.prepare("UPDATE users SET role = 'ADMIN' WHERE id = ?").run(existing.id);
    userId = existing.id;
  } else {
    const passwordHash = hashPassword(password);
    const result = db
      .prepare("INSERT INTO users (name, email, password_hash, role, active) VALUES (?, ?, ?, 'ADMIN', 1)")
      .run(name, email, passwordHash);
    userId = Number(result.lastInsertRowid);
    db.prepare('INSERT INTO user_profiles (user_id, city) VALUES (?, ?)').run(userId, 'Pune');
    db.prepare('INSERT INTO user_points (user_id, points) VALUES (?, ?)').run(userId, 50);
  }

  const token = createSessionToken(userId);
  const user = getFullUserById(userId);
  res.status(201).json({ token, user });
});

app.post('/api/auth/logout', requireAuth, (req: AuthenticatedRequest, res) => {
  if (req.authToken) {
    deleteSessionToken(req.authToken);
  }
  res.json({ ok: true });
});

app.get('/api/auth/me', requireAuth, (req: AuthenticatedRequest, res) => {
  res.json({ user: req.authUser });
});

app.post('/api/auth/forgot-password', (req, res) => {
  const email = String(req.body?.email ?? '').trim().toLowerCase();
  if (!isValidEmail(email)) {
    res.status(400).json({ error: 'Please enter a valid email address.' });
    return;
  }

  const user = db.prepare('SELECT id FROM users WHERE email = ?').get(email) as { id: number } | undefined;
  if (!user) {
    res.status(404).json({ error: 'No registered user found with that email address.' });
    return;
  }

  const code = String(crypto.randomInt(100000, 999999));
  const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString();
  db.prepare('UPDATE password_resets SET used = 1 WHERE user_id = ?').run(user.id);
  db.prepare('INSERT INTO password_resets (user_id, reset_code, expires_at, used) VALUES (?, ?, ?, 0)').run(
    user.id,
    code,
    expiresAt
  );

  res.json({
    message: 'Password reset verification code generated (expires in 15 minutes).',
    verificationCode: code,
  });
});

app.post('/api/auth/reset-password', (req, res) => {
  const email = String(req.body?.email ?? '').trim().toLowerCase();
  const code = String(req.body?.code ?? '').trim();
  const newPassword = String(req.body?.newPassword ?? '');

  if (!isValidEmail(email) || !code || newPassword.length < 6) {
    res.status(400).json({ error: 'Valid email, 6-digit code, and new password (min 6 characters) are required.' });
    return;
  }

  const user = db.prepare('SELECT id FROM users WHERE email = ?').get(email) as { id: number } | undefined;
  if (!user) {
    res.status(404).json({ error: 'Account not found.' });
    return;
  }

  const reset = db
    .prepare(
      'SELECT id, expires_at FROM password_resets WHERE user_id = ? AND reset_code = ? AND used = 0 ORDER BY id DESC LIMIT 1'
    )
    .get(user.id, code) as { id: number; expires_at: string } | undefined;

  if (!reset || new Date(reset.expires_at).getTime() < Date.now()) {
    res.status(400).json({ error: 'Invalid or expired reset code.' });
    return;
  }

  const newHash = hashPassword(newPassword);
  db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(newHash, user.id);
  db.prepare('UPDATE password_resets SET used = 1 WHERE id = ?').run(reset.id);
  db.prepare('DELETE FROM sessions WHERE user_id = ?').run(user.id);

  res.json({ message: 'Password updated successfully. You can now sign in with your new password.' });
});

app.put('/api/profile', requireAuth, (req: AuthenticatedRequest, res) => {
  const userId = req.authUser!.id;
  const name = String(req.body?.name ?? req.authUser!.name).trim();
  const phone = String(req.body?.phone ?? '').trim();
  const address = String(req.body?.address ?? '').trim();
  const city = String(req.body?.city ?? 'Pune').trim() || 'Pune';
  const householdSize = Math.max(1, Math.min(20, Number(req.body?.householdSize ?? 4) || 4));
  const rooftopAreaSqft = Math.max(0, Number(req.body?.rooftopAreaSqft ?? 450) || 0);
  const monthlyTargetKwh = Math.max(10, Number(req.body?.monthlyTargetKwh ?? 220) || 220);
  const bio = String(req.body?.bio ?? '').trim();

  if (name.length < 2 || name.length > 80) {
    res.status(400).json({ error: 'Name must be between 2 and 80 characters.' });
    return;
  }

  db.prepare('UPDATE users SET name = ? WHERE id = ?').run(name, userId);
  db.prepare(
    `INSERT INTO user_profiles (user_id, phone, address, city, household_size, rooftop_area_sqft, monthly_target_kwh, bio)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(user_id) DO UPDATE SET
       phone = excluded.phone,
       address = excluded.address,
       city = excluded.city,
       household_size = excluded.household_size,
       rooftop_area_sqft = excluded.rooftop_area_sqft,
       monthly_target_kwh = excluded.monthly_target_kwh,
       bio = excluded.bio`
  ).run(userId, phone, address, city, householdSize, rooftopAreaSqft, monthlyTargetKwh, bio);

  res.json({ user: getFullUserById(userId) });
});

app.put('/api/profile/password', requireAuth, (req: AuthenticatedRequest, res) => {
  const userId = req.authUser!.id;
  const currentPassword = String(req.body?.currentPassword ?? '');
  const newPassword = String(req.body?.newPassword ?? '');

  if (newPassword.length < 6) {
    res.status(400).json({ error: 'New password must be at least 6 characters.' });
    return;
  }

  const row = db.prepare('SELECT password_hash FROM users WHERE id = ?').get(userId) as { password_hash: string };
  if (!verifyPassword(currentPassword, row.password_hash)) {
    res.status(400).json({ error: 'Current password is incorrect.' });
    return;
  }

  db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(hashPassword(newPassword), userId);
  res.json({ message: 'Password updated successfully.' });
});

// ---------------- ENERGY CONSUMPTION LOGS ----------------

app.get('/api/energy-records', requireAuth, (req: AuthenticatedRequest, res) => {
  const rows = db
    .prepare(
      `SELECT id, user_id as userId, billing_month as billingMonth, units_kwh as unitsKwh,
              rate_per_unit as ratePerUnit, monthly_expense as monthlyExpense,
              estimated_solar_savings as estimatedSolarSavings, co2_kg as co2Kg,
              notes, created_at as createdAt
       FROM energy_records
       WHERE user_id = ?
       ORDER BY id DESC`
    )
    .all(req.authUser!.id);
  res.json({ records: rows });
});

app.post('/api/energy-records', requireAuth, (req: AuthenticatedRequest, res) => {
  const billingMonth = String(req.body?.billingMonth ?? '').trim();
  const unitsKwh = Number(req.body?.unitsKwh);
  const ratePerUnit = Number(req.body?.ratePerUnit);
  const notes = String(req.body?.notes ?? '').trim();

  if (!billingMonth || !Number.isFinite(unitsKwh) || unitsKwh <= 0 || !Number.isFinite(ratePerUnit) || ratePerUnit <= 0) {
    res.status(400).json({ error: 'Billing month, positive units (kWh), and rate per unit are required.' });
    return;
  }

  const monthlyExpense = Number((unitsKwh * ratePerUnit).toFixed(2));
  const estimatedSolarSavings = Number((monthlyExpense * 0.72).toFixed(2));
  const co2Kg = Number((unitsKwh * 0.82).toFixed(1));

  const result = db
    .prepare(
      `INSERT INTO energy_records (user_id, billing_month, units_kwh, rate_per_unit, monthly_expense, estimated_solar_savings, co2_kg, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(req.authUser!.id, billingMonth, unitsKwh, ratePerUnit, monthlyExpense, estimatedSolarSavings, co2Kg, notes);

  awardGreenPoints(req.authUser!.id, 10);

  const created = db
    .prepare(
      `SELECT id, user_id as userId, billing_month as billingMonth, units_kwh as unitsKwh,
              rate_per_unit as ratePerUnit, monthly_expense as monthlyExpense,
              estimated_solar_savings as estimatedSolarSavings, co2_kg as co2Kg,
              notes, created_at as createdAt
       FROM energy_records WHERE id = ?`
    )
    .get(Number(result.lastInsertRowid));

  res.status(201).json({ record: created, pointsAwarded: 10 });
});

app.delete('/api/energy-records/:id', requireAuth, (req: AuthenticatedRequest, res) => {
  const id = Number(req.params.id);
  const deleted = db
    .prepare('DELETE FROM energy_records WHERE id = ? AND user_id = ?')
    .run(id, req.authUser!.id);
  if (deleted.changes === 0) {
    res.status(404).json({ error: 'Record not found.' });
    return;
  }
  res.json({ ok: true });
});

// ---------------- AWARENESS ARTICLES & QUIZ ----------------

app.get('/api/articles', (req, res) => {
  const type = String(req.query.type ?? '').trim().toUpperCase();
  const q = String(req.query.q ?? '').trim().toLowerCase();

  let rows = db
    .prepare(
      `SELECT id, title, energy_type as energyType, summary, content,
              reading_minutes as readingMinutes, author_name as authorName, created_at as createdAt
       FROM articles ORDER BY id DESC`
    )
    .all() as Array<Record<string, unknown>>;

  if (type && type !== 'ALL') {
    rows = rows.filter((r) => String(r.energyType).toUpperCase() === type);
  }
  if (q) {
    rows = rows.filter(
      (r) =>
        String(r.title).toLowerCase().includes(q) ||
        String(r.summary).toLowerCase().includes(q) ||
        String(r.content).toLowerCase().includes(q)
    );
  }
  res.json({ articles: rows });
});

app.post('/api/admin/articles', requireAdmin, (req, res) => {
  const title = String(req.body?.title ?? '').trim();
  const energyType = String(req.body?.energyType ?? 'SOLAR').trim().toUpperCase();
  const summary = String(req.body?.summary ?? '').trim();
  const content = String(req.body?.content ?? '').trim();
  const readingMinutes = Math.max(1, Number(req.body?.readingMinutes ?? 4) || 4);
  const authorName = String(req.body?.authorName ?? 'Portal Administrator').trim();

  if (title.length < 4 || summary.length < 10 || content.length < 20) {
    res.status(400).json({ error: 'Title, summary, and detailed content are required.' });
    return;
  }

  const result = db
    .prepare(
      'INSERT INTO articles (title, energy_type, summary, content, reading_minutes, author_name) VALUES (?, ?, ?, ?, ?, ?)'
    )
    .run(title, energyType, summary, content, readingMinutes, authorName);

  const created = db
    .prepare(
      `SELECT id, title, energy_type as energyType, summary, content,
              reading_minutes as readingMinutes, author_name as authorName, created_at as createdAt
       FROM articles WHERE id = ?`
    )
    .get(Number(result.lastInsertRowid));
  res.status(201).json({ article: created });
});

app.put('/api/admin/articles/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const title = String(req.body?.title ?? '').trim();
  const energyType = String(req.body?.energyType ?? 'SOLAR').trim().toUpperCase();
  const summary = String(req.body?.summary ?? '').trim();
  const content = String(req.body?.content ?? '').trim();
  const readingMinutes = Math.max(1, Number(req.body?.readingMinutes ?? 4) || 4);

  if (title.length < 4 || summary.length < 10 || content.length < 20) {
    res.status(400).json({ error: 'Valid article fields are required.' });
    return;
  }

  const updated = db
    .prepare(
      'UPDATE articles SET title = ?, energy_type = ?, summary = ?, content = ?, reading_minutes = ? WHERE id = ?'
    )
    .run(title, energyType, summary, content, readingMinutes, id);

  if (updated.changes === 0) {
    res.status(404).json({ error: 'Article not found.' });
    return;
  }
  res.json({ ok: true });
});

app.delete('/api/admin/articles/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const deleted = db.prepare('DELETE FROM articles WHERE id = ?').run(id);
  if (deleted.changes === 0) {
    res.status(404).json({ error: 'Article not found.' });
    return;
  }
  res.json({ ok: true });
});

app.get('/api/quiz', (_req, res) => {
  const rows = db
    .prepare(
      'SELECT id, topic, question, options_json, correct_index as correctIndex, explanation, points_value as pointsValue FROM quiz_questions ORDER BY id ASC'
    )
    .all() as Array<Record<string, unknown>>;

  const questions = rows.map((r) => ({
    id: Number(r.id),
    topic: String(r.topic),
    question: String(r.question),
    options: JSON.parse(String(r.options_json)) as string[],
    correctIndex: Number(r.correctIndex),
    explanation: String(r.explanation),
    pointsValue: Number(r.pointsValue),
  }));
  res.json({ questions });
});

app.post('/api/quiz/submit', requireAuth, (req: AuthenticatedRequest, res) => {
  const answers = req.body?.answers as Record<string, number> | undefined;
  if (!answers || typeof answers !== 'object') {
    res.status(400).json({ error: 'Quiz answers object is required.' });
    return;
  }

  const questions = db
    .prepare('SELECT id, correct_index, points_value FROM quiz_questions')
    .all() as Array<{ id: number; correct_index: number; points_value: number }>;

  let correctCount = 0;
  let earnedPoints = 0;
  for (const q of questions) {
    if (Number(answers[String(q.id)]) === q.correct_index) {
      correctCount += 1;
      earnedPoints += q.points_value;
    }
  }

  const existing = db
    .prepare('SELECT quiz_completed_at FROM user_points WHERE user_id = ?')
    .get(req.authUser!.id) as { quiz_completed_at: string | null } | undefined;

  let pointsAwarded = 0;
  if (!existing?.quiz_completed_at && earnedPoints > 0) {
    awardGreenPoints(req.authUser!.id, earnedPoints);
    db.prepare("UPDATE user_points SET quiz_completed_at = datetime('now') WHERE user_id = ?").run(
      req.authUser!.id
    );
    pointsAwarded = earnedPoints;
  }

  const user = getFullUserById(req.authUser!.id);
  res.json({
    correctCount,
    totalQuestions: questions.length,
    potentialPoints: earnedPoints,
    pointsAwarded,
    alreadyCompleted: Boolean(existing?.quiz_completed_at),
    user,
  });
});

// ---------------- PROJECTS & PROPOSALS ----------------

app.get('/api/projects', optionalAuth, (req: AuthenticatedRequest, res) => {
  const userId = req.authUser?.id ?? -1;
  const rows = db
    .prepare(
      `SELECT p.id, p.title, p.category, p.description, p.location, p.capacity_kw as capacityKw,
              p.status, p.progress_percent as progressPercent, p.created_at as createdAt,
              (SELECT COUNT(*) FROM project_volunteers pv WHERE pv.project_id = p.id) as volunteerCount,
              EXISTS(SELECT 1 FROM project_volunteers pv WHERE pv.project_id = p.id AND pv.user_id = ?) as userVolunteered
       FROM projects p
       ORDER BY p.id DESC`
    )
    .all(userId) as Array<Record<string, unknown>>;

  res.json({
    projects: rows.map((r) => ({
      ...r,
      userVolunteered: Number(r.userVolunteered) === 1,
    })),
  });
});

app.post('/api/projects/:id/volunteer', requireAuth, (req: AuthenticatedRequest, res) => {
  const projectId = Number(req.params.id);
  const roleNote = String(req.body?.roleNote ?? 'Community Volunteer').trim() || 'Community Volunteer';

  const project = db.prepare('SELECT id, title FROM projects WHERE id = ?').get(projectId) as
    | { id: number; title: string }
    | undefined;
  if (!project) {
    res.status(404).json({ error: 'Project not found.' });
    return;
  }

  const existing = db
    .prepare('SELECT id FROM project_volunteers WHERE project_id = ? AND user_id = ?')
    .get(projectId, req.authUser!.id);
  if (existing) {
    res.status(409).json({ error: 'You are already registered as a volunteer for this project.' });
    return;
  }

  db.prepare('INSERT INTO project_volunteers (project_id, user_id, role_note) VALUES (?, ?, ?)').run(
    projectId,
    req.authUser!.id,
    roleNote
  );
  awardGreenPoints(req.authUser!.id, 25);

  res.status(201).json({ message: `Registered as volunteer for ${project.title}.`, pointsAwarded: 25 });
});

app.get('/api/proposals', requireAuth, (req: AuthenticatedRequest, res) => {
  const isAdmin = req.authUser!.role === 'ADMIN';
  const query = isAdmin
    ? `SELECT pp.id, pp.user_id as userId, u.name as proposerName, pp.title, pp.category, pp.location,
              pp.estimated_budget as estimatedBudget, pp.description, pp.status, pp.admin_notes as adminNotes,
              pp.created_at as createdAt
       FROM project_proposals pp
       JOIN users u ON u.id = pp.user_id
       ORDER BY pp.id DESC`
    : `SELECT pp.id, pp.user_id as userId, u.name as proposerName, pp.title, pp.category, pp.location,
              pp.estimated_budget as estimatedBudget, pp.description, pp.status, pp.admin_notes as adminNotes,
              pp.created_at as createdAt
       FROM project_proposals pp
       JOIN users u ON u.id = pp.user_id
       WHERE pp.user_id = ?
       ORDER BY pp.id DESC`;

  const proposals = isAdmin ? db.prepare(query).all() : db.prepare(query).all(req.authUser!.id);
  res.json({ proposals });
});

app.post('/api/proposals', requireAuth, (req: AuthenticatedRequest, res) => {
  const title = String(req.body?.title ?? '').trim();
  const category = String(req.body?.category ?? '').trim();
  const location = String(req.body?.location ?? '').trim();
  const estimatedBudget = Math.max(0, Number(req.body?.estimatedBudget ?? 0) || 0);
  const description = String(req.body?.description ?? '').trim();

  if (title.length < 4 || !category || !location || description.length < 15) {
    res.status(400).json({ error: 'Please complete title, category, location, and description (min 15 chars).' });
    return;
  }

  const result = db
    .prepare(
      'INSERT INTO project_proposals (user_id, title, category, location, estimated_budget, description) VALUES (?, ?, ?, ?, ?, ?)'
    )
    .run(req.authUser!.id, title, category, location, estimatedBudget, description);

  awardGreenPoints(req.authUser!.id, 20);

  res.status(201).json({
    id: Number(result.lastInsertRowid),
    message: 'Project proposal submitted for review.',
    pointsAwarded: 20,
  });
});

app.post('/api/admin/projects', requireAdmin, (req, res) => {
  const title = String(req.body?.title ?? '').trim();
  const category = String(req.body?.category ?? 'Rooftop Solar').trim();
  const description = String(req.body?.description ?? '').trim();
  const location = String(req.body?.location ?? '').trim();
  const capacityKw = Math.max(0, Number(req.body?.capacityKw ?? 0) || 0);
  const status = String(req.body?.status ?? 'PLANNING').trim();
  const progressPercent = Math.max(0, Math.min(100, Number(req.body?.progressPercent ?? 0) || 0));

  if (title.length < 4 || description.length < 10 || !location) {
    res.status(400).json({ error: 'Project title, location, and description are required.' });
    return;
  }

  const result = db
    .prepare(
      'INSERT INTO projects (title, category, description, location, capacity_kw, status, progress_percent) VALUES (?, ?, ?, ?, ?, ?, ?)'
    )
    .run(title, category, description, location, capacityKw, status, progressPercent);

  res.status(201).json({ id: Number(result.lastInsertRowid) });
});

app.put('/api/admin/projects/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const status = String(req.body?.status ?? 'IN_PROGRESS').trim();
  const progressPercent = Math.max(0, Math.min(100, Number(req.body?.progressPercent ?? 0) || 0));
  const title = req.body?.title ? String(req.body.title).trim() : null;

  if (title) {
    db.prepare('UPDATE projects SET title = ?, status = ?, progress_percent = ? WHERE id = ?').run(
      title,
      status,
      progressPercent,
      id
    );
  } else {
    db.prepare('UPDATE projects SET status = ?, progress_percent = ? WHERE id = ?').run(
      status,
      progressPercent,
      id
    );
  }
  res.json({ ok: true });
});

app.put('/api/admin/proposals/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const status = String(req.body?.status ?? 'PENDING').trim().toUpperCase();
  const adminNotes = String(req.body?.adminNotes ?? '').trim();

  if (!['PENDING', 'APPROVED', 'REJECTED'].includes(status)) {
    res.status(400).json({ error: 'Invalid proposal status.' });
    return;
  }

  const proposal = db
    .prepare('SELECT id, user_id, title, category, location, description, status FROM project_proposals WHERE id = ?')
    .get(id) as
    | { id: number; user_id: number; title: string; category: string; location: string; description: string; status: string }
    | undefined;

  if (!proposal) {
    res.status(404).json({ error: 'Proposal not found.' });
    return;
  }

  db.prepare('UPDATE project_proposals SET status = ?, admin_notes = ? WHERE id = ?').run(
    status,
    adminNotes,
    id
  );

  if (status === 'APPROVED' && proposal.status !== 'APPROVED') {
    db.prepare(
      "INSERT INTO projects (title, category, description, location, capacity_kw, status, progress_percent) VALUES (?, ?, ?, ?, 5, 'PLANNING', 10)"
    ).run(proposal.title, proposal.category, proposal.description, proposal.location);
    awardGreenPoints(proposal.user_id, 40);
    db.prepare(
      'INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)'
    ).run(
      proposal.user_id,
      'Project Proposal Approved',
      `Your proposal "${proposal.title}" has been approved and added to Community Projects (+40 Green Points).`,
      'PROJECT'
    );
  }

  res.json({ ok: true });
});

// ---------------- EVENTS & REGISTRATIONS ----------------

app.get('/api/events', optionalAuth, (req: AuthenticatedRequest, res) => {
  const userId = req.authUser?.id ?? -1;
  const rows = db
    .prepare(
      `SELECT e.id, e.title, e.category, e.event_date as eventDate, e.event_time as eventTime,
              e.location, e.description, e.max_capacity as maxCapacity, e.is_past as isPast,
              e.image_url as imageUrl, e.created_at as createdAt,
              (SELECT COUNT(*) FROM event_registrations er WHERE er.event_id = e.id AND er.registration_type = 'ATTENDEE') as registeredCount,
              (SELECT COUNT(*) FROM event_registrations er WHERE er.event_id = e.id AND er.registration_type = 'VOLUNTEER') as volunteerCount,
              (SELECT registration_type FROM event_registrations er WHERE er.event_id = e.id AND er.user_id = ?) as userRegistrationType
       FROM events e
       ORDER BY e.is_past ASC, e.event_date ASC`
    )
    .all(userId) as Array<Record<string, unknown>>;

  res.json({
    events: rows.map((r) => ({
      ...r,
      isPast: Number(r.isPast) === 1,
      userRegistrationType: r.userRegistrationType ? String(r.userRegistrationType) : null,
    })),
  });
});

app.post('/api/events/:id/register', requireAuth, (req: AuthenticatedRequest, res) => {
  const eventId = Number(req.params.id);
  const registrationType =
    String(req.body?.registrationType ?? 'ATTENDEE').toUpperCase() === 'VOLUNTEER'
      ? 'VOLUNTEER'
      : 'ATTENDEE';

  const event = db
    .prepare('SELECT id, title, max_capacity, is_past FROM events WHERE id = ?')
    .get(eventId) as { id: number; title: string; max_capacity: number; is_past: number } | undefined;

  if (!event) {
    res.status(404).json({ error: 'Event not found.' });
    return;
  }
  if (event.is_past === 1) {
    res.status(400).json({ error: 'Registration is closed for past events.' });
    return;
  }

  const totalRegs = (
    db.prepare('SELECT COUNT(*) as count FROM event_registrations WHERE event_id = ?').get(eventId) as {
      count: number;
    }
  ).count;

  const existing = db
    .prepare('SELECT id FROM event_registrations WHERE event_id = ? AND user_id = ?')
    .get(eventId, req.authUser!.id);

  if (existing) {
    db.prepare('UPDATE event_registrations SET registration_type = ? WHERE event_id = ? AND user_id = ?').run(
      registrationType,
      eventId,
      req.authUser!.id
    );
    res.json({ message: `Registration updated to ${registrationType} for ${event.title}.`, pointsAwarded: 0 });
    return;
  }

  if (totalRegs >= event.max_capacity) {
    res.status(409).json({ error: 'This event has reached maximum capacity.' });
    return;
  }

  db.prepare(
    'INSERT INTO event_registrations (event_id, user_id, registration_type) VALUES (?, ?, ?)'
  ).run(eventId, req.authUser!.id, registrationType);

  const pts = registrationType === 'VOLUNTEER' ? 25 : 15;
  awardGreenPoints(req.authUser!.id, pts);

  res.status(201).json({
    message: `Registered as ${registrationType.toLowerCase()} for "${event.title}".`,
    pointsAwarded: pts,
  });
});

app.delete('/api/events/:id/register', requireAuth, (req: AuthenticatedRequest, res) => {
  const eventId = Number(req.params.id);
  const deleted = db
    .prepare('DELETE FROM event_registrations WHERE event_id = ? AND user_id = ?')
    .run(eventId, req.authUser!.id);
  if (deleted.changes === 0) {
    res.status(404).json({ error: 'Registration not found.' });
    return;
  }
  res.json({ ok: true });
});

app.post('/api/admin/events', requireAdmin, (req, res) => {
  const title = String(req.body?.title ?? '').trim();
  const category = String(req.body?.category ?? 'Workshop').trim();
  const eventDate = String(req.body?.eventDate ?? '').trim();
  const eventTime = String(req.body?.eventTime ?? '').trim();
  const location = String(req.body?.location ?? '').trim();
  const description = String(req.body?.description ?? '').trim();
  const maxCapacity = Math.max(5, Number(req.body?.maxCapacity ?? 60) || 60);

  if (!title || !eventDate || !eventTime || !location || !description) {
    res.status(400).json({ error: 'All event fields are required.' });
    return;
  }

  const result = db
    .prepare(
      'INSERT INTO events (title, category, event_date, event_time, location, description, max_capacity, is_past, image_url) VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?)'
    )
    .run(
      title,
      category,
      eventDate,
      eventTime,
      location,
      description,
      maxCapacity,
      '/src/assets/images/event_solar_workshop_1796305307325.jpg'
    );

  db.prepare('INSERT INTO notifications (user_id, title, message, type) VALUES (NULL, ?, ?, ?)').run(
    `New Event: ${title}`,
    `Scheduled for ${eventDate} (${eventTime}) at ${location}.`,
    'EVENT'
  );

  res.status(201).json({ id: Number(result.lastInsertRowid) });
});

app.get('/api/admin/event-registrations', requireAdmin, (_req, res) => {
  const rows = db
    .prepare(
      `SELECT er.id, e.title as eventTitle, e.event_date as eventDate, u.name as userName,
              u.email as userEmail, er.registration_type as registrationType, er.registered_at as registeredAt
       FROM event_registrations er
       JOIN events e ON e.id = er.event_id
       JOIN users u ON u.id = er.user_id
       ORDER BY er.id DESC`
    )
    .all();
  res.json({ registrations: rows });
});

// ---------------- FEEDBACK & COMPLAINTS ----------------

app.get('/api/complaints', requireAuth, (req: AuthenticatedRequest, res) => {
  const isAdmin = req.authUser!.role === 'ADMIN';
  const query = isAdmin
    ? `SELECT c.id, c.user_id as userId, u.name as reporterName, u.email as reporterEmail,
              c.type, c.subject, c.location, c.description, c.status, c.admin_response as adminResponse,
              c.created_at as createdAt, c.updated_at as updatedAt
       FROM complaints c
       JOIN users u ON u.id = c.user_id
       ORDER BY c.id DESC`
    : `SELECT c.id, c.user_id as userId, u.name as reporterName, u.email as reporterEmail,
              c.type, c.subject, c.location, c.description, c.status, c.admin_response as adminResponse,
              c.created_at as createdAt, c.updated_at as updatedAt
       FROM complaints c
       JOIN users u ON u.id = c.user_id
       WHERE c.user_id = ?
       ORDER BY c.id DESC`;

  const complaints = isAdmin ? db.prepare(query).all() : db.prepare(query).all(req.authUser!.id);
  res.json({ complaints });
});

app.post('/api/complaints', requireAuth, (req: AuthenticatedRequest, res) => {
  const type = String(req.body?.type ?? 'SUGGESTION').trim().toUpperCase();
  const subject = String(req.body?.subject ?? '').trim();
  const location = String(req.body?.location ?? '').trim();
  const description = String(req.body?.description ?? '').trim();

  if (!['SUGGESTION', 'QUESTION', 'ISSUE', 'EQUIPMENT_DAMAGE'].includes(type)) {
    res.status(400).json({ error: 'Invalid feedback/complaint category.' });
    return;
  }
  if (subject.length < 4 || description.length < 10) {
    res.status(400).json({ error: 'Subject and detailed description (min 10 chars) are required.' });
    return;
  }

  const result = db
    .prepare('INSERT INTO complaints (user_id, type, subject, location, description) VALUES (?, ?, ?, ?, ?)')
    .run(req.authUser!.id, type, subject, location, description);

  res.status(201).json({
    id: Number(result.lastInsertRowid),
    message: 'Submission logged successfully.',
  });
});

app.put('/api/admin/complaints/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const status = String(req.body?.status ?? 'IN_REVIEW').trim().toUpperCase();
  const adminResponse = String(req.body?.adminResponse ?? '').trim();

  if (!['OPEN', 'IN_REVIEW', 'RESOLVED'].includes(status)) {
    res.status(400).json({ error: 'Invalid complaint status.' });
    return;
  }

  const row = db
    .prepare('SELECT id, user_id, subject FROM complaints WHERE id = ?')
    .get(id) as { id: number; user_id: number; subject: string } | undefined;

  if (!row) {
    res.status(404).json({ error: 'Complaint not found.' });
    return;
  }

  db.prepare(
    "UPDATE complaints SET status = ?, admin_response = ?, updated_at = datetime('now') WHERE id = ?"
  ).run(status, adminResponse, id);

  db.prepare(
    'INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)'
  ).run(
    row.user_id,
    `Update on "${row.subject}"`,
    `Status updated to ${status.replace('_', ' ')}${adminResponse ? `: ${adminResponse}` : '.'}`,
    'COMPLAINT'
  );

  res.json({ ok: true });
});

// ---------------- NEWS & NOTIFICATIONS ----------------

app.get('/api/news', (_req, res) => {
  const rows = db
    .prepare(
      `SELECT id, title, category, summary, body, source_label as sourceLabel,
              published_at as publishedAt, author_name as authorName
       FROM news ORDER BY id DESC`
    )
    .all();
  res.json({ news: rows });
});

app.post('/api/admin/news', requireAdmin, (req: AuthenticatedRequest, res) => {
  const title = String(req.body?.title ?? '').trim();
  const category = String(req.body?.category ?? 'Community Update').trim();
  const summary = String(req.body?.summary ?? '').trim();
  const body = String(req.body?.body ?? '').trim();
  const sourceLabel = String(req.body?.sourceLabel ?? 'Community Energy Desk').trim();

  if (title.length < 4 || summary.length < 10 || body.length < 20) {
    res.status(400).json({ error: 'Headline, summary, and full article text are required.' });
    return;
  }

  const result = db
    .prepare(
      'INSERT INTO news (title, category, summary, body, source_label, author_name) VALUES (?, ?, ?, ?, ?, ?)'
    )
    .run(title, category, summary, body, sourceLabel, req.authUser!.name);

  db.prepare('INSERT INTO notifications (user_id, title, message, type) VALUES (NULL, ?, ?, ?)').run(
    `Announcement: ${title}`,
    summary,
    'NEWS'
  );

  res.status(201).json({ id: Number(result.lastInsertRowid) });
});

app.delete('/api/admin/news/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  db.prepare('DELETE FROM news WHERE id = ?').run(id);
  res.json({ ok: true });
});

app.get('/api/notifications', optionalAuth, (req: AuthenticatedRequest, res) => {
  const userId = req.authUser?.id ?? null;
  const rows = userId
    ? db
        .prepare(
          `SELECT id, user_id as userId, title, message, type, is_read as isRead, created_at as createdAt
           FROM notifications
           WHERE user_id IS NULL OR user_id = ?
           ORDER BY id DESC LIMIT 20`
        )
        .all(userId)
    : db
        .prepare(
          `SELECT id, user_id as userId, title, message, type, is_read as isRead, created_at as createdAt
           FROM notifications
           WHERE user_id IS NULL
           ORDER BY id DESC LIMIT 10`
        )
        .all();

  res.json({
    notifications: (rows as Array<Record<string, unknown>>).map((n) => ({
      ...n,
      isRead: Number(n.isRead) === 1,
    })),
  });
});

app.post('/api/notifications/:id/read', requireAuth, (req: AuthenticatedRequest, res) => {
  const id = Number(req.params.id);
  db.prepare('UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?').run(
    id,
    req.authUser!.id
  );
  res.json({ ok: true });
});

// ---------------- LEADERBOARD & PORTAL STATS ----------------

app.get('/api/leaderboard', optionalAuth, (req: AuthenticatedRequest, res) => {
  const rows = db
    .prepare(
      `SELECT u.id, u.name, COALESCE(p.city, 'Pune') as city, COALESCE(pts.points, 0) as points
       FROM users u
       LEFT JOIN user_profiles p ON p.user_id = u.id
       LEFT JOIN user_points pts ON pts.user_id = u.id
       WHERE u.active = 1
       ORDER BY points DESC, u.id ASC
       LIMIT 15`
    )
    .all() as Array<{ id: number; name: string; city: string; points: number }>;

  const leaderboard = rows.map((r, index) => ({
    rank: index + 1,
    name: r.name,
    city: r.city,
    points: Number(r.points),
    isCurrentUser: req.authUser ? req.authUser.id === r.id : false,
  }));

  res.json({ leaderboard });
});

app.get('/api/stats', (_req, res) => {
  const totalUsers = (db.prepare('SELECT COUNT(*) as c FROM users').get() as { c: number }).c;
  const totalProjects = (db.prepare('SELECT COUNT(*) as c FROM projects').get() as { c: number }).c;
  const activeVolunteers = (
    db.prepare('SELECT COUNT(DISTINCT user_id) as c FROM project_volunteers').get() as { c: number }
  ).c;
  const totalEvents = (db.prepare('SELECT COUNT(*) as c FROM events WHERE is_past = 0').get() as { c: number }).c;
  const openComplaints = (
    db.prepare("SELECT COUNT(*) as c FROM complaints WHERE status != 'RESOLVED'").get() as { c: number }
  ).c;
  const pendingProposals = (
    db.prepare("SELECT COUNT(*) as c FROM project_proposals WHERE status = 'PENDING'").get() as { c: number }
  ).c;
  const totalInstalledKw =
    (db.prepare('SELECT COALESCE(SUM(capacity_kw), 0) as s FROM projects').get() as { s: number }).s;
  const avgMonthlyUnits =
    (db.prepare('SELECT COALESCE(AVG(units_kwh), 0) as a FROM energy_records').get() as { a: number }).a;

  res.json({
    stats: {
      totalUsers,
      totalProjects,
      activeVolunteers,
      totalEvents,
      openComplaints,
      pendingProposals,
      totalInstalledKw: Number(totalInstalledKw.toFixed(1)),
      avgMonthlyUnits: Number(avgMonthlyUnits.toFixed(0)),
    },
  });
});

// ---------------- ADMIN USER MANAGEMENT & ANALYTICS ----------------

app.get('/api/admin/overview', requireAdmin, (_req, res) => {
  const users = db
    .prepare(
      `SELECT u.id, u.name, u.email, u.role, u.active, u.created_at as createdAt,
              COALESCE(p.city, 'Pune') as city, COALESCE(pts.points, 0) as points
       FROM users u
       LEFT JOIN user_profiles p ON p.user_id = u.id
       LEFT JOIN user_points pts ON pts.user_id = u.id
       ORDER BY u.id DESC`
    )
    .all();

  const energyByCategory = db
    .prepare('SELECT energy_type as label, COUNT(*) as value FROM articles GROUP BY energy_type')
    .all();

  const projectsByStatus = db
    .prepare('SELECT status as label, COUNT(*) as value FROM projects GROUP BY status')
    .all();

  const complaintsByStatus = db
    .prepare('SELECT status as label, COUNT(*) as value FROM complaints GROUP BY status')
    .all();

  res.json({ users, energyByCategory, projectsByStatus, complaintsByStatus });
});

app.put('/api/admin/users/:id', requireAdmin, (req: AuthenticatedRequest, res) => {
  const id = Number(req.params.id);
  const active = req.body?.active !== undefined ? (req.body.active ? 1 : 0) : null;
  const role = req.body?.role ? String(req.body.role).toUpperCase() : null;

  if (id === req.authUser!.id && active === 0) {
    res.status(400).json({ error: 'You cannot deactivate your own active administrator session.' });
    return;
  }

  if (active !== null) {
    db.prepare('UPDATE users SET active = ? WHERE id = ?').run(active, id);
  }
  if (role && ['USER', 'ADMIN'].includes(role)) {
    db.prepare('UPDATE users SET role = ? WHERE id = ?').run(role, id);
  }
  res.json({ ok: true });
});

// ---------------- GEMINI AI GREEN ENERGY ADVISOR ----------------

app.post('/api/assistant', async (req, res) => {
  const question = String(req.body?.question ?? '').trim();
  const history = Array.isArray(req.body?.history) ? req.body.history : [];

  if (question.length < 2 || question.length > 1000) {
    res.status(400).json({ error: 'Please enter a question between 2 and 1000 characters.' });
    return;
  }

  try {
    const answer = await askEnergyAssistant(question, history);
    res.json({ answer });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to reach Green Energy Advisor.';
    const status = message.includes('GEMINI_API_KEY') ? 503 : 500;
    res.status(status).json({ error: message });
  }
});

// ---------------- SPRING BOOT PROJECT ZIP EXPORT ----------------

app.get('/api/export-spring-boot', async (_req, res) => {
  const springDir = path.resolve(process.cwd(), 'spring-boot-portal');
  if (!fs.existsSync(springDir)) {
    res.status(404).json({ error: 'Spring Boot project directory is not yet available.' });
    return;
  }

  try {
    const zip = new JSZip();
    const walk = (currentDir: string) => {
      const entries = fs.readdirSync(currentDir, { withFileTypes: true });
      for (const entry of entries) {
        const fullPath = path.resolve(currentDir, entry.name);
        if (!fullPath.startsWith(springDir + path.sep)) continue;
        const relPath = path.relative(springDir, fullPath);
        if (entry.isDirectory()) {
          walk(fullPath);
        } else {
          zip.file(relPath, fs.readFileSync(fullPath));
        }
      }
    };
    walk(springDir);

    const buffer = await zip.generateAsync({ type: 'nodebuffer' });
    res.setHeader('Content-Type', 'application/zip');
    res.setHeader(
      'Content-Disposition',
      'attachment; filename="community-renewable-energy-spring-boot.zip"'
    );
    res.send(buffer);
  } catch {
    res.status(500).json({ error: 'Failed to archive Spring Boot project files.' });
  }
});

// ---------------- VITE / STATIC SPA SERVING ----------------

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Community Renewable Energy Portal running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
