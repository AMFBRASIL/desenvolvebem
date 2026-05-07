import dotenv from 'dotenv';

dotenv.config();

export const config = {
  // Server
  port: parseInt(process.env.PORT || '3001'),
  nodeEnv: process.env.NODE_ENV || 'development',
  
  // Database
  db: {
    host: process.env.DB_HOST || 'localhost',
    name: process.env.DB_NAME || 'db_desenvbem',
    user: process.env.DB_USER || 'db_desenvbem',
    password: process.env.DB_PASSWORD || '',
    port: parseInt(process.env.DB_PORT || '3306'),
  },
  
  // JWT
  jwt: {
    secret: process.env.JWT_SECRET || '',
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
    refreshSecret: process.env.JWT_REFRESH_SECRET || '',
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '30d',
  },
  
  // CORS
  cors: {
    origin: process.env.CORS_ORIGIN 
      ? process.env.CORS_ORIGIN.split(',').map(origin => origin.trim())
      : ['http://localhost:8080', 'http://localhost:3000', 'https://desenvolvebem.com.br'],
  },
  
  // Rate Limiting
  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000'),
    maxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100'),
  },
  
  // Mercado Pago
  mercadoPago: {
    accessToken: process.env.MERCADOPAGO_ACCESS_TOKEN || '',
    publicKey: process.env.MERCADOPAGO_PUBLIC_KEY || '',
    webhookSecret: process.env.MERCADOPAGO_WEBHOOK_SECRET || '',
  },
  openai: {
    apiKey: process.env.OPENAI_API_KEY || '',
  },
};

// Validate required environment variables in production
if (config.nodeEnv === 'production') {
  const requiredVars: string[] = [];
  
  if (!process.env.DB_HOST || !process.env.DB_PASSWORD) {
    requiredVars.push('DB_HOST, DB_PASSWORD');
  }
  if (!process.env.JWT_SECRET || !process.env.JWT_REFRESH_SECRET) {
    requiredVars.push('JWT_SECRET, JWT_REFRESH_SECRET');
  }
  // CORS_ORIGIN não é mais obrigatório (tem valores padrão)
  
  if (requiredVars.length > 0) {
    console.error('\n❌ ERRO CRÍTICO: Variáveis de ambiente obrigatórias não configuradas em produção:');
    console.error('   ' + requiredVars.join(', '));
    console.error('   Configure essas variáveis no arquivo .env antes de iniciar em produção!\n');
    process.exit(1);
  }
}

// Log OpenAI config on startup (without exposing the key)
console.log('\n╔════════════════════════════════════════════════════════════════╗');
console.log('║                    OpenAI Configuration Check                  ║');
console.log('╚════════════════════════════════════════════════════════════════╝');
console.log('OPENAI_API_KEY configured:', !!config.openai.apiKey);
console.log('OPENAI_API_KEY length:', config.openai.apiKey?.length || 0);
if (config.openai.apiKey) {
  console.log('OPENAI_API_KEY starts with:', config.openai.apiKey.substring(0, 7) + '...');
} else {
  console.error('⚠️  OPENAI_API_KEY is NOT SET in .env file!');
  console.error('⚠️  AI reports will NOT be generated without this key!');
}
console.log('════════════════════════════════════════════════════════════════\n');
