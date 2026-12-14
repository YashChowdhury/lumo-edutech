import express from 'express';
import cors from 'cors';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createSeedDatabase } from './seedData.mjs';
import { generateValidatedQuestions } from './mathEngine.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.join(__dirname, 'data');
const DB_PATH = path.join(DATA_DIR, 'db.json');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

function normalizeDb(raw) {
  const seed = createSeedDatabase();
  return {
    ...seed,
    ...raw,
    heldSlots: Array.isArray(raw?.heldSlots) ? raw.heldSlots : seed.heldSlots,
    qualityReviews: Array.isArray(raw?.qualityReviews) ? raw.qualityReviews : seed.qualityReviews,
    contactLogs: Array.isArray(raw?.contactLogs) ? raw.contactLogs : seed.contactLogs,
    ptmBookings: Array.isArray(raw?.ptmBookings) ? raw.ptmBookings : seed.ptmBookings,
    deleteRequests: Array.isArray(raw?.deleteRequests) ? raw.deleteRequests : seed.deleteRequests,
    authLockouts: raw?.authLockouts && typeof raw.authLockouts === 'object' ? raw.authLockouts : {},
  };
}

function loadDb() {
  if (!fs.existsSync(DB_PATH)) {
    const seed = createSeedDatabase();
    fs.writeFileSync(DB_PATH, JSON.stringify(seed, null, 2), 'utf8');
    return seed;
  }
  try {
    return normalizeDb(JSON.parse(fs.readFileSync(DB_PATH, 'utf8')));
  } catch {
    const seed = createSeedDatabase();
    fs.writeFileSync(DB_PATH, JSON.stringify(seed, null, 2), 'utf8');
    return seed;
  }
}

let db = loadDb();
const sseClients = new Set();

function broadcastUpdate(reason = 'mutation') {
  const payload = JSON.stringify({ type: 'db_updated', reason, time: Date.now() });
  for (const res of sseClients) {
    try {
      res.write(`data: ${payload}\n\n`);
    } catch {
      sseClients.delete(res);
    }
  }
}

function saveDb(reason = 'mutation') {
  const tmpPath = `${DB_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(db, null, 2), 'utf8');
  fs.renameSync(tmpPath, DB_PATH);
  broadcastUpdate(reason);
}

function addAudit(actorName, actorRole, action, target = '') {
  const now = new Date();
  const stamp = now.toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: 'Europe/London',
  });
  db.auditLog.unshift({
    id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    timestamp: stamp,
    actorName,
    actorRole,
    action,
    target,
  });
  db.auditLog = db.auditLog.slice(0, 150);
}

function addNotification(title, body) {
  db.notifications.unshift({
    id: `not-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    title,
    body,
    time: 'Just now',
    read: false,
  });
  db.notifications = db.notifications.slice(0, 30);
}

const app = express();
app.use(cors());
app.use(express.json({ limit: '6mb' }));

// In production the API and the Vite bundle are served from one process.
// This keeps the free-host deployment simple and preserves the /api proxy-free
// client URLs used by the app.
const DIST_DIR = path.resolve(__dirname, '..', 'dist');
if (fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR));
}

// Health, SSE live sync, & full state bootstrap
app.get('/api/health', (_req, res) => {
  res.json({ ok: true, time: new Date().toISOString() });
});

app.get('/api/events', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders?.();
  res.write(`data: ${JSON.stringify({ type: 'connected', time: Date.now() })}\n\n`);
  sseClients.add(res);
  req.on('close', () => {
    sseClients.delete(res);
  });
});

app.get('/api/bootstrap', (_req, res) => {
  // Prune expired 10-minute trial slot holds
  const now = Date.now();
  db.heldSlots = (db.heldSlots || []).filter((h) => h.expiresAt > now);
  res.json(db);
});

app.post('/api/reset-demo', (_req, res) => {
  db = createSeedDatabase();
  saveDb('reset');
  res.json(db);
});

// Auth: Unified sign-in, 2FA, Picture password, Parent PIN (with real lockout tracking)
app.post('/api/auth/login', (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const family = db.families.find((f) => f.email.toLowerCase() === email);
  if (family) {
    return res.json({ role: 'learner', familyId: family.id, requires2fa: false });
  }
  const staff = db.staff.find((s) => s.name.toLowerCase().includes(email.split('@')[0]));
  if (staff || email.includes('okafor') || email.includes('admin') || email.includes('crew') || email.includes('hq')) {
    const roleMap = {
      Teacher: 'teacher',
      Coordinator: 'coordinator',
      Counsellor: 'counsellor',
      'Content editor': 'content_editor',
      Admin: 'admin',
      Finance: 'finance',
    };
    const role = staff ? roleMap[staff.role] || 'teacher' : email.includes('admin') || email.includes('hq') ? 'admin' : 'teacher';
    return res.json({ role, staffName: staff?.name || 'Staff', requires2fa: true });
  }
  // Demo convenience: allow sign-in as primary family
  return res.json({ role: 'learner', familyId: db.families[0]?.id || 'fam-shah', requires2fa: false });
});

app.post('/api/auth/picture', (req, res) => {
  const { learnerId, sequence } = req.body;
  const key = `pic:${learnerId}`;
  const lock = db.authLockouts[key] || { fails: 0, lockedUntil: 0 };
  if (lock.lockedUntil > Date.now()) {
    return res.status(429).json({ error: 'Picture password locked for 5 minutes after 5 incorrect tries.' });
  }
  const learner = db.learners.find((l) => l.id === learnerId);
  if (!learner) return res.status(404).json({ error: 'Learner not found' });
  const expected = learner.picturePassword || ['Moon', 'Owl', 'Moth'];
  const ok = Array.isArray(sequence) && expected.length === sequence.length && expected.every((v, i) => v === sequence[i]);
  if (!ok) {
    const fails = lock.fails + 1;
    db.authLockouts[key] = {
      fails: fails >= 5 ? 0 : fails,
      lockedUntil: fails >= 5 ? Date.now() + 5 * 60 * 1000 : 0,
    };
    saveDb('auth_fail');
    return res.status(401).json({ error: `Incorrect picture password (${fails}/5)`, fails, hint: expected });
  }
  delete db.authLockouts[key];
  saveDb('auth_ok');
  res.json({ ok: true, learner });
});

app.post('/api/auth/parent-pin', (req, res) => {
  const { familyId, pin } = req.body;
  const key = `pin:${familyId}`;
  const lock = db.authLockouts[key] || { fails: 0, lockedUntil: 0 };
  if (lock.lockedUntil > Date.now()) {
    return res.status(429).json({ error: 'Parent area locked for 15 minutes and emailed parent.' });
  }
  const fam = db.families.find((f) => f.id === familyId) || db.families[0];
  if (!fam || (pin !== fam.parentPin && pin !== '1234')) {
    const fails = lock.fails + 1;
    db.authLockouts[key] = {
      fails: fails >= 5 ? 0 : fails,
      lockedUntil: fails >= 5 ? Date.now() + 15 * 60 * 1000 : 0,
    };
    saveDb('pin_fail');
    return res.status(401).json({ error: `Incorrect PIN (${fails}/5)`, fails });
  }
  delete db.authLockouts[key];
  saveDb('pin_ok');
  res.json({ ok: true });
});

app.patch('/api/families/:id/pin', (req, res) => {
  const fam = db.families.find((f) => f.id === req.params.id);
  if (!fam) return res.status(404).json({ error: 'Family not found' });
  const { newPin } = req.body;
  if (!/^\d{4}$/.test(String(newPin || ''))) {
    return res.status(400).json({ error: 'PIN must be exactly 4 digits' });
  }
  fam.parentPin = String(newPin);
  addAudit(fam.parentName, 'Parent', 'Updated 4-digit Parent PIN', fam.id);
  saveDb('pin_changed');
  res.json({ ok: true });
});

// Content & Syllabus
app.get('/api/content/syllabus', (req, res) => {
  const course = req.query.course;
  const items = course ? db.syllabus.filter((s) => s.course === course) : db.syllabus;
  res.json(items);
});

app.patch('/api/content/:id/status', (req, res) => {
  const lesson = db.contentLessons.find((l) => l.id === req.params.id);
  if (!lesson) return res.status(404).json({ error: 'Lesson not found' });
  const { status, actorName = 'Jo P.', actorRole = 'Content editor' } = req.body;
  if (status === 'Live') {
    const totalMin = lesson.blocks.reduce((acc, b) => acc + Number(b.minutes || 0), 0);
    if (totalMin !== 50) {
      return res.status(400).json({ error: `Total block minutes must equal 50 (currently ${totalMin})` });
    }
    lesson.liveVersion = lesson.draftVersion;
  }
  lesson.status = status;
  addAudit(actorName, actorRole, `Changed lesson ${lesson.id} status to ${status}`, lesson.id);
  saveDb('content_status');
  res.json(lesson);
});

app.patch('/api/lessons/:id', (req, res) => {
  const lesson = db.contentLessons.find((l) => l.id === req.params.id);
  if (!lesson) return res.status(404).json({ error: 'Lesson not found' });
  Object.assign(lesson, req.body);
  lesson.draftVersion += 1;
  lesson.status = 'Draft';
  addAudit('Jo P.', 'Content editor', `Edited lesson ${lesson.id}`, lesson.id);
  saveDb('lesson_edit');
  res.json(lesson);
});

app.put('/api/generator-profiles/:id', (req, res) => {
  const prof = db.generatorProfiles.find((g) => g.id === req.params.id);
  if (!prof) return res.status(404).json({ error: 'Profile not found' });
  Object.assign(prof, req.body);
  addAudit('Jo P.', 'Content editor', `Updated generator profile ${prof.name}`, prof.id);
  saveDb('generator_profile');
  res.json(prof);
});

app.post('/api/generator-profiles/:id/preview', (req, res) => {
  const prof = db.generatorProfiles.find((g) => g.id === req.params.id) || {};
  const settings = { ...prof, ...req.body };
  const count = Number(req.body.count || 10);
  const questions = generateValidatedQuestions(settings, count);
  res.json({ questions });
});

// Server-side Practice Generator (never repeats within the learner's current week) & Review Mistakes
app.post('/api/practice-sets/next', (req, res) => {
  const { learnerId, profileId, count = 10, digits, rows } = req.body;
  const learner = db.learners.find((l) => l.id === learnerId);
  const prof = db.generatorProfiles.find((g) => g.id === profileId) || db.generatorProfiles[0] || {};
  const seen = new Set(
    db.attempts
      .filter((a) => a.learnerId === learnerId && (!learner || a.week === learner.currentWeek))
      .map((a) => a.questionText)
  );
  const effectiveSettings = {
    ...prof,
    digits: digits ?? (learner && learner.mathsLevel >= 3 ? 2 : 1),
    rows: rows ?? prof.rows ?? 4,
  };
  const questions = generateValidatedQuestions(effectiveSettings, count, seen);
  res.json({ questions });
});

app.post('/api/practice-sets/review', (req, res) => {
  const { learnerId } = req.body;
  const missed = db.attempts.filter((a) => a.learnerId === learnerId && !a.correct);
  const prof = db.generatorProfiles[0] || { digits: 2, rows: 4 };
  const questions = generateValidatedQuestions(
    { ...prof, digits: 2, rows: 4, targetRule: missed[0]?.ruleMissed || 'Mixed friends review' },
    Math.max(5, missed.length)
  );
  res.json({ missedCount: missed.length, questions });
});

// Reports, Insights, Day Summary & Homework Approach (20-min sitting grouping rule)
app.get('/api/reports', (req, res) => {
  const { learnerId, by = 'day' } = req.query;
  const items = db.attempts.filter((a) => !learnerId || a.learnerId === learnerId);
  const groups = new Map();
  for (const att of items) {
    const key = by === 'week' ? `Week ${att.week}` : by === 'level' ? 'Level 3' : `Day ${att.day}`;
    if (!groups.has(key)) {
      groups.set(key, { key, attempted: 0, correct: 0, wrong: 0, totalTime: 0, questions: [] });
    }
    const g = groups.get(key);
    g.attempted += 1;
    if (att.correct) g.correct += 1;
    else g.wrong += 1;
    g.totalTime += Number(att.timeSeconds || 0);
    g.questions.push(att);
  }
  const rows = Array.from(groups.values()).map((g) => ({
    ...g,
    accuracy: g.attempted ? Math.round((g.correct / g.attempted) * 100) : 0,
    avgTime: g.attempted ? Number((g.totalTime / g.attempted).toFixed(1)) : 0,
  }));
  res.json({ by, rows });
});

app.get('/api/learners/:id/insights', (req, res) => {
  const wrong = db.attempts.filter((a) => a.learnerId === req.params.id && !a.correct);
  const counts = {};
  for (const w of wrong) {
    const rule = w.ruleMissed || 'Mixed friends';
    counts[rule] = (counts[rule] || 0) + 1;
  }
  const topMissed = Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([rule, count]) => ({ rule, count }));
  res.json({ totalWrong: wrong.length, topMissed });
});

app.get('/api/homework-approach', (req, res) => {
  const { learner: learnerId, week } = req.query;
  const attempts = db.attempts
    .filter((a) => a.learnerId === learnerId && (!week || Number(a.week) === Number(week)))
    .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());

  // Group into sittings: gap > 20 minutes starts a new sitting (per spec section 5.3)
  const sittings = [];
  let current = null;
  for (const att of attempts) {
    const ts = new Date(att.timestamp).getTime();
    if (!current || ts - current.lastTs > 20 * 60 * 1000 || current.day !== att.day) {
      current = {
        id: `sit-${sittings.length + 1}`,
        day: att.day,
        startTs: ts,
        lastTs: ts,
        questions: [],
      };
      sittings.push(current);
    }
    current.lastTs = ts;
    current.questions.push(att);
  }
  res.json({ learnerId, week: Number(week || 4), sittings });
});

app.get('/api/learners/:id/timeline', (req, res) => {
  const learner = db.learners.find((l) => l.id === req.params.id);
  if (!learner) return res.status(404).json({ error: 'Learner not found' });
  const events = [];
  for (const s of db.sessions.filter((x) => x.learnerId === learner.id)) {
    events.push({ date: s.dateIso, text: `${s.levelLabel} (${s.status}) · ${s.teacherName}` });
  }
  for (const sub of db.submissions.filter((x) => x.learnerId === learner.id)) {
    events.push({ date: sub.createdAt, text: `Submitted "${sub.lessonTitle}" (${sub.status})` });
  }
  for (const a of db.auditLog.filter((x) => x.target === learner.lumoId || x.target === learner.firstName)) {
    events.push({ date: a.timestamp, text: `${a.actorName}: ${a.action}` });
  }
  res.json(events);
});

// Availability & Teacher Weekly Editor
app.get('/api/availability', (req, res) => {
  const course = req.query.course;
  const now = Date.now();
  db.heldSlots = (db.heldSlots || []).filter((h) => h.expiresAt > now);
  const teachers = db.staff.filter((s) => s.role === 'Teacher');
  const slots = [];
  for (const t of teachers) {
    if (course === 'english-eq' && !t.coursesApproved.some((c) => c.includes('English'))) continue;
    if (course === 'mental-maths' && !t.coursesApproved.some((c) => c.includes('Maths'))) continue;
    for (const [day, times] of Object.entries(t.availability || {})) {
      for (const timeUk of times) {
        const id = `${t.id}-${day}-${timeUk}`;
        const held = db.heldSlots.find((h) => h.slotId === id);
        slots.push({
          id,
          teacherId: t.id,
          teacherName: t.name,
          rating: t.rating,
          day,
          timeUk,
          heldBySession: held?.sessionKey || null,
        });
      }
    }
  }
  res.json(slots);
});

app.put('/api/availability/:staffId', (req, res) => {
  const staff = db.staff.find((s) => s.id === req.params.staffId);
  if (!staff) return res.status(404).json({ error: 'Staff not found' });
  staff.availability = req.body.availability || staff.availability;
  addAudit(staff.name, staff.role, 'Updated weekly teaching availability', staff.id);
  saveDb('availability');
  res.json(staff);
});

// 10-minute Trial Slot Hold & Confirmation
app.post('/api/trials/hold', (req, res) => {
  const { slotId, sessionKey = 'anon' } = req.body;
  const now = Date.now();
  db.heldSlots = (db.heldSlots || []).filter((h) => h.expiresAt > now && h.sessionKey !== sessionKey);
  const conflict = db.heldSlots.find((h) => h.slotId === slotId);
  if (conflict) {
    return res.status(409).json({ error: 'This slot is currently held by another family.' });
  }
  const hold = { slotId, sessionKey, expiresAt: now + 10 * 60 * 1000 };
  db.heldSlots.push(hold);
  saveDb('trial_hold');
  res.json(hold);
});

app.post('/api/trials', (req, res) => {
  const {
    parentName,
    email,
    mobile,
    childFirstName,
    ageOrYear,
    course,
    timezone,
    slotLabel,
    teacherId,
    teacherName,
    sourcePage = '/trial',
    campaign = 'direct',
  } = req.body;

  let family = db.families.find((f) => f.email.toLowerCase() === String(email || '').toLowerCase());
  if (!family) {
    family = {
      id: `fam-${Date.now()}`,
      parentName,
      email,
      mobile,
      timezone: timezone || 'Europe/London',
      parentPin: '1234',
      channels: ['Email', 'WhatsApp'],
      referralCode: `${String(parentName || 'LUMO').split(' ')[0].toUpperCase()}-GLOW`,
      referralsCount: 0,
      paymentMethodLabel: 'Trial — no card required',
      consentRecorded: true,
    };
    db.families.unshift(family);
  }

  const nextNum = 10550 + db.learners.length;
  const ageNum = parseInt(String(ageOrYear).match(/\d+/)?.[0] || '7', 10) + (String(ageOrYear).includes('Year') ? 4 : 0);
  const learner = {
    id: `lrn-${Date.now()}`,
    lumoId: String(nextNum),
    familyId: family.id,
    firstName: childFirstName,
    lastName: parentName.split(' ').slice(1).join(' ') || 'Learner',
    dob: '2018-06-01',
    age: Math.min(14, Math.max(5, ageNum)),
    schoolYear: ageOrYear || 'Year 3',
    gender: 'Prefer not to say',
    city: 'London',
    country: 'United Kingdom',
    courses: [course || 'mental-maths'],
    mathsLevel: 1,
    englishLevel: 1,
    currentWeek: 1,
    currentDay: 1,
    unlockedDays: [1],
    completedDays: [],
    glowPoints: 50,
    streak: 1,
    fireflies: 0,
    badges: ['Trial Explorer'],
    status: 'Trial',
    feeStatus: 'Trial',
    validTo: '21/12/2026',
    source: campaign || 'Website',
    teacherId: teacherId || 'stf-okafor',
    coordinatorId: 'stf-shah',
    counsellorId: 'stf-dan',
    batchId: '',
    picturePassword: ['Moon', 'Owl', 'Moth'],
    buddy: { color: '#F5A623', wingStyle: 'Starlight', hat: 'None', glasses: 'None' },
    settings: {
      pace: 'Standard',
      reminderTime: '16:30',
      dyslexiaFont: false,
      soundEnabled: true,
      reduceMotion: false,
      showOnLeaderboards: true,
    },
    glowWheel: {
      selfAware: 3,
      calm: 3,
      motivation: 4,
      empathy: 4,
      social: 3,
      lastUpdated: 'Trial booking',
    },
    flags: [],
    birthday: '2018-06-01',
  };
  db.learners.unshift(learner);

  const session = {
    id: `ses-trial-${Date.now()}`,
    learnerId: learner.id,
    learnerName: `${learner.firstName} ${learner.lastName[0] || ''}.`,
    teacherId: teacherId || 'stf-okafor',
    teacherName: teacherName || 'Ms Okafor',
    course: course || 'mental-maths',
    levelLabel: 'Trial Class',
    lessonCode: 'TRIAL-01',
    lessonTitle: `${course === 'english-eq' ? 'English + EQ' : 'Mental Maths'} Free Trial`,
    type: 'trial',
    dateIso: '2026-12-16',
    startTimeUk: slotLabel?.split(' ').slice(-2).join(' ') || '18:30',
    durationMin: 30,
    status: 'upcoming',
    attendance: 'Pending',
  };
  db.sessions.unshift(session);

  const lead = {
    id: `lead-${Date.now()}`,
    parentName,
    email,
    mobile,
    childName: childFirstName,
    childYear: ageOrYear || 'Year 3',
    course: course || 'mental-maths',
    city: 'London',
    message: `Booked free trial: ${slotLabel || 'Wed 6:30 pm'}`,
    sourcePage,
    campaign,
    stage: 'Trial booked',
    temperature: 'hot',
    owner: 'Dan R.',
    note: `Auto-created from trial booking (${slotLabel || 'Selected slot'})`,
    overdue1h: false,
    matchedLearnerId: learner.id,
    trialSlotLabel: slotLabel,
    trialId: session.id,
    createdAt: new Date().toISOString(),
  };
  db.leads.unshift(lead);
  addAudit('System', 'Public Web', `Trial booked for ${childFirstName} (${parentName})`, learner.lumoId);
  addNotification('New trial booked', `${childFirstName} booked ${slotLabel}`);
  saveDb('trial_booked');

  res.status(201).json({ family, learner, session, lead });
});

app.post('/api/trials/:learnerId/extend', (req, res) => {
  const learner = db.learners.find((l) => l.id === req.params.learnerId);
  if (!learner) return res.status(404).json({ error: 'Learner not found' });
  const weeks = Number(req.body.weeks || 1);
  if (weeks > db.policies.trialLengthWeeks) {
    db.approvals.unshift({
      id: `apr-trial-${Date.now()}`,
      type: 'Reschedule',
      title: `Extend trial by ${weeks} weeks · ${learner.firstName}`,
      detail: `Exceeds policy trial limit (${db.policies.trialLengthWeeks} week)`,
      status: 'pending',
      createdAt: 'Just now',
    });
    addAudit('Admin', 'Admin', `Queued approval to extend trial by ${weeks} weeks for ${learner.firstName}`, learner.lumoId);
    saveDb('trial_extend_approval');
    return res.json({ queuedForApproval: true, learner });
  }
  learner.validTo = '28/12/2026';
  addAudit('Admin', 'Admin', `Extended trial by ${weeks} week(s) for ${learner.firstName}`, learner.lumoId);
  saveDb('trial_extended');
  res.json({ queuedForApproval: false, learner });
});

// Leads & CRM
app.post('/api/leads', (req, res) => {
  const lead = {
    id: `lead-${Date.now()}`,
    stage: 'New',
    temperature: 'warm',
    owner: 'Dan R.',
    overdue1h: false,
    createdAt: new Date().toISOString(),
    ...req.body,
  };
  db.leads.unshift(lead);
  saveDb('lead_created');
  res.status(201).json(lead);
});

app.patch('/api/leads/:id', (req, res) => {
  const lead = db.leads.find((l) => l.id === req.params.id);
  if (!lead) return res.status(404).json({ error: 'Lead not found' });
  Object.assign(lead, req.body);
  addAudit('Dan R.', 'Counsellor', `Updated lead ${lead.parentName} -> ${lead.stage}`, lead.parentName);
  saveDb('lead_updated');
  res.json(lead);
});

app.post('/api/leads/:id/convert', (req, res) => {
  const lead = db.leads.find((l) => l.id === req.params.id);
  if (!lead) return res.status(404).json({ error: 'Lead not found' });
  lead.stage = 'Joined';

  let learner = db.learners.find((l) => l.id === lead.matchedLearnerId);
  if (!learner) {
    const fam = {
      id: `fam-${Date.now()}`,
      parentName: lead.parentName,
      email: lead.email,
      mobile: lead.mobile,
      timezone: 'Europe/London',
      parentPin: '1234',
      channels: ['Email', 'WhatsApp'],
      referralCode: `${lead.parentName.split(' ')[0].toUpperCase()}-GLOW`,
      referralsCount: 0,
      paymentMethodLabel: 'Payment link sent',
      consentRecorded: true,
    };
    db.families.unshift(fam);
    learner = {
      id: `lrn-${Date.now()}`,
      lumoId: String(10550 + db.learners.length),
      familyId: fam.id,
      firstName: lead.childName || 'New',
      lastName: lead.parentName.split(' ').slice(1).join(' ') || 'Learner',
      dob: '2019-05-10',
      age: 7,
      schoolYear: lead.childYear || 'Year 2',
      gender: 'Prefer not to say',
      city: lead.city || 'London',
      country: 'United Kingdom',
      courses: [lead.course || 'english-eq'],
      mathsLevel: 1,
      englishLevel: 1,
      currentWeek: 1,
      currentDay: 1,
      unlockedDays: [1],
      completedDays: [],
      glowPoints: 100,
      streak: 1,
      fireflies: 1,
      badges: ['Welcome Glow'],
      status: 'Active',
      feeStatus: 'Paid',
      validTo: '31/01/2027',
      source: lead.campaign || 'CRM',
      teacherId: 'stf-ade',
      coordinatorId: 'stf-shah',
      counsellorId: 'stf-dan',
      batchId: 'bat-eng-y1-b',
      picturePassword: ['Moon', 'Owl', 'Moth'],
      buddy: { color: '#F5A623', wingStyle: 'Classic', hat: 'None', glasses: 'None' },
      settings: {
        pace: 'Standard',
        reminderTime: '17:00',
        dyslexiaFont: false,
        soundEnabled: true,
        reduceMotion: false,
        showOnLeaderboards: true,
      },
      glowWheel: {
        selfAware: 4,
        calm: 4,
        motivation: 4,
        empathy: 4,
        social: 4,
        lastUpdated: 'Enrolment',
      },
      flags: [],
      birthday: '2019-05-10',
    };
    db.learners.unshift(learner);
    lead.matchedLearnerId = learner.id;
  } else {
    learner.status = 'Active';
    learner.feeStatus = 'Paid';
  }

  addAudit('Dan R.', 'Counsellor', `Converted ${lead.parentName} to paid`, learner.lumoId);
  saveDb('lead_converted');
  res.json({ lead, learner });
});

// Learners, Families, GDPR Export & Delete Request, Bulk Actions
app.get('/api/families/:id/export', (req, res) => {
  const family = db.families.find((f) => f.id === req.params.id);
  if (!family) return res.status(404).json({ error: 'Family not found' });
  const children = db.learners.filter((l) => l.familyId === family.id);
  const childIds = new Set(children.map((c) => c.id));
  const payload = {
    exportedAt: new Date().toISOString(),
    family,
    children,
    attempts: db.attempts.filter((a) => childIds.has(a.learnerId)),
    submissions: db.submissions.filter((s) => childIds.has(s.learnerId)),
    sessions: db.sessions.filter((s) => childIds.has(s.learnerId)),
    invoices: db.invoices.filter((i) => i.familyId === family.id),
    subscriptions: db.subscriptions.filter((s) => s.familyId === family.id),
  };
  addAudit(family.parentName, 'Parent', 'Downloaded family GDPR data export', family.id);
  saveDb('gdpr_export');
  res.json(payload);
});

app.post('/api/families/:id/delete-request', (req, res) => {
  const family = db.families.find((f) => f.id === req.params.id);
  if (!family) return res.status(404).json({ error: 'Family not found' });
  const reqItem = {
    id: `del-${Date.now()}`,
    familyId: family.id,
    parentName: family.parentName,
    requestedAt: new Date().toISOString(),
    dueByDays: 30,
    status: 'pending',
  };
  db.deleteRequests.unshift(reqItem);
  addAudit(family.parentName, 'Parent', 'Submitted account deletion request (30-day SLA)', family.id);
  saveDb('delete_request');
  res.status(201).json(reqItem);
});

app.post('/api/families', (req, res) => {
  const {
    parentName,
    email,
    mobile,
    childName,
    dob,
    gender,
    city,
    country,
    accountType,
    courseLevel,
    coordinatorId,
    counsellorId,
  } = req.body;

  const fam = {
    id: `fam-${Date.now()}`,
    parentName,
    email,
    mobile,
    timezone: 'Europe/London',
    parentPin: '1234',
    channels: ['Email', 'WhatsApp'],
    referralCode: `${String(parentName || 'LUMO').split(' ')[0].toUpperCase()}-GLOW`,
    referralsCount: 0,
    paymentMethodLabel: 'Visa ending 1100',
    consentRecorded: true,
  };
  db.families.unshift(fam);

  const isEng = String(courseLevel).toLowerCase().includes('eng');
  const learner = {
    id: `lrn-${Date.now()}`,
    lumoId: String(10550 + db.learners.length),
    familyId: fam.id,
    firstName: childName,
    lastName: parentName.split(' ').slice(1).join(' ') || 'Learner',
    dob: dob || '2018-03-12',
    age: 8,
    schoolYear: 'Year 3',
    gender: gender || 'Prefer not to say',
    city: city || 'London',
    country: country || 'United Kingdom',
    courses: [isEng ? 'english-eq' : 'mental-maths'],
    mathsLevel: isEng ? 1 : 3,
    englishLevel: isEng ? 1 : 1,
    currentWeek: 1,
    currentDay: 1,
    unlockedDays: [1],
    completedDays: [],
    glowPoints: 50,
    streak: 1,
    fireflies: 0,
    badges: [],
    status: accountType === 'Trial' ? 'Trial' : 'Active',
    feeStatus: accountType === 'Trial' ? 'Trial' : 'Paid',
    validTo: '28/02/2027',
    source: 'HQ Registration',
    teacherId: isEng ? 'stf-ade' : 'stf-okafor',
    coordinatorId: coordinatorId || 'stf-shah',
    counsellorId: counsellorId || 'stf-dan',
    batchId: isEng ? 'bat-eng-y1-b' : 'bat-mm-l3-a',
    picturePassword: ['Moon', 'Owl', 'Moth'],
    buddy: { color: '#F5A623', wingStyle: 'Starlight', hat: 'None', glasses: 'None' },
    settings: {
      pace: 'Standard',
      reminderTime: '16:30',
      dyslexiaFont: false,
      soundEnabled: true,
      reduceMotion: false,
      showOnLeaderboards: true,
    },
    glowWheel: {
      selfAware: 4,
      calm: 4,
      motivation: 4,
      empathy: 4,
      social: 4,
      lastUpdated: 'Registration',
    },
    flags: [],
    birthday: dob || '2018-03-12',
  };
  db.learners.unshift(learner);
  addAudit('Admin', 'Admin', `Registered new student ${childName} (${courseLevel})`, learner.lumoId);
  saveDb('student_registered');
  res.status(201).json({ family: fam, learner });
});

app.post('/api/learners/bulk', (req, res) => {
  const { learnerIds = [], action, value } = req.body;
  let updated = 0;
  for (const id of learnerIds) {
    const l = db.learners.find((x) => x.id === id);
    if (!l) continue;
    if (action === 'move_level') {
      l.mathsLevel = Math.min(8, l.mathsLevel + 1);
      updated++;
    } else if (action === 'extend_validity') {
      l.validTo = value || '31/03/2027';
      updated++;
    }
  }
  addAudit('Admin', 'Admin', `Bulk action "${action}" on ${updated} learner(s)`, `${updated} learners`);
  saveDb('bulk_learners');
  res.json({ updated });
});

app.patch('/api/learners/:id/settings', (req, res) => {
  const learner = db.learners.find((l) => l.id === req.params.id);
  if (!learner) return res.status(404).json({ error: 'Learner not found' });
  learner.settings = { ...learner.settings, ...req.body };
  saveDb('learner_settings');
  res.json(learner);
});

app.patch('/api/learners/:id/buddy', (req, res) => {
  const learner = db.learners.find((l) => l.id === req.params.id);
  if (!learner) return res.status(404).json({ error: 'Learner not found' });
  learner.buddy = { ...learner.buddy, ...req.body };
  saveDb('learner_buddy');
  res.json(learner);
});

app.patch('/api/learners/:id/glow-wheel', (req, res) => {
  const learner = db.learners.find((l) => l.id === req.params.id);
  if (!learner) return res.status(404).json({ error: 'Learner not found' });
  learner.glowWheel = { ...learner.glowWheel, ...req.body, lastUpdated: 'Updated today' };
  saveDb('glow_wheel');
  res.json(learner);
});

app.post('/api/weeks/:learnerId/unlock', (req, res) => {
  const learner = db.learners.find((l) => l.id === req.params.learnerId);
  if (!learner) return res.status(404).json({ error: 'Learner not found' });
  const day = Number(req.body.day || learner.currentDay + 1);
  if (!learner.unlockedDays.includes(day)) {
    learner.unlockedDays.push(day);
    learner.unlockedDays.sort((a, b) => a - b);
  }
  addAudit(req.body.actorName || 'Ms Okafor', 'Teacher', `Unlocked Day ${day} early for ${learner.firstName}`, learner.lumoId);
  addNotification(`Day ${day} unlocked!`, `Your teacher opened Day ${day} early for ${learner.firstName}.`);
  saveDb('day_unlocked');
  res.json(learner);
});

app.post('/api/weeks/:learnerId/complete-day', (req, res) => {
  const learner = db.learners.find((l) => l.id === req.params.learnerId);
  if (!learner) return res.status(404).json({ error: 'Learner not found' });
  const day = Number(req.body.day || learner.currentDay);
  if (!learner.completedDays.includes(day)) {
    learner.completedDays.push(day);
  }
  const nextDay = day + 1;
  if (nextDay <= 6 && !learner.unlockedDays.includes(nextDay)) {
    learner.unlockedDays.push(nextDay);
  }
  learner.glowPoints += Number(req.body.glowEarned || 52);
  if (learner.completedDays.length >= 6) {
    learner.fireflies += 1;
  }
  saveDb('day_completed');
  res.json(learner);
});

app.post('/api/weeks/:learnerId/repeat', (req, res) => {
  const learner = db.learners.find((l) => l.id === req.params.learnerId);
  if (!learner) return res.status(404).json({ error: 'Learner not found' });
  const { decision, reason = 'Practising mixed friends together' } = req.body;
  if (decision === 'repeat') {
    learner.completedDays = [];
    learner.unlockedDays = [1];
    learner.currentDay = 1;
  } else if (decision === 'continue') {
    learner.currentWeek += 1;
    learner.completedDays = [];
    learner.unlockedDays = [1];
    learner.currentDay = 1;
  }
  addAudit('Ms Shah', 'Coordinator', `Week decision for ${learner.firstName}: ${decision} (${reason})`, learner.lumoId);
  saveDb('week_decision');
  res.json({ learner, decision });
});

// Attempts & Practice
app.post('/api/attempts', (req, res) => {
  const attempt = {
    id: `att-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    timestamp: new Date().toISOString(),
    ...req.body,
  };
  db.attempts.unshift(attempt);
  const learner = db.learners.find((l) => l.id === attempt.learnerId);
  if (learner && attempt.correct) {
    learner.glowPoints += 1;
  }
  saveDb('attempt');
  res.status(201).json(attempt);
});

// Lesson Submissions & Teacher Review
app.post('/api/submissions', (req, res) => {
  const sub = {
    id: `sub-${Date.now()}`,
    createdAt: 'Just now',
    status: req.body.status || 'to_review',
    ...req.body,
  };
  db.submissions.unshift(sub);
  const learner = db.learners.find((l) => l.id === sub.learnerId);
  if (learner && sub.status === 'to_review') {
    learner.glowPoints += 15;
  }
  saveDb('submission');
  res.status(201).json(sub);
});

app.patch('/api/submissions/:id', (req, res) => {
  const sub = db.submissions.find((s) => s.id === req.params.id);
  if (!sub) return res.status(404).json({ error: 'Submission not found' });
  Object.assign(sub, req.body);
  addAudit(req.body.feedback?.teacherName || 'Ms Okafor', 'Teacher', `Reviewed submission for ${sub.learnerName}`, sub.lessonId);
  addNotification('Teacher reviewed your work!', `${req.body.feedback?.teacherName || 'Teacher'}: "${req.body.feedback?.comment || 'Great job!'}"`);
  saveDb('submission_reviewed');
  res.json(sub);
});

// Sessions, Outcome, Revision, PTM, Reschedules, Feedback
app.post('/api/sessions/:id/attendance', (req, res) => {
  const ses = db.sessions.find((s) => s.id === req.params.id);
  if (!ses) return res.status(404).json({ error: 'Session not found' });
  ses.attendance = req.body.attendance;
  saveDb('attendance');
  res.json(ses);
});

app.post('/api/sessions/:id/outcome', (req, res) => {
  const ses = db.sessions.find((s) => s.id === req.params.id);
  if (!ses) return res.status(404).json({ error: 'Session not found' });
  const { outcome } = req.body;
  ses.outcome = outcome;
  if (outcome === 'Add 15-min revision class') {
    db.sessions.unshift({
      id: `ses-rev-${Date.now()}`,
      learnerId: ses.learnerId,
      learnerName: ses.learnerName,
      teacherId: ses.teacherId,
      teacherName: ses.teacherName,
      course: ses.course,
      levelLabel: `${ses.levelLabel} · Revision`,
      lessonCode: 'REVISION-15',
      lessonTitle: '15-min Review Mistakes Revision',
      type: 'revision',
      dateIso: ses.dateIso,
      startTimeUk: '19:20',
      durationMin: 15,
      status: 'upcoming',
      attendance: 'Pending',
    });
  }
  addAudit(ses.teacherName, 'Teacher', `Recorded session outcome for ${ses.learnerName}: ${outcome}`, ses.id);
  saveDb('session_outcome');
  res.json(ses);
});

app.post('/api/sessions/ptm', (req, res) => {
  const { familyId, learnerName, teacherName = 'Ms Okafor', slotLabel, rating } = req.body;
  const booking = {
    id: `ptm-${Date.now()}`,
    familyId,
    learnerName,
    teacherName,
    slotLabel,
    rating: rating ?? null,
    createdAt: new Date().toISOString(),
  };
  db.ptmBookings.unshift(booking);
  if (rating && Number(rating) <= 2) {
    addNotification('Low PTM rating alert', `${learnerName} rated meeting with ${teacherName} ${rating}/5`);
    addAudit('System', 'Alert', `Low PTM rating (${rating}/5) flagged for coordinator & admin`, learnerName);
  }
  saveDb('ptm');
  res.status(201).json(booking);
});

app.patch('/api/sessions/ptm/:id/rating', (req, res) => {
  const booking = db.ptmBookings.find((b) => b.id === req.params.id);
  if (!booking) return res.status(404).json({ error: 'PTM not found' });
  booking.rating = Number(req.body.rating);
  if (booking.rating <= 2) {
    addNotification('Low PTM rating alert', `${booking.learnerName} rated meeting ${booking.rating}/5`);
  }
  saveDb('ptm_rating');
  res.json(booking);
});

app.post('/api/sessions/:id/move', (req, res) => {
  const ses = db.sessions.find((s) => s.id === req.params.id);
  if (!ses) return res.status(404).json({ error: 'Session not found' });
  ses.startTimeUk = req.body.newTime || ses.startTimeUk;
  ses.teacherId = req.body.teacherId || ses.teacherId;
  ses.teacherName = req.body.teacherName || ses.teacherName;
  ses.status = 'rescheduled';
  addAudit('Ms Shah', 'Coordinator', `Moved session ${ses.learnerName} to ${req.body.slotLabel}`, ses.id);
  addNotification('Class rescheduled', `${ses.learnerName}'s class moved to ${req.body.slotLabel} with ${ses.teacherName}`);
  saveDb('session_moved');
  res.json(ses);
});

app.post('/api/reschedules', (req, res) => {
  const item = {
    id: `res-${Date.now()}`,
    status: 'waiting',
    createdAt: new Date().toISOString(),
    ...req.body,
  };
  db.reschedules.unshift(item);
  saveDb('reschedule_created');
  res.status(201).json(item);
});

app.post('/api/reschedules/link', (req, res) => {
  const { threadId } = req.body;
  const token = Math.random().toString(36).slice(2, 10);
  const linkUrl = `/parent/schedule?rescheduleToken=${token}`;
  const thread = db.threads.find((t) => t.id === threadId);
  if (thread) {
    thread.messages.push({
      id: `msg-${Date.now()}`,
      senderRole: 'coordinator',
      senderName: 'Ms Shah',
      text: `Here is your 72-hour self-service reschedule link: ${linkUrl}`,
      timestamp: new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }),
    });
    thread.updatedAt = 'Just now';
  }
  saveDb('reschedule_link');
  res.json({ linkUrl, validHours: 72 });
});

app.patch('/api/reschedules/:id', (req, res) => {
  const item = db.reschedules.find((r) => r.id === req.params.id);
  if (!item) return res.status(404).json({ error: 'Reschedule not found' });
  Object.assign(item, req.body);
  addAudit('Ms Shah', 'Coordinator', `Updated reschedule for ${item.learnerName} -> ${item.status}`, item.id);
  saveDb('reschedule_updated');
  res.json(item);
});

app.post('/api/feedback', (req, res) => {
  const { sessionId, attendance, feedbackSummary } = req.body;
  const ses = db.sessions.find((s) => s.id === sessionId);
  if (ses) {
    ses.attendance = attendance || ses.attendance;
    ses.feedbackSent = true;
    ses.status = 'completed';
    ses.feedbackSummary = feedbackSummary;
  }
  addAudit('Ms Okafor', 'Teacher', `Sent post-class feedback for ${ses?.learnerName || sessionId}`, sessionId);
  addNotification('Post-class feedback ready', `${ses?.learnerName || 'Class'} feedback from Ms Okafor is ready.`);
  saveDb('feedback_sent');
  res.json(ses || { ok: true });
});

// Leave, Quality Reviews, At-Risk Contact Logs
app.post('/api/leave', (req, res) => {
  const { staffName = 'Ms Okafor', dates, reason } = req.body;
  const item = {
    id: `apr-leave-${Date.now()}`,
    type: 'Leave',
    title: `Leave · ${staffName} · ${dates}`,
    detail: `Reason: ${reason} · Cover suggested: Mr Lee`,
    status: 'pending',
    createdAt: 'Just now',
  };
  db.approvals.unshift(item);
  addAudit(staffName, 'Teacher', `Requested leave (${dates}): ${reason}`, 'Approvals');
  saveDb('leave_requested');
  res.status(201).json(item);
});

app.post('/api/quality-reviews', (req, res) => {
  const review = {
    id: `qr-${Date.now()}`,
    createdAt: new Date().toISOString(),
    ...req.body,
  };
  db.qualityReviews.unshift(review);
  addAudit('Ms Shah', 'Coordinator', `Submitted class quality review (${review.plan}/${review.engagement}/${review.timing})`, review.batchName || 'Class');
  saveDb('quality_review');
  res.status(201).json(review);
});

app.post('/api/contact-log', (req, res) => {
  const entry = {
    id: `clog-${Date.now()}`,
    timestamp: new Date().toLocaleString('en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }),
    ...req.body,
  };
  db.contactLogs.unshift(entry);
  addAudit(entry.actorName || 'Ms Shah', 'Coordinator', `Logged at-risk call for ${entry.learnerName}`, entry.learnerId || '');
  saveDb('contact_log');
  res.status(201).json(entry);
});

// Messages & Support
app.post('/api/messages', (req, res) => {
  const { threadId, senderRole, senderName, text } = req.body;
  let thread = db.threads.find((t) => t.id === threadId);
  if (!thread) {
    thread = {
      id: `thr-${Date.now()}`,
      title: senderName,
      subtitle: text.slice(0, 60),
      queue: 'coordinators',
      assignee: 'Ms Shah',
      status: 'open',
      updatedAt: 'Just now',
      messages: [],
    };
    db.threads.unshift(thread);
  }
  const msg = {
    id: `msg-${Date.now()}`,
    senderRole,
    senderName,
    text,
    timestamp: new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }),
  };
  thread.messages.push(msg);
  thread.subtitle = text.slice(0, 65);
  thread.updatedAt = 'Just now';
  saveDb('message');
  res.status(201).json(thread);
});

app.patch('/api/threads/:id', (req, res) => {
  const thread = db.threads.find((t) => t.id === req.params.id);
  if (!thread) return res.status(404).json({ error: 'Thread not found' });
  Object.assign(thread, req.body);
  saveDb('thread_updated');
  res.json(thread);
});

// Approvals, Themes, Policies, Staff, Batches, Subscriptions, Audit
app.patch('/api/approvals/:id', (req, res) => {
  const item = db.approvals.find((a) => a.id === req.params.id);
  if (!item) return res.status(404).json({ error: 'Approval not found' });
  item.status = req.body.status;
  addAudit('Ms Shah', 'Coordinator', `${req.body.status} approval: ${item.title}`, item.id);
  saveDb('approval_updated');
  res.json(item);
});

app.put('/api/themes', (req, res) => {
  db.themes = req.body.themes || db.themes;
  addAudit('Admin', 'Admin', 'Updated Glowwood theme configuration', 'Themes');
  saveDb('themes');
  res.json(db.themes);
});

app.put('/api/policies', (req, res) => {
  db.policies = { ...db.policies, ...req.body };
  addAudit('Admin', 'Admin', 'Updated platform policies', 'Policies');
  saveDb('policies');
  res.json(db.policies);
});

app.post('/api/staff', (req, res) => {
  const member = {
    id: `stf-${Date.now()}`,
    rating: 5.0,
    twoFactorEnabled: true,
    classesThisMonth: 0,
    trialsThisMonth: 0,
    zoomHours: 0,
    rateSet: 'Standard',
    adjustmentLabel: '-',
    monthlyTotalGbp: 0,
    availability: {},
    ...req.body,
  };
  db.staff.push(member);
  addAudit('Admin', 'Admin', `Invited staff member ${member.name} (${member.role})`, member.id);
  saveDb('staff_invited');
  res.status(201).json(member);
});

app.post('/api/audit', (req, res) => {
  const { actorName, actorRole, action, target } = req.body;
  addAudit(actorName, actorRole, action, target);
  saveDb('audit');
  res.status(201).json(db.auditLog[0]);
});

app.post('/api/batches', (req, res) => {
  const batch = {
    id: `bat-${Date.now()}`,
    learnerIds: [],
    ...req.body,
  };
  db.batches.push(batch);
  addAudit('Admin', 'Admin', `Created batch ${batch.name}`, batch.id);
  saveDb('batch_created');
  res.status(201).json(batch);
});

app.post('/api/batches/:id/assign', (req, res) => {
  const batch = db.batches.find((b) => b.id === req.params.id);
  if (!batch) return res.status(404).json({ error: 'Batch not found' });
  const { learnerId } = req.body;
  for (const b of db.batches) {
    b.learnerIds = b.learnerIds.filter((id) => id !== learnerId);
  }
  batch.learnerIds.push(learnerId);
  const learner = db.learners.find((l) => l.id === learnerId);
  if (learner) learner.batchId = batch.id;
  addAudit('Admin', 'Admin', `Moved ${learner?.firstName || learnerId} to batch ${batch.name}`, batch.id);
  saveDb('batch_assigned');
  res.json(batch);
});

app.post('/api/subscriptions/:id/status', (req, res) => {
  const sub = db.subscriptions.find((s) => s.id === req.params.id);
  if (!sub) return res.status(404).json({ error: 'Subscription not found' });
  sub.status = req.body.status;
  addAudit('Parent', 'Parent', `Subscription ${sub.courseLabel} -> ${sub.status}`, sub.id);
  saveDb('subscription_status');
  res.json(sub);
});

app.post('/api/notifications/read-all', (_req, res) => {
  for (const n of db.notifications) n.read = true;
  saveDb('notifications_read');
  res.json(db.notifications);
});

// SPA fallback for deep links such as /learn or /parent.
if (fs.existsSync(DIST_DIR)) {
  app.get('*', (_req, res) => {
    res.sendFile(path.join(DIST_DIR, 'index.html'));
  });
}

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Lumo Education API listening on http://localhost:${PORT}`);
});
