require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const db = require('./db');

const authRoutes = require('./routes/auth');
const categoriesRoutes = require('./routes/categories');
const productsRoutes = require('./routes/products');
const ordersRoutes = require('./routes/orders');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}
app.use('/uploads', express.static(uploadsDir));

app.use('/api/auth', authRoutes);
app.use('/api/categories', categoriesRoutes);
app.use('/api/products', productsRoutes);
app.use('/api/orders', ordersRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Habiba Home Deco API is running' });
});

async function start() {
  await db.init();
  app.listen(PORT, () => {
    console.log('Server running on http://localhost:' + PORT);
    console.log('Admin credentials: ' + (process.env.ADMIN_EMAIL || 'admin@habibahomedecore.com') + ' / ' + (process.env.ADMIN_PASSWORD || 'admin123'));
  });
}

start().catch(err => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
