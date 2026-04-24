const express = require('express');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');

const app = express();
app.use(express.json());

const JWT_SECRET = process.env.JWT_SECRET || 'fallback-secret';
const tasks = [];
const users = [];
let taskIdCounter = 1;

// --- Auth middleware ---
function authenticate(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Token required' });
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: 'Invalid token' });
  }
}

// --- Routes ---
app.post('/register', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.status(400).json({ error: 'Missing fields' });
  const hash = await bcrypt.hash(password, 10);
  const user = { id: users.length + 1, username, password: hash };
  users.push(user);
  res.status(201).json({ id: user.id, username });
});

app.post('/login', async (req, res) => {
  const { username, password } = req.body;
  const user = users.find(u => u.username === username);
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }
  const token = jwt.sign({ id: user.id, username }, JWT_SECRET, { expiresIn: '1h' });
  res.json({ token });
});

app.get('/tasks', authenticate, (req, res) => {
  const userTasks = tasks.filter(t => t.userId === req.user.id);
  res.json(userTasks);
});

app.post('/tasks', authenticate, (req, res) => {
  const { title, priority } = req.body;
  if (!title) return res.status(400).json({ error: 'Title required' });
  const task = {
    id: taskIdCounter++,
    title,
    priority: priority || 'medium',
    completed: false,
    userId: req.user.id,
    createdAt: new Date().toISOString()
  };
  tasks.push(task);
  res.status(201).json(task);
});

app.listen(3000, () => console.log('Server running on port 3000'));
