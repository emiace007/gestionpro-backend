const express = require('express');
const { readSheet, appendRow, updateRow, deleteRow } = require('../services/sheets');
const config = require('../config');

const router = express.Router();

// GET todas las tareas
router.get('/', async (req, res) => {
  try {
    const tareas = await readSheet(config.SHEETS.TAREAS);
    res.json(tareas.map(t => ({ ...t, id: Number(t.id), clienteId: Number(t.clienteId) })));
  } catch (error) {
    res.status(500).json({ error: 'Error obteniendo tareas' });
  }
});

// GET tareas de un cliente
router.get('/cliente/:clienteId', async (req, res) => {
  try {
    const tareas = await readSheet(config.SHEETS.TAREAS);
    const tareasFiltradas = tareas.filter(t => String(t.clienteId) === req.params.clienteId);
    res.json(tareasFiltradas);
  } catch (error) {
    res.status(500).json({ error: 'Error obteniendo tareas' });
  }
});

// POST nueva tarea
router.post('/', async (req, res) => {
  try {
    const nuevaTarea = {
      id: Date.now(),
      clienteId: req.body.clienteId,
      tema: req.body.tema || '',
      subtema: req.body.subtema || '',
      encargado: req.body.encargado || '',
      prioridad: req.body.prioridad || 'Media',
      estado: req.body.estado || 'Pendiente',
      fechaInicio: req.body.fechaInicio || '',
      fechaFin: req.body.fechaFin || '',
      descripcion: req.body.descripcion || '',
      agendado: req.body.agendado || '',
      alerta: req.body.alerta || 'FALSE',
      tiempoEstimado: req.body.tiempoEstimado || 60
    };
    
    await appendRow(config.SHEETS.TAREAS, nuevaTarea);
    res.status(201).json(nuevaTarea);
  } catch (error) {
    res.status(500).json({ error: 'Error creando tarea' });
  }
});

// PUT actualizar tarea
router.put('/:id', async (req, res) => {
  try {
    await updateRow(config.SHEETS.TAREAS, 'id', req.params.id, req.body);
    res.json(req.body);
  } catch (error) {
    res.status(500).json({ error: 'Error actualizando tarea' });
  }
});

// DELETE eliminar tarea
router.delete('/:id', async (req, res) => {
  try {
    await deleteRow(config.SHEETS.TAREAS, 'id', req.params.id);
    res.json({ message: 'Tarea eliminada' });
  } catch (error) {
    res.status(500).json({ error: 'Error eliminando tarea' });
  }
});

module.exports = router;
