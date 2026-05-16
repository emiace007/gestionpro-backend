const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { readSheet } = require('../services/sheets');
const config = require('../config');

const router = express.Router();

/**
 * POST /api/auth/login
 * Login de usuario
 */
router.post('/login', async (req, res) => {
  try {
    const { usuario, password } = req.body;
    
    if (!usuario || !password) {
      return res.status(400).json({ error: 'Usuario y contraseña requeridos' });
    }
    
    // Leer usuarios de Google Sheets
    const usuarios = await readSheet(config.SHEETS.USUARIOS);
    
    // Buscar el usuario
    const user = usuarios.find(u => u.usuario === usuario);
    
    if (!user) {
      return res.status(401).json({ error: 'Usuario o contraseña incorrectos' });
    }
    
    // Verificar contraseña
    // Si la contraseña en el sheet es "changeme", permitir cualquier contraseña (temporal)
    // Después hasheamos todas las contraseñas
    let passwordValid = false;
    
    if (user.password === 'changeme') {
      passwordValid = true; // Temporal para testing
    } else {
      // Verificar hash bcrypt
      passwordValid = await bcrypt.compare(password, user.password);
    }
    
    if (!passwordValid) {
      return res.status(401).json({ error: 'Usuario o contraseña incorrectos' });
    }
    
    // Generar JWT token
    const token = jwt.sign(
      { 
        usuario: user.usuario,
        rol: user.rol,
        email: user.email
      },
      config.JWT_SECRET,
      { expiresIn: '7d' } // Token válido por 7 días
    );
    
    res.json({
      token,
      usuario: {
        usuario: user.usuario,
        rol: user.rol,
        email: user.email
      }
    });
    
  } catch (error) {
    console.error('Error en login:', error);
    res.status(500).json({ error: 'Error en el servidor' });
  }
});

/**
 * Middleware para verificar JWT token
 */
function verifyToken(req, res, next) {
  const token = req.headers['authorization']?.split(' ')[1]; // "Bearer TOKEN"
  
  if (!token) {
    return res.status(403).json({ error: 'Token no proporcionado' });
  }
  
  try {
    const decoded = jwt.verify(token, config.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Token inválido o expirado' });
  }
}

module.exports = { router, verifyToken };
