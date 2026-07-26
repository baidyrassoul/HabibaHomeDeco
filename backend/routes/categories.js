const express = require('express');
const db = require('../db');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const categories = await db.all('SELECT * FROM categories ORDER BY nom');
    res.json(categories);
  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({ error: 'Erreur serveur.' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const category = await db.get('SELECT * FROM categories WHERE id = $1', [req.params.id]);
    if (!category) {
      return res.status(404).json({ error: 'Catégorie non trouvée.' });
    }
    res.json(category);
  } catch (error) {
    console.error('Get category error:', error);
    res.status(500).json({ error: 'Erreur serveur.' });
  }
});

router.post('/', authMiddleware, async (req, res) => {
  try {
    const { nom } = req.body;
    if (!nom) {
      return res.status(400).json({ error: 'Le nom est requis.' });
    }

    const result = await db.run(
      'INSERT INTO categories (nom) VALUES ($1) RETURNING id',
      [nom]
    );
    const category = await db.get('SELECT * FROM categories WHERE id = $1', [result.lastInsertRowid]);
    res.status(201).json(category);
  } catch (error) {
    if (error.code === '23505') {
      return res.status(400).json({ error: 'Cette catégorie existe déjà.' });
    }
    console.error('Create category error:', error);
    res.status(500).json({ error: 'Erreur serveur.' });
  }
});

router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const { nom } = req.body;
    if (!nom) {
      return res.status(400).json({ error: 'Le nom est requis.' });
    }

    const category = await db.get('SELECT * FROM categories WHERE id = $1', [req.params.id]);
    if (!category) {
      return res.status(404).json({ error: 'Catégorie non trouvée.' });
    }

    await db.run('UPDATE categories SET nom = $1 WHERE id = $2', [nom, req.params.id]);
    const updated = await db.get('SELECT * FROM categories WHERE id = $1', [req.params.id]);
    res.json(updated);
  } catch (error) {
    if (error.code === '23505') {
      return res.status(400).json({ error: 'Ce nom de catégorie existe déjà.' });
    }
    console.error('Update category error:', error);
    res.status(500).json({ error: 'Erreur serveur.' });
  }
});

router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const category = await db.get('SELECT * FROM categories WHERE id = $1', [req.params.id]);
    if (!category) {
      return res.status(404).json({ error: 'Catégorie non trouvée.' });
    }

    await db.run('DELETE FROM categories WHERE id = $1', [req.params.id]);
    res.json({ message: 'Catégorie supprimée.' });
  } catch (error) {
    console.error('Delete category error:', error);
    res.status(500).json({ error: 'Erreur serveur.' });
  }
});

module.exports = router;
