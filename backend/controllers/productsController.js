const { validateProduct } = require('../utils/validators');
const { productQueries } = require('../db');

function listProducts(req, res) {
  try {
    const rows = productQueries.getAll.all();
    const products = rows.map((row) => ({
      id: String(row.id),
      name: row.name,
      price: row.price,
      splits: JSON.parse(row.splits),
      createdAt: row.created_at,
    }));
    res.json({ success: true, data: products });
  } catch (err) {
    console.error('Error listing products:', err);
    res.status(500).json({ success: false, message: 'Error loading products' });
  }
}

function createProduct(req, res) {
  const validation = validateProduct(req.body);
  if (!validation.valid) {
    return res.status(400).json({ success: false, message: validation.message });
  }

  try {
    const { name, price, splits } = req.body;
    const createdAt = new Date().toISOString();
    
    const result = productQueries.create.run(
      name,
      price,
      JSON.stringify(splits),
      createdAt
    );

    const product = {
      id: String(result.lastInsertRowid),
      name,
      price,
      splits,
      createdAt,
    };

    res.status(201).json({ success: true, data: product });
  } catch (err) {
    console.error('Error creating product:', err);
    res.status(500).json({ success: false, message: 'Error creating product' });
  }
}

function seedDemoProducts() {
  try {
    // Verificar si ya hay productos
    const existing = productQueries.getAll.all();
    if (existing.length > 0) {
      console.log('✅ Productos ya existen en DB');
      return;
    }

    const demoProducts = [
      {
        name: 'Curso Lightning Básico',
        price: 500,
        splits: { Kevin: 40, Daniela: 30, Aracely: 30 },
      },
      {
        name: 'Merch LNbits Hoodie',
        price: 1500,
        splits: { Kevin: 50, Daniela: 25, Aracely: 25 },
      },
      {
        name: 'Taller Zeus Wallet Pro',
        price: 1000,
        splits: { Kevin: 34, Daniela: 33, Aracely: 33 },
      },
    ];

    demoProducts.forEach((p) => {
      const createdAt = new Date().toISOString();
      productQueries.create.run(
        p.name,
        p.price,
        JSON.stringify(p.splits),
        createdAt
      );
    });
    
    console.log('✅ Productos demo creados en DB');
  } catch (err) {
    console.error('Error seeding products:', err);
  }
}

module.exports = {
  listProducts,
  createProduct,
  seedDemoProducts,
};
