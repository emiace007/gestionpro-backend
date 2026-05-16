const express = require('express');
const { readSheet, writeSheet, appendRow, updateRow, deleteRow } = require('../services/sheets');
const config = require('../config');

const router = express.Router();

/**
 * GET /api/clientes
 * Obtener todos los clientes
 */
router.get('/', async (req, res) => {
  try {
    const clientes = await readSheet(config.SHEETS.CLIENTES);
    
    // Convertir impuestosHabilitados de string a array
    const clientesFormateados = clientes.map(c => ({
      ...c,
      id: Number(c.id),
      adeuda: Number(c.adeuda) || 0,
      impuestosHabilitados: c.impuestosHabilitados ? c.impuestosHabilitados.split(',') : []
    }));
    
    res.json(clientesFormateados);
  } catch (error) {
    console.error('Error obteniendo clientes:', error);
    res.status(500).json({ error: 'Error obteniendo clientes' });
  }
});

/**
 * GET /api/clientes/:id
 * Obtener un cliente por ID
 */
router.get('/:id', async (req, res) => {
  try {
    const clientes = await readSheet(config.SHEETS.CLIENTES);
    const cliente = clientes.find(c => String(c.id) === req.params.id);
    
    if (!cliente) {
      return res.status(404).json({ error: 'Cliente no encontrado' });
    }
    
    res.json({
      ...cliente,
      id: Number(cliente.id),
      adeuda: Number(cliente.adeuda) || 0,
      impuestosHabilitados: cliente.impuestosHabilitados ? cliente.impuestosHabilitados.split(',') : []
    });
  } catch (error) {
    console.error('Error obteniendo cliente:', error);
    res.status(500).json({ error: 'Error obteniendo cliente' });
  }
});

/**
 * POST /api/clientes
 * Crear nuevo cliente
 */
router.post('/', async (req, res) => {
  try {
    const nuevoCliente = {
      id: Date.now(),
      nombre: req.body.nombre || '',
      cuit: req.body.cuit || '',
      condicionFiscal: req.body.condicionFiscal || 'Responsable Inscripto',
      encargado: req.body.encargado || '',
      supervisor: req.body.supervisor || '',
      rubro: req.body.rubro || '',
      telefono: req.body.telefono || '',
      email: req.body.email || '',
      domicilio: req.body.domicilio || '',
      dfeArca: req.body.dfeArca || '',
      dfeRentas: req.body.dfeRentas || '',
      cierreEjercicio: req.body.cierreEjercicio || '',
      actividadPrincipal: req.body.actividadPrincipal || '',
      autonomos: req.body.autonomos || 'No',
      tratamientoIVA: req.body.tratamientoIVA || '',
      tratamientoIIBB: req.body.tratamientoIIBB || '',
      municipalidad: req.body.municipalidad || 'No',
      municipalidadDetalle: req.body.municipalidadDetalle || '',
      laboral: req.body.laboral || 'No',
      sicore: req.body.sicore || 'No',
      certPyme: req.body.certPyme || 'No',
      comprobantes: req.body.comprobantes || '',
      metodosPago: req.body.metodosPago || '',
      usaSistemaGestion: req.body.usaSistemaGestion || 'No',
      impuestosHabilitados: Array.isArray(req.body.impuestosHabilitados) 
        ? req.body.impuestosHabilitados.join(',')
        : '',
      particularidades: req.body.particularidades || '',
      blogNotas: req.body.blogNotas || '',
      adeuda: req.body.adeuda || 0,
      altaComoCliente: new Date().toISOString().split('T')[0]
    };
    
    await appendRow(config.SHEETS.CLIENTES, nuevoCliente);
    
    res.status(201).json(nuevoCliente);
  } catch (error) {
    console.error('Error creando cliente:', error);
    res.status(500).json({ error: 'Error creando cliente' });
  }
});

/**
 * PUT /api/clientes/:id
 * Actualizar cliente
 */
router.put('/:id', async (req, res) => {
  try {
    const clienteActualizado = {
      ...req.body,
      id: req.params.id,
      impuestosHabilitados: Array.isArray(req.body.impuestosHabilitados)
        ? req.body.impuestosHabilitados.join(',')
        : req.body.impuestosHabilitados
    };
    
    await updateRow(config.SHEETS.CLIENTES, 'id', req.params.id, clienteActualizado);
    
    res.json(clienteActualizado);
  } catch (error) {
    console.error('Error actualizando cliente:', error);
    res.status(500).json({ error: 'Error actualizando cliente' });
  }
});

/**
 * DELETE /api/clientes/:id
 * Eliminar cliente
 */
router.delete('/:id', async (req, res) => {
  try {
    await deleteRow(config.SHEETS.CLIENTES, 'id', req.params.id);
    res.json({ message: 'Cliente eliminado' });
  } catch (error) {
    console.error('Error eliminando cliente:', error);
    res.status(500).json({ error: 'Error eliminando cliente' });
  }
});

module.exports = router;
