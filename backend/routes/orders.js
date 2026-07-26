const express = require('express');
const db = require('../db');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

router.get('/', authMiddleware, async (req, res) => {
  try {
    const { statut } = req.query;
    let query = 'SELECT * FROM orders';
    const params = [];
    let paramIndex = 1;

    if (statut) {
      query += ` WHERE statut = $${paramIndex++}`;
      params.push(statut);
    }

    query += ' ORDER BY created_at DESC';

    const orders = await db.all(query, params);

    const ordersWithItems = await Promise.all(orders.map(async (order) => {
      const items = await db.all(`
        SELECT oi.*, p.nom as product_nom, p.image_url
        FROM order_items oi
        LEFT JOIN products p ON oi.product_id = p.id
        WHERE oi.order_id = $1
      `, [order.id]);
      return { ...order, items };
    }));

    res.json(ordersWithItems);
  } catch (error) {
    console.error('Get orders error:', error);
    res.status(500).json({ error: 'Erreur serveur.' });
  }
});

router.get('/stats/count', authMiddleware, async (req, res) => {
  try {
    const totalOrders = await db.get('SELECT COUNT(*) as count FROM orders');
    const totalProducts = await db.get('SELECT COUNT(*) as count FROM products');
    const pendingOrders = await db.get("SELECT COUNT(*) as count FROM orders WHERE statut = 'en attente'");
    const totalRevenue = await db.get("SELECT COALESCE(SUM(total), 0) as total FROM orders WHERE statut != 'annulée'");

    res.json({
      totalOrders: totalOrders.count,
      totalProducts: totalProducts.count,
      pendingOrders: pendingOrders.count,
      totalRevenue: totalRevenue.total
    });
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({ error: 'Erreur serveur.' });
  }
});

router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const order = await db.get('SELECT * FROM orders WHERE id = $1', [req.params.id]);
    if (!order) {
      return res.status(404).json({ error: 'Commande non trouvée.' });
    }

    const items = await db.all(`
      SELECT oi.*, p.nom as product_nom, p.image_url
      FROM order_items oi
      LEFT JOIN products p ON oi.product_id = p.id
      WHERE oi.order_id = $1
    `, [order.id]);

    res.json({ ...order, items });
  } catch (error) {
    console.error('Get order error:', error);
    res.status(500).json({ error: 'Erreur serveur.' });
  }
});

router.post('/', async (req, res) => {
  try {
    const { nom_client, telephone, adresse, ville, items } = req.body;

    if (!nom_client || !telephone || !adresse || !ville || !items || !items.length) {
      return res.status(400).json({ error: 'Tous les champs sont requis et le panier ne peut pas être vide.' });
    }

    const orderResult = await db.transaction(async (client) => {
      let total = 0;

      for (const item of items) {
        const product = await client.query('SELECT * FROM products WHERE id = $1', [item.product_id]);
        if (product.rows.length === 0) {
          throw new Error(`Produit ${item.product_id} non trouvé.`);
        }
        const p = product.rows[0];
        if (p.stock < item.quantite) {
          throw new Error(`Stock insuffisant pour "${p.nom}". Disponible: ${p.stock}`);
        }
        total += p.prix * item.quantite;
      }

      const orderRes = await client.query(
        'INSERT INTO orders (nom_client, telephone, adresse, ville) VALUES ($1, $2, $3, $4) RETURNING id',
        [nom_client, telephone, adresse, ville]
      );
      const orderId = orderRes.rows[0].id;

      for (const item of items) {
        const product = await client.query('SELECT * FROM products WHERE id = $1', [item.product_id]);
        const p = product.rows[0];
        await client.query(
          'INSERT INTO order_items (order_id, product_id, quantite, prix_unitaire) VALUES ($1, $2, $3, $4)',
          [orderId, item.product_id, item.quantite, p.prix]
        );
        await client.query(
          'UPDATE products SET stock = stock - $1 WHERE id = $2 AND stock >= $1',
          [item.quantite, item.product_id]
        );
      }

      await client.query('UPDATE orders SET total = $1 WHERE id = $2', [total, orderId]);
      return orderId;
    });

    const order = await db.get('SELECT * FROM orders WHERE id = $1', [orderResult]);
    const orderItems = await db.all(`
      SELECT oi.*, p.nom as product_nom
      FROM order_items oi
      LEFT JOIN products p ON oi.product_id = p.id
      WHERE oi.order_id = $1
    `, [orderResult]);
    res.status(201).json({ ...order, items: orderItems });
  } catch (error) {
    console.error('Create order error:', error);
    res.status(400).json({ error: error.message });
  }
});

router.patch('/:id/statut', authMiddleware, async (req, res) => {
  try {
    const { statut } = req.body;
    const validStatuts = ['en attente', 'confirmée', 'livrée', 'annulée'];

    if (!statut || !validStatuts.includes(statut)) {
      return res.status(400).json({ error: `Statut invalide. Valeurs acceptées: ${validStatuts.join(', ')}` });
    }

    const order = await db.get('SELECT * FROM orders WHERE id = $1', [req.params.id]);
    if (!order) {
      return res.status(404).json({ error: 'Commande non trouvée.' });
    }

    await db.run('UPDATE orders SET statut = $1 WHERE id = $2', [statut, req.params.id]);
    const updated = await db.get('SELECT * FROM orders WHERE id = $1', [req.params.id]);
    res.json(updated);
  } catch (error) {
    console.error('Update order statut error:', error);
    res.status(500).json({ error: 'Erreur serveur.' });
  }
});

module.exports = router;
