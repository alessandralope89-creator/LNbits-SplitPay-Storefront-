require('dotenv').config();

const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const http = require('http');
const { Server } = require('socket.io');

const config = require('./config');
const { initDB } = require('./db');
const productsRouter = require('./routes/products');
const paymentsRouter = require('./routes/payments');
const { router: webhooksRouter, setIO } = require('./routes/webhooks');
const { seedDemoProducts } = require('./controllers/productsController');
const { seedDemoPayments } = require('./controllers/paymentsController');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
  },
});

// Basic middleware
app.use(express.json());
app.use(morgan('dev'));

const allowedOrigins = (config.corsOrigin || '*')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      if (allowedOrigins.includes('*') || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      console.warn('CORS blocked origin:', origin);
      return callback(new Error('Not allowed by CORS'));
    },
    methods: ['GET', 'POST', 'OPTIONS'],
  })
);

// Healthcheck
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API routes
app.use('/api/products', productsRouter);
app.use('/api/payments', paymentsRouter);
app.use('/api/webhooks', webhooksRouter);

// Configurar WebSocket
setIO(io);

io.on('connection', (socket) => {
  console.log('🔌 Cliente WebSocket conectado:', socket.id);

  socket.on('disconnect', () => {
    console.log('🔌 Cliente WebSocket desconectado:', socket.id);
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal server error',
  });
});

const port = config.port;
server.listen(port, () => {
  // Inicializar base de datos
  initDB();
  
  // Seed de productos y pagos demo para que la tienda esté lista al arrancar
  seedDemoProducts();
  seedDemoPayments();
  
  console.log(`splitpay-storefront backend listening on port ${port}`);
  console.log(`🔌 WebSocket server ready`);
  console.log(`📥 Webhook endpoint: http://localhost:${port}/api/webhooks/lnbits`);
  console.log(`💾 Base de datos: SQLite (persistente)`);
});
