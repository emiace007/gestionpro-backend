const express = require('express');
const cors = require('cors');
const config = require('./config');

const app = express();

// Middlewares
app.use(cors({
  origin: config.ALLOWED_ORIGINS,
  credentials: true
}));
app.use(express.json());

// Log de requests
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Rutas
const { router: authRouter, verifyToken } = require('./routes/auth');
const clientesRouter = require('./routes/clientes');
const tareasRouter = require('./routes/tareas');

// Rutas públicas
app.use('/api/auth', authRouter);

// Rutas protegidas (requieren token)
app.use('/api/clientes', verifyToken, clientesRouter);
app.use('/api/tareas', verifyToken, tareasRouter);

// Ruta de health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'GestiónPro Backend está funcionando' });
});

// Ruta raíz
app.get('/', (req, res) => {
  res.json({
    message: 'GestiónPro Backend API',
    version: '1.0.0',
    endpoints: {
      auth: '/api/auth/login',
      clientes: '/api/clientes',
      tareas: '/api/tareas',
      health: '/health'
    }
  });
});

// Manejo de errores
app.use((err, req, res, next) => {
  console.error('Error no manejado:', err);
  res.status(500).json({ error: 'Error interno del servidor' });
});

// Iniciar servidor
const PORT = config.PORT;
app.listen(PORT, () => {
  console.log('');
  console.log('╔════════════════════════════════════════╗');
  console.log('║   🚀 GestiónPro Backend INICIADO 🚀   ║');
  console.log('╠════════════════════════════════════════╣');
  console.log(`║   Puerto: ${PORT}                         ║`);
  console.log(`║   URL: http://localhost:${PORT}            ║`);
  console.log('║   Spreadsheet ID:                      ║');
  console.log(`║   ${config.SPREADSHEET_ID.substring(0,20)}...║`);
  console.log('╚════════════════════════════════════════╝');
  console.log('');
  console.log('✅ Listo para recibir requests');
  console.log('📊 Conectado a Google Sheets');
  console.log('');
});
