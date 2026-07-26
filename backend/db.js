const { Pool } = require('pg');
const bcrypt = require('bcryptjs');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
});

pool.on('error', (err) => {
  console.error('Unexpected error on idle client', err);
});

const db = {
  query: (text, params) => pool.query(text, params),

  async get(text, params = []) {
    const result = await pool.query(text, params);
    return result.rows[0];
  },

  async all(text, params = []) {
    const result = await pool.query(text, params);
    return result.rows;
  },

  async run(text, params = []) {
    const result = await pool.query(text, params);
    return { changes: result.rowCount, lastInsertRowid: result.rows[0]?.id };
  },

  async transaction(fn) {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const result = await fn(client);
      await client.query('COMMIT');
      return result;
    } catch (e) {
      await client.query('ROLLBACK');
      throw e;
    } finally {
      client.release();
    }
  },

  async init() {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        nom TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        role TEXT DEFAULT 'admin',
        created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS categories (
        id SERIAL PRIMARY KEY,
        nom TEXT NOT NULL UNIQUE,
        created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS products (
        id SERIAL PRIMARY KEY,
        nom TEXT NOT NULL,
        description TEXT,
        prix REAL NOT NULL,
        categorie_id INTEGER NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
        image_url TEXT,
        stock INTEGER DEFAULT 0,
        featured INTEGER DEFAULT 0,
        created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS orders (
        id SERIAL PRIMARY KEY,
        nom_client TEXT NOT NULL,
        telephone TEXT NOT NULL,
        adresse TEXT NOT NULL,
        ville TEXT NOT NULL,
        statut TEXT DEFAULT 'en attente',
        total REAL DEFAULT 0,
        created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS order_items (
        id SERIAL PRIMARY KEY,
        order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
        product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
        quantite INTEGER NOT NULL,
        prix_unitaire REAL NOT NULL
      )
    `);

    const adminEmail = process.env.ADMIN_EMAIL || 'admin@habibahomedecore.com';
    const adminPassword = process.env.ADMIN_PASSWORD || 'admin123';
    const existingAdmin = await db.get('SELECT id FROM users WHERE email = $1', [adminEmail]);
    if (!existingAdmin) {
      const hashedPassword = bcrypt.hashSync(adminPassword, 10);
      await db.run(
        'INSERT INTO users (nom, email, password, role) VALUES ($1, $2, $3, $4)',
        ['Admin Habiba', adminEmail, hashedPassword, 'admin']
      );
      console.log('Admin account created: ' + adminEmail);
    }

    const defaultCategories = ['Salon', 'Cuisine', 'Chambre', 'Décoration Murale', 'Luminaires', 'Salle de Bain', 'Bureau', 'Extérieur'];
    for (const cat of defaultCategories) {
      await pool.query('INSERT INTO categories (nom) VALUES ($1) ON CONFLICT (nom) DO NOTHING', [cat]);
    }

    console.log('Database initialized.');
  },

  pool,
};

module.exports = db;
