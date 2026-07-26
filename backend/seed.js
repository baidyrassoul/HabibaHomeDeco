require('dotenv').config();
const db = require('./db');

const sampleProducts = [
  { nom: 'Vase Terracotta Artisanal', description: 'Vase en terre cuite artisanale, finition mate aux tons chauds. Parfait pour sublimer vos bouquets de fleurs fraîches ou séchées.', prix: 289.00, categorie_nom: 'Décoration Murale', stock: 15, featured: 1 },
  { nom: 'Lampe Pendante Rattan', description: 'Lampe pendante en rattan naturel tissé à la main. Crée une lumière douce et chaleureuse, parfaite pour une ambiance cosy.', prix: 459.00, categorie_nom: 'Luminaires', stock: 8, featured: 1 },
  { nom: 'Coussin Velours Vert Sauge', description: 'Coussin décoratif en velours vert sauge, dimensions 45x45cm. Zip amovible pour un entretien facile.', prix: 129.00, categorie_nom: 'Salon', stock: 25, featured: 1 },
  { nom: 'Set de 3 Bougeoirs Cire', description: "Ensemble de 3 bougeoirs en cire d'abeille naturelle de hauteurs différentes. Brûlure propre et parfum délicat.", prix: 179.00, categorie_nom: 'Décoration Murale', stock: 20, featured: 0 },
  { nom: 'Miroir Rond Cadre Rattan', description: 'Miroir circulaire diamètre 60cm avec cadre en rattan tissé. Style scandinave et bohème.', prix: 399.00, categorie_nom: 'Décoration Murale', stock: 10, featured: 1 },
  { nom: 'Panier Stockage Jonc', description: 'Panier de rangement en jonc naturel avec poignées. Dimensions 35x25x20cm. Multi-usage.', prix: 199.00, categorie_nom: 'Salon', stock: 18, featured: 0 },
  { nom: 'Tablier Cuisine Lin', description: 'Tablier de cuisine en lin lavé, coloris beige naturel. Ajustable, poches pratiques.', prix: 149.00, categorie_nom: 'Cuisine', stock: 30, featured: 0 },
  { nom: 'Lustre Cristal Vintage', description: 'Lustre style vintage en cristal avec finitions dorées. 6 bras pour un éclairage généreux.', prix: 899.00, categorie_nom: 'Luminaires', stock: 5, featured: 1 },
  { nom: 'Ensemble Coton Percale', description: "Set de literie en coton percale 200 fils, comprend drap-housse, taie d'oreiller et housse de couette.", prix: 599.00, categorie_nom: 'Chambre', stock: 12, featured: 0 },
  { nom: 'Horloge Murale Bois', description: 'Horlome murale en bois de noyer massif, design minimaliste. Diamètre 35cm, mécanisme silencieux.', prix: 259.00, categorie_nom: 'Décoration Murale', stock: 14, featured: 0 },
  { nom: 'Lot de 3 Plantes Artificielles', description: 'Ensemble de 3 plantes artificielles haute fidélité dans des pots en céramique beige.', prix: 329.00, categorie_nom: 'Salon', stock: 22, featured: 0 },
  { nom: 'Bougeoir Céramique Sage', description: 'Bougeoir en céramique émaillée vert sauge. Design épuré et moderne. Compatible bougies standard.', prix: 89.00, categorie_nom: 'Cuisine', stock: 35, featured: 0 }
];

async function seed() {
  await db.init();

  for (const product of sampleProducts) {
    const cat = await db.get('SELECT id FROM categories WHERE nom = $1', [product.categorie_nom]);
    if (cat) {
      await db.run(
        'INSERT INTO products (nom, description, prix, categorie_id, stock, featured) SELECT $1, $2, $3, $4, $5, $6 WHERE NOT EXISTS (SELECT 1 FROM products WHERE nom = $1)',
        [product.nom, product.description, product.prix, cat.id, product.stock, product.featured]
      );
    }
  }

  console.log('Sample products seeded successfully!');
  console.log('Inserted ' + sampleProducts.length + ' products.');
}

seed().catch(err => {
  console.error('Seed failed:', err);
  process.exit(1);
});
