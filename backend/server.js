require('dotenv').config();
const express = require('express');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const logger = require('./utils/logger');
const searchRouter = require('./routes/search');

const app = express();
const PORT = process.env.PORT || 3001;

// CORS: allow frontend origin
const allowedOrigins = [
  'http://localhost:3000',
  'http://localhost:5173',
  process.env.FRONTEND_URL
].filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin) || process.env.NODE_ENV !== 'production') {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true
}));

app.use(express.json());

// Rate limiting
const limiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests, please slow down' }
});
app.use('/api/', limiter);

// Routes
app.use('/api/search', searchRouter);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', ts: new Date().toISOString() });
});

// 404
app.use((req, res) => {
  res.status(404).json({ error: 'Not found' });
});

// Error handler
app.use((err, req, res, next) => {
  logger.error('Unhandled error', { error: err.message, stack: err.stack });
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => {
  logger.info(`IVY-SEARCH backend running on port ${PORT}`);
  logger.info(`Seed mode: ${process.env.USE_SEED_DATA === 'true' ? 'ON' : 'OFF'}`);
  logger.info(`eBay configured: ${!!(process.env.EBAY_APP_ID && process.env.EBAY_CLIENT_SECRET)}`);
  logger.info(`Apify configured: ${!!process.env.APIFY_TOKEN}`);
  logger.info(`Etsy configured: ${!!process.env.ETSY_API_KEY}`);
});

module.exports = app;
