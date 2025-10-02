// server.js
const express = require('express');
const cors = require('cors');
const fs = require('fs').promises;
const path = require('path');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();
const PORT = process.env.PORT || 3001;
const DB_PATH = path.join(__dirname, 'db.json');
const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-me';
const JWT_EXPIRES_IN = '7d';

app.use(cors()); 
app.use(express.json());

async function readData() {
  try {
    const raw = await fs.readFile(DB_PATH, 'utf8');
    return JSON.parse(raw);
  } catch (err) {
    return { wishes: [], users: [] };
  }
}
async function writeData(data) {
  await fs.writeFile(DB_PATH, JSON.stringify(data, null, 2), 'utf8');
}

/* -------------------------
   Auth helpers & middleware
   ------------------------- */

function generateToken(user) {
  // Keep payload small — include id and email
  return jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, {
    expiresIn: JWT_EXPIRES_IN,
  });
}

async function authMiddleware(req, res, next) {
  const auth = req.headers['authorization'];
  if (!auth || !auth.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Missing token' });
  }
  const token = auth.slice(7);
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    // attach user to req
    req.user = payload; // { id, email, iat, exp }
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid token' });
  }
}

/* -------------------------
   Auth routes
   ------------------------- */

// Register
app.post('/auth/register', async (req, res) => {
  const { name, email, password } = req.body;
  if (!email || !password) return res.status(400).json({ message: 'Email and password required' });

  const db = await readData();
  db.users = db.users || [];

  const existing = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  if (existing) return res.status(400).json({ message: 'Email already registered' });

  const passwordHash = await bcrypt.hash(password, 10);
  const user = {
    id: Date.now().toString(),
    name: name || '',
    email: email.toLowerCase(),
    passwordHash,
  };
//ssqq
  db.users.push(user);
  await writeData(db);

  const token = generateToken(user);
  // Return token + safe user info
  res.status(201).json({ token, user: { id: user.id, name: user.name, email: user.email } });
});

// Login
app.post('/auth/login', async (req, res) => {
  const { email, password } = req.body;
  const db = await readData();
  db.users = db.users || [];

  const user = db.users.find(u => u.email.toLowerCase() === (email || '').toLowerCase());
  if (!user) return res.status(401).json({ message: 'Invalid credentials' });

  const ok = await bcrypt.compare(password, user.passwordHash || '');
  if (!ok) return res.status(401).json({ message: 'Invalid credentials' });

  const token = generateToken(user);
  res.json({ token, user: { id: user.id, name: user.name, email: user.email } });
});

// Get current user (optional)
app.get('/auth/me', authMiddleware, async (req, res) => {
  const db = await readData();
  const user = (db.users || []).find(u => u.id === req.user.id);
  if (!user) return res.status(404).json({ message: 'User not found' });
  res.json({ id: user.id, name: user.name, email: user.email });
});

/* -------------------------
   Wishes routes (protected)
   ------------------------- */

// GET /wishes?status=&month=  (returns only wishes of the authenticated user)
app.get('/wishes', authMiddleware, async (req, res) => {
  const { status, month } = req.query;
  const db = await readData();
  let list = (db.wishes || []).filter(w => w.userId === req.user.id);

  if (status) {
    list = list.filter(w => (w.status || 'pending') === status);
  }

  if (month) {
    list = list.filter(w => w.date && w.date.startsWith(month));
  }

  res.json(list);
});

// POST /wishes  -> create (auth required)
app.post('/wishes', authMiddleware, async (req, res) => {
  const db = await readData();
  db.wishes = db.wishes || [];

  const newWish = {
    id: req.body.id || Date.now().toString(),
    destination: req.body.destination || '',
    date: req.body.date || undefined,
    budget: typeof req.body.budget === 'number' ? req.body.budget : (req.body.budget ? Number(req.body.budget) : undefined),
    notes: req.body.notes || undefined,
    status: req.body.status || 'pending',
    userId: req.user.id, // associate with authenticated user
  };

  db.wishes.push(newWish);
  await writeData(db);
  res.status(201).json(newWish);
});

// PUT /wishes/:id  -> update (only owner)
app.put('/wishes/:id', authMiddleware, async (req, res) => {
  const db = await readData();
  const idx = (db.wishes || []).findIndex(w => w.id === req.params.id && w.userId === req.user.id);
  if (idx === -1) return res.status(404).json({ message: 'Not found or not owner' });

  const updated = { ...db.wishes[idx], ...req.body };
  if (req.body.budget !== undefined) {
    updated.budget = req.body.budget === '' ? undefined : Number(req.body.budget);
  }
  db.wishes[idx] = updated;
  await writeData(db);
  res.json(updated);
});

// DELETE /wishes/:id (only owner)
app.delete('/wishes/:id', authMiddleware, async (req, res) => {
  const db = await readData();
  db.wishes = (db.wishes || []).filter(w => !(w.id === req.params.id && w.userId === req.user.id));
  await writeData(db);
  res.status(204).send();
});

// PUT /wishes/:id/complete -> mark as completed (owner)
app.put('/wishes/:id/complete', authMiddleware, async (req, res) => {
  const db = await readData();
  const idx = (db.wishes || []).findIndex(w => w.id === req.params.id && w.userId === req.user.id);
  if (idx === -1) return res.status(404).json({ message: 'Not found or not owner' });
  db.wishes[idx].status = 'completed';
  await writeData(db);
  res.json(db.wishes[idx]);
});

// GET completed wishes for the user
app.get('/completedWishes', authMiddleware, async (req, res) => {
  const db = await readData();
  const completed = (db.wishes || []).filter(w => w.userId === req.user.id && w.status === 'completed');
  res.json(completed);
});

// DELETE /completedWishes/:id -> restore to pending (owner)
app.delete('/completedWishes/:id', authMiddleware, async (req, res) => {
  const db = await readData();
  const idx = (db.wishes || []).findIndex(w => w.id === req.params.id && w.userId === req.user.id && w.status === 'completed');
  if (idx === -1) return res.status(404).json({ message: 'Not found or not owner' });
  db.wishes[idx].status = 'pending';
  await writeData(db);
  res.status(204).send();
});

/* -------------- summary endpoint -------------- */
app.get('/summary', authMiddleware, async (req, res) => {
  const { month } = req.query;
  const db = await readData();
  const completed = (db.wishes || []).filter(w => w.userId === req.user.id && (w.status || 'pending') === 'completed');
  const filtered = month ? completed.filter(w => w.date && w.date.startsWith(month)) : completed;
  const total = filtered.reduce((s, w) => s + (Number(w.budget) || 0), 0);
  res.json({
    count: filtered.length,
    totalSpent: total
  });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running at http://0.0.0.0:${PORT}`);
});
