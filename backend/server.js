require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const mongoose = require('mongoose');

const authRoutes = require('./routes/auth');
const alertRoutes = require('./routes/alerts');
const incidentRoutes = require('./routes/incidents');
const logRoutes = require('./routes/logs');
const analyticsRoutes = require('./routes/analytics');
const { authenticate } = require('./middleware/auth');
const { startLogSimulator } = require('./utils/logSimulator');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: process.env.CLIENT_URL || 'http://localhost:3000', methods: ['GET', 'POST'] }
});

// Middleware
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:3000' }));
app.use(express.json());

// Attach io to req
app.use((req, res, next) => { req.io = io; next(); });

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/alerts', authenticate, alertRoutes);
app.use('/api/incidents', authenticate, incidentRoutes);
app.use('/api/logs', authenticate, logRoutes);
app.use('/api/analytics', authenticate, analyticsRoutes);

app.get('/api/health', (req, res) => res.json({ status: 'online', time: new Date() }));

// Socket.IO
io.use((socket, next) => {
  const token = socket.handshake.auth.token;
  if (!token) return next(new Error('Authentication required'));
  try {
    const jwt = require('jsonwebtoken');
    socket.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch (e) { next(new Error('Invalid token')); }
});

io.on('connection', (socket) => {
  console.log(`SOC Analyst connected: ${socket.user.username}`);
  socket.join('soc-room');
  socket.on('disconnect', () => console.log(`Analyst disconnected: ${socket.user.username}`));
});

// MongoDB + Start
mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/soc-dashboard')
  .then(() => {
    console.log('MongoDB connected');
    server.listen(process.env.PORT || 5000, () => {
      console.log(`SOC Server running on port ${process.env.PORT || 5000}`);
      startLogSimulator(io);
    });
  })
  .catch(err => { console.error('DB connection failed:', err); process.exit(1); });
