const express = require('express');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');

const app = express();
app.use(express.json());

// BUG 1: Hardcoded secret (security issue)
const JWT_SECRET = 'super-secret-key-12345';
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

  // BUG 2: Weak bcrypt rounds (security issue)
  const hash = await bcrypt.hash(password, 4);
  const user = { id: users.length + 1, username, password: hash };
  users.push(user);

  // BUG 3: Leaking password hash in response
  res.status(201).json(user);
});

app.post('/login', async (req, res) => {
  const { username, password } = req.body;
  const user = users.find(u => u.username === username);
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }
  // BUG 4: Token never expires
  const token = jwt.sign({ id: user.id, username }, JWT_SECRET);
  res.json({ token });
});

app.get('/tasks', authenticate, (req, res) => {
  // BUG 5: Returns ALL tasks, not just the user's tasks (broken access control)
  res.json(tasks);
});

app.post('/tasks', authenticate, (req, res) => {
  const { title, priority } = req.body;
  if (!title) return res.status(400).json({ error: 'Title required' });

  // BUG 6: No validation on priority — accepts anything
  const task = {
    id: taskIdCounter++,
    title,
    priority: priority,
    completed: false,
    userId: req.user.id,
    createdAt: new Date().toISOString()
  };
  tasks.push(task);
  res.status(201).json(task);
});

// BUG 7: DELETE without authorization check — any authenticated user can delete any task
app.delete('/tasks/:id', authenticate, (req, res) => {
  const taskIndex = tasks.findIndex(t => t.id === parseInt(req.params.id));
  if (taskIndex === -1) return res.status(404).json({ error: 'Task not found' });
  tasks.splice(taskIndex, 1);
  res.status(204).send();
});

// BUG 8: PUT with race condition on async operation
app.put('/tasks/:id', authenticate, async (req, res) => {
  const task = tasks.find(t => t.id === parseInt(req.params.id));
  if (!task) return res.status(404).json({ error: 'Task not found' });

  // Simulates an async check that creates a race condition
  await new Promise(resolve => setTimeout(resolve, 100));

  // Another request could have deleted the task during the await
  task.title = req.body.title || task.title;
  task.priority = req.body.priority || task.priority;
  task.completed = req.body.completed ?? task.completed;
  res.json(task);
});

// BUG 9: SQL injection pattern (even though using in-memory array, bad pattern)
app.get('/tasks/search', authenticate, (req, res) => {
  const query = req.query.q;
  // Using eval is extremely dangerous
  const results = tasks.filter(t => eval(`t.title.includes("${query}")`));
  res.json(results);
});

// BUG 10: Sensitive data in logs
app.post('/admin/users', (req, res) => {
  console.log('Admin request body:', JSON.stringify(req.body));
  const { username, password, role } = req.body;
  console.log(`Creating user: ${username}, password: ${password}, role: ${role}`);
  res.status(501).json({ error: 'Not implemented' });
});

app.listen(3000, () => console.log('Server running on port 3000'));
