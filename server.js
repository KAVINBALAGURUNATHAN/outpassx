const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();
const { requireRole } = require('./middleware/auth');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Routes (/auth and /health are public; every role API needs that role's session token)
app.use('/auth', require('./routes/auth'));
app.use('/student', requireRole('student'), require('./routes/student'));
app.use('/advisor', requireRole('advisor'), require('./routes/advisor'));
app.use('/hod', requireRole('hod'), require('./routes/hod'));
app.use('/floor', requireRole('floor'), require('./routes/floor'));

app.get('/health', (req, res) => res.send('CIT OutpassX Backend running'));

// The React app (built into public/ from client/) handles its own routes under /dashboard
app.get(/^\/dashboard(\/.*)?$/, (req, res) => res.sendFile('index.html', { root: path.join(__dirname, 'public') }));

if (require.main === module) {
  app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));
}

module.exports = app;
