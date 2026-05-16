const { google } = require('googleapis');
const config = require('../config');

// Cargar credenciales desde el archivo JSON
const credentials = process.env.GOOGLE_CREDENTIALS 
  ? JSON.parse(process.env.GOOGLE_CREDENTIALS)
  : require('../credentials.json');
// Configurar autenticación
const auth = new google.auth.GoogleAuth({
  credentials,
  scopes: ['https://www.googleapis.com/auth/spreadsheets']
});

const sheets = google.sheets({ version: 'v4', auth });

/**
 * Leer datos de una hoja
 * @param {string} sheetName - Nombre de la hoja (ej: 'Clientes')
 * @param {string} range - Rango opcional (ej: 'A1:Z100'). Si no se especifica, lee toda la hoja.
 * @returns {Array} Array de filas
 */
async function readSheet(sheetName, range = null) {
  try {
    const rangeToRead = range || `${sheetName}!A:ZZ`;
    
    const response = await sheets.spreadsheets.values.get({
      spreadsheetId: config.SPREADSHEET_ID,
      range: rangeToRead
    });
    
    const rows = response.data.values || [];
    
    if (rows.length === 0) {
      return [];
    }
    
    // Primera fila = headers
    const headers = rows[0];
    
    // Convertir a array de objetos
    const data = rows.slice(1).map(row => {
      const obj = {};
      headers.forEach((header, index) => {
        obj[header] = row[index] || '';
      });
      return obj;
    });
    
    return data;
  } catch (error) {
    console.error(`Error leyendo hoja ${sheetName}:`, error.message);
    throw error;
  }
}

/**
 * Escribir datos en una hoja (reemplaza todo el contenido)
 * @param {string} sheetName - Nombre de la hoja
 * @param {Array} data - Array de objetos
 */
async function writeSheet(sheetName, data) {
  try {
    if (data.length === 0) {
      console.log(`No hay datos para escribir en ${sheetName}`);
      return;
    }
    
    // Obtener headers del primer objeto
    const headers = Object.keys(data[0]);
    
    // Convertir objetos a filas
    const rows = [
      headers, // Primera fila = headers
      ...data.map(obj => headers.map(header => obj[header] || ''))
    ];
    
    const response = await sheets.spreadsheets.values.update({
      spreadsheetId: config.SPREADSHEET_ID,
      range: `${sheetName}!A1`,
      valueInputOption: 'RAW',
      resource: { values: rows }
    });
    
    console.log(`Escritura exitosa en ${sheetName}: ${response.data.updatedCells} celdas actualizadas`);
    return response.data;
  } catch (error) {
    console.error(`Error escribiendo en hoja ${sheetName}:`, error.message);
    throw error;
  }
}

/**
 * Agregar una fila al final de una hoja
 * @param {string} sheetName - Nombre de la hoja
 * @param {Object} data - Objeto con los datos
 */
async function appendRow(sheetName, data) {
  try {
    // Leer la hoja para obtener los headers
    const existingData = await readSheet(sheetName);
    
    // Si la hoja está vacía, necesitamos los headers
    let headers;
    if (existingData.length === 0) {
      headers = Object.keys(data);
      // Escribir headers primero
      await sheets.spreadsheets.values.update({
        spreadsheetId: config.SPREADSHEET_ID,
        range: `${sheetName}!A1`,
        valueInputOption: 'RAW',
        resource: { values: [headers] }
      });
    } else {
      headers = Object.keys(existingData[0]);
    }
    
    // Convertir objeto a fila
    const row = headers.map(header => data[header] || '');
    
    const response = await sheets.spreadsheets.values.append({
      spreadsheetId: config.SPREADSHEET_ID,
      range: `${sheetName}!A:A`,
      valueInputOption: 'RAW',
      insertDataOption: 'INSERT_ROWS',
      resource: { values: [row] }
    });
    
    console.log(`Fila agregada en ${sheetName}`);
    return response.data;
  } catch (error) {
    console.error(`Error agregando fila en ${sheetName}:`, error.message);
    throw error;
  }
}

/**
 * Actualizar una fila específica
 * @param {string} sheetName - Nombre de la hoja
 * @param {string} idField - Campo que identifica la fila (ej: 'id')
 * @param {string|number} idValue - Valor del ID a buscar
 * @param {Object} newData - Nuevos datos
 */
async function updateRow(sheetName, idField, idValue, newData) {
  try {
    // Leer todos los datos
    const allData = await readSheet(sheetName);
    
    // Encontrar el índice de la fila a actualizar
    const rowIndex = allData.findIndex(row => String(row[idField]) === String(idValue));
    
    if (rowIndex === -1) {
      throw new Error(`No se encontró fila con ${idField}=${idValue} en ${sheetName}`);
    }
    
    // Actualizar el objeto
    allData[rowIndex] = { ...allData[rowIndex], ...newData };
    
    // Reescribir toda la hoja
    await writeSheet(sheetName, allData);
    
    console.log(`Fila actualizada en ${sheetName}: ${idField}=${idValue}`);
    return allData[rowIndex];
  } catch (error) {
    console.error(`Error actualizando fila en ${sheetName}:`, error.message);
    throw error;
  }
}

/**
 * Eliminar una fila
 * @param {string} sheetName - Nombre de la hoja
 * @param {string} idField - Campo que identifica la fila
 * @param {string|number} idValue - Valor del ID
 */
async function deleteRow(sheetName, idField, idValue) {
  try {
    // Leer todos los datos
    const allData = await readSheet(sheetName);
    
    // Filtrar la fila a eliminar
    const filteredData = allData.filter(row => String(row[idField]) !== String(idValue));
    
    if (filteredData.length === allData.length) {
      throw new Error(`No se encontró fila con ${idField}=${idValue} en ${sheetName}`);
    }
    
    // Reescribir toda la hoja
    await writeSheet(sheetName, filteredData);
    
    console.log(`Fila eliminada en ${sheetName}: ${idField}=${idValue}`);
    return true;
  } catch (error) {
    console.error(`Error eliminando fila en ${sheetName}:`, error.message);
    throw error;
  }
}

module.exports = {
  readSheet,
  writeSheet,
  appendRow,
  updateRow,
  deleteRow
};
