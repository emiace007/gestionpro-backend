// Configuración del backend
module.exports = {
  // ID del Google Spreadsheet
  SPREADSHEET_ID: '1BhYLnZu3t5pBLvJXFhm9Gmv810f_TQDOvtYz9eH-lGU',
  
  // Nombres de las hojas (deben coincidir exactamente con los tabs del spreadsheet)
  SHEETS: {
    CLIENTES: 'Clientes',
    TAREAS: 'Tareas',
    LIQUIDACIONES: 'Liquidaciones',
    PLAN_PAGOS: 'PlanPagos',
    PERIODOS: 'Periodos',
    VENCIMIENTOS: 'Vencimientos',
    USUARIOS: 'Usuarios'
  },
  
  // Puerto del servidor
  PORT: process.env.PORT || 3001,
  
  // JWT Secret (cambiar en producción)
  JWT_SECRET: process.env.JWT_SECRET || 'gestionpro-secret-2026-change-in-production',
  
  // CORS - dominios permitidos
  ALLOWED_ORIGINS: [
    'http://localhost:3000',
    'http://localhost:5173',
    'http://127.0.0.1:3000',
    'http://127.0.0.1:5173'
  ]
};
