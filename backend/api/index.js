const express = require('express');
const cors = require('cors');
const path = require('path');

const db = require('../db');

const authRoutes = require('../routes/auth');
const categoriesRoutes = require('../routes/categories');
const productsRoutes = require('../routes/products');
const ordersRoutes = require('../routes/orders');

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/categories', categoriesRoutes);
app.use('/api/products', productsRoutes);
app.use('/api/orders', ordersRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Habiba Home Deco API is running' });
});

let initialized = false;

module.exports = async (req, res) => {
  if (!initialized) {
    await db.init();
    initialized = true;
  }
  return app(req, res);
};
