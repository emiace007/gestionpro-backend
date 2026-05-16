🚀 GESTIONPRO BACKEND - INSTRUCCIONES
=====================================

Este es el servidor backend que conecta la app React con Google Sheets.

📋 REQUISITOS PREVIOS:
----------------------
✅ Node.js instalado (ya lo tenés - v20.15.0)
✅ Google Spreadsheet creado con las 7 hojas
✅ Google Sheets API habilitada
✅ Archivo credentials.json descargado


📦 PASO 1: INSTALAR DEPENDENCIAS
---------------------------------
1. Abrí una terminal/cmd
2. Navegá a la carpeta del backend:
   cd C:\ruta\donde\guardaste\gestionpro-backend

3. Instalá las dependencias:
   npm install

   Esto va a descargar todas las librerías necesarias.
   Tarda 1-2 minutos.


🔑 PASO 2: COPIAR CREDENCIALES
-------------------------------
1. Buscá el archivo credentials.json que descargaste de Google Cloud
2. Copialo dentro de la carpeta gestionpro-backend/
3. Debe quedar así:
   gestionpro-backend/
   ├── credentials.json  ← ACÁA
   ├── server.js
   ├── package.json
   └── ...


🚀 PASO 3: ARRANCAR EL SERVIDOR
--------------------------------
En la terminal, dentro de la carpeta gestionpro-backend/, escribí:

   npm start

Si todo está bien, vas a ver algo como:

   ╔════════════════════════════════════════╗
   ║   🚀 GestiónPro Backend INICIADO 🚀   ║
   ╠════════════════════════════════════════╣
   ║   Puerto: 3001                         ║
   ║   URL: http://localhost:3001           ║
   ╚════════════════════════════════════════╝

   ✅ Listo para recibir requests
   📊 Conectado a Google Sheets


✅ PASO 4: PROBAR QUE FUNCIONA
-------------------------------
1. Abrí tu navegador
2. Andá a: http://localhost:3001

Deberías ver un JSON con info del backend.

3. Probá el endpoint de clientes:
   http://localhost:3001/api/clientes

   Si ves "Token no proporcionado", PERFECTO! 
   Significa que el backend está pidiendo autenticación.


🔐 PASO 5: PROBAR EL LOGIN
---------------------------
1. Descargá Postman (https://postman.com) o usá Thunder Client en VS Code
2. Hacé un POST a: http://localhost:3001/api/auth/login
3. Body (JSON):
   {
     "usuario": "Anto",
     "password": "cualquier-cosa"
   }

4. Si funciona, te devuelve un token JWT.


📝 ENDPOINTS DISPONIBLES:
--------------------------
POST   /api/auth/login           → Login (no requiere token)
GET    /api/clientes             → Listar clientes
GET    /api/clientes/:id         → Un cliente
POST   /api/clientes             → Crear cliente
PUT    /api/clientes/:id         → Actualizar cliente
DELETE /api/clientes/:id         → Borrar cliente
GET    /api/tareas               → Listar tareas
GET    /api/tareas/cliente/:id   → Tareas de un cliente
POST   /api/tareas               → Crear tarea
PUT    /api/tareas/:id           → Actualizar tarea
DELETE /api/tareas/:id           → Borrar tarea


🐛 SOLUCIÓN DE PROBLEMAS:
--------------------------
❌ "Cannot find module 'express'"
   → Ejecutá: npm install

❌ "Error: Unable to read client_secret"
   → El archivo credentials.json no está en el lugar correcto

❌ "EADDRINUSE: address already in use"
   → El puerto 3001 ya está ocupado. Cambiá el puerto en config.js

❌ Error 403 al conectar a Sheets
   → Verificá que compartiste el spreadsheet con el email de la service account


📊 VERIFICAR QUE LEE GOOGLE SHEETS:
------------------------------------
Si el backend arrancó correctamente, podés hacer requests desde Postman:

1. POST a /api/auth/login con cualquier usuario
2. Copiá el token que te devuelve
3. GET a /api/clientes con header:
   Authorization: Bearer TU_TOKEN_AQUI

Deberías ver los datos de ALVAREZ y LUCHETTI!


⏭️ PRÓXIMO PASO:
-----------------
Una vez que el backend esté funcionando, te paso el frontend modificado
que se conecta a este backend en lugar de usar localStorage.


¿DUDAS?
-------
Avisame en qué paso estás y qué error te da (si hay alguno).
