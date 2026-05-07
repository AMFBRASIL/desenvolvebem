import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import { config } from './config/env';
import routes from './routes';
import { errorHandler } from './middleware/errorHandler';
import pool from './config/database';

const app = express();

// Trust proxy for correct IP detection (important for getting real client IP)
// Only trust the first proxy (more secure than trusting all proxies)
// In production behind a reverse proxy (nginx, etc), set to 1
// In development, can be false or 1 depending on setup
app.set('trust proxy', config.nodeEnv === 'production' ? 1 : false);

// CORS - Deve vir ANTES do helmet para funcionar corretamente
app.use(cors({
  origin: (origin, callback) => {
    // Permitir requisições sem origin (mobile apps, Postman, etc)
    if (!origin) return callback(null, true);
    
    // Verificar se a origin está na lista permitida
    const allowedOrigins = Array.isArray(config.cors.origin) 
      ? config.cors.origin 
      : [config.cors.origin];
    
    if (allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      console.warn(`⚠️ CORS: Origin não permitida: ${origin}`);
      callback(null, true); // Permitir em desenvolvimento
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// Security middleware
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" },
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.maxRequests,
  message: 'Muitas requisições deste IP, tente novamente mais tarde.',
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
  // Disable trust proxy validation to avoid the warning
  // In production, ensure you have proper proxy configuration
  validate: false,
});
app.use('/api/', limiter);

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Compression
app.use(compression());

// Logging
if (config.nodeEnv === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined'));
}

// Custom request logger for assessment routes
app.use((req, res, next) => {
  if (req.path?.includes('/assessments/') && req.method === 'PUT' && req.path.includes('/answers')) {
    console.log('\n');
    console.log('████████████████████████████████████████████████████████████████████████████');
    console.log('████████████████████████████████████████████████████████████████████████████');
    console.log('████ [SERVER] 📨 REQUISIÇÃO RECEBIDA - PUT /assessments/:id/answers ████');
    console.log('████████████████████████████████████████████████████████████████████████████');
    console.log('████████████████████████████████████████████████████████████████████████████');
    console.log(`[SERVER] Timestamp: ${new Date().toISOString()}`);
    console.log(`[SERVER] Method: ${req.method}`);
    console.log(`[SERVER] URL: ${req.url}`);
    console.log(`[SERVER] Path: ${req.path}`);
    console.log(`[SERVER] IP: ${req.ip}`);
    console.log(`[SERVER] Headers:`, {
      'content-type': req.headers['content-type'],
      'authorization': req.headers.authorization ? 'Bearer ***' : 'missing',
    });
    console.log(`[SERVER] Body size:`, JSON.stringify(req.body || {}).length, 'bytes');
    console.log('');
  }
  next();
});

// Routes
app.use('/api', routes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Rota não encontrada' });
});

// Error handler
app.use(errorHandler);

// Test database connection
pool.getConnection()
  .then((connection) => {
    console.log('✅ Database connection established');
    connection.release();
  })
  .catch((error) => {
    console.error('❌ Database connection failed:', error);
  });

// Start server
const PORT = config.port;
const HOST = process.env.HOST || '0.0.0.0'; // Escutar em todas as interfaces
app.listen(PORT, HOST, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📡 Environment: ${config.nodeEnv}`);
  console.log(`🌐 API: http://${HOST}:${PORT}/api`);
  console.log(`🌐 Local: http://localhost:${PORT}/api`);
});

export default app;
