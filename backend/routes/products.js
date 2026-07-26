const express = require('express');
const multer = require('multer');
const path = require('path');
const crypto = require('crypto');
const db = require('../db');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

const isProd = process.env.NODE_ENV === 'production';

const storage = isProd
  ? multer.memoryStorage()
  : multer.diskStorage({
      destination: (req, file, cb) => {
        cb(null, path.join(__dirname, '..', 'uploads'));
      },
      filename: (req, file, cb) => {
        const ext = path.extname(file.originalname);
        cb(null, `${crypto.randomUUID()}${ext}`);
      }
    });

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = /jpeg|jpg|png|webp|gif/;
    const ext = allowed.test(path.extname(file.originalname).toLowerCase());
    const mime = allowed.test(file.mimetype);
    if (ext && mime) {
      cb(null, true);
    } else {
      cb(new Error('Seules les images (jpg, png, webp, gif) sont acceptées.'));
    }
  }
});

router.get('/', async (req, res) => {
  try {
    const { categorie_id, search, featured } = req.query;
    let query = `
      SELECT p.*, c.nom as categorie_nom
      FROM products p
      LEFT JOIN categories c ON p.categorie_id = c.id
      WHERE 1=1
    `;
    const params = [];
    let paramIndex = 1;

    if (categorie_id) {
      query += ` AND p.categorie_id = $${paramIndex++}`;
      params.push(categorie_id);
    }

    if (search) {
      query += ` AND (p.nom ILIKE $${paramIndex} OR p.description ILIKE $${paramIndex})`;
      params.push(`%${search}%`);
      paramIndex++;
    }

    if (featured === 'true') {
      query += ' AND p.featured = 1';
    }

    query += ' ORDER BY p.created_at DESC';

    const products = await db.all(query, params);
    res.json(products);
  } catch (error) {
    console.error('Get products error:', error);
    res.status(500).json({ error: 'Erreur serveur.' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const product = await db.get(`
      SELECT p.*, c.nom as categorie_nom
      FROM products p
      LEFT JOIN categories c ON p.categorie_id = c.id
      WHERE p.id = $1
    `, [req.params.id]);

    if (!product) {
      return res.status(404).json({ error: 'Produit non trouvé.' });
    }
    res.json(product);
  } catch (error) {
    console.error('Get product error:', error);
    res.status(500).json({ error: 'Erreur serveur.' });
  }
});

router.post('/', authMiddleware, upload.single('image'), async (req, res) => {
  try {
    const { nom, description, prix, categorie_id, stock, featured } = req.body;

    if (!nom || !prix || !categorie_id) {
      return res.status(400).json({ error: 'Nom, prix et catégorie sont requis.' });
    }

    const image_url = req.file ? `/uploads/${req.file.filename || 'memory'}` : null;

    const result = await db.run(`
      INSERT INTO products (nom, description, prix, categorie_id, image_url, stock, featured)
      VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id
    `, [
      nom,
      description || '',
      parseFloat(prix),
      parseInt(categorie_id),
      image_url,
      parseInt(stock) || 0,
      featured === 'true' || featured === '1' ? 1 : 0
    ]);

    const product = await db.get('SELECT * FROM products WHERE id = $1', [result.lastInsertRowid]);
    res.status(201).json(product);
  } catch (error) {
    console.error('Create product error:', error);
    res.status(500).json({ error: 'Erreur serveur.' });
  }
});

router.put('/:id', authMiddleware, upload.single('image'), async (req, res) => {
  try {
    const product = await db.get('SELECT * FROM products WHERE id = $1', [req.params.id]);
    if (!product) {
      return res.status(404).json({ error: 'Produit non trouvé.' });
    }

    const { nom, description, prix, categorie_id, stock, featured } = req.body;
    let image_url = product.image_url;

    if (req.file) {
      image_url = `/uploads/${req.file.filename || 'memory'}`;
    }

    await db.run(`
      UPDATE products SET nom = $1, description = $2, prix = $3, categorie_id = $4, image_url = $5, stock = $6, featured = $7
      WHERE id = $8
    `, [
      nom || product.nom,
      description !== undefined ? description : product.description,
      prix ? parseFloat(prix) : product.prix,
      categorie_id ? parseInt(categorie_id) : product.categorie_id,
      image_url,
      stock !== undefined ? parseInt(stock) : product.stock,
      featured !== undefined ? (featured === 'true' || featured === '1' ? 1 : 0) : product.featured,
      req.params.id
    ]);

    const updated = await db.get(`
      SELECT p.*, c.nom as categorie_nom
      FROM products p
      LEFT JOIN categories c ON p.categorie_id = c.id
      WHERE p.id = $1
    `, [req.params.id]);
    res.json(updated);
  } catch (error) {
    console.error('Update product error:', error);
    res.status(500).json({ error: 'Erreur serveur.' });
  }
});

router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const product = await db.get('SELECT * FROM products WHERE id = $1', [req.params.id]);
    if (!product) {
      return res.status(404).json({ error: 'Produit non trouvé.' });
    }

    await db.run('DELETE FROM products WHERE id = $1', [req.params.id]);
    res.json({ message: 'Produit supprimé.' });
  } catch (error) {
    console.error('Delete product error:', error);
    res.status(500).json({ error: 'Erreur serveur.' });
  }
});

module.exports = router;
