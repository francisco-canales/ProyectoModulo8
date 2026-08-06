const express = require('express');
require('dotenv').config();

const pool = require('./db');
const { health, SCHEMA } = require('./monitoring');
const productosRouter = require('./routes/productos');

const app = express();
app.use(express.json());

app.get('/health', async (_req, res) => {
  const h = await health();
  res.status(h.status === 'ok' ? 200 : 503).json(h);
});

app.get('/', (_req, res) => {
  res.json({
    name: 'API Módulo 8',
    message: 'API REST con Express y PostgreSQL',
    endpoints: ['GET /health', 'GET /productos', 'GET /productos/:id', 'POST /productos'],
  });
});

app.use('/productos', productosRouter);

app.use((req, res) => {
  res.status(404).json({ error: 'Ruta no encontrada' });
});

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: 'Error interno del servidor' });
});

const PORT = process.env.PORT || 3000;

async function start() {
  try {
    await pool.query(SCHEMA);
    app.listen(PORT, () => {
      console.log(`API escuchando en el puerto ${PORT}`);
    });
  } catch (err) {
    console.error('No se pudo iniciar la base de datos:', err.message);
    process.exit(1);
  }
}

if (require.main === module) {
  start();
}

module.exports = { app, start };
