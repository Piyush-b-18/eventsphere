const express = require('express');
const cors = require('cors');

const authRoutes = require('./routes/authRoutes');

const {
  notFound,
  errorHandler,
} = require('./middleware/errorHandler');

const app = express();

// Allow requests from the frontend
app.use(
  cors({
    origin: process.env.CLIENT_URL,
  })
);

// Allow Express to read JSON request bodies
app.use(express.json());

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    message: 'EventSphere API is running',
  });
});

// Authentication routes
app.use('/api/auth', authRoutes);

// These must stay at the bottom
app.use(notFound);
app.use(errorHandler);

module.exports = app;