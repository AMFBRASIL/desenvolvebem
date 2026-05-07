import { config } from './config/env';
import app from './app';

// Start server
const PORT = config.port;
const HOST = process.env.HOST || '0.0.0.0'; // Escutar em todas as interfaces
app.listen(PORT, HOST, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📡 Environment: ${config.nodeEnv}`);
  console.log(`🌐 API: http://${HOST}:${PORT}/api`);
  console.log(`🌐 Local: http://localhost:${PORT}/api`);
});
