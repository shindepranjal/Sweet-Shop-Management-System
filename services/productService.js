const pool = require('../db/index');

async function createProduct({ name, category, price, quantity, imageUrl }) {
  const client = await pool.connect();
  try {
    const res = await client.query(
      'INSERT INTO products (name, category, price, stock, imageurl, created_at) VALUES ($1,$2,$3,$4,$5,NOW()) RETURNING *',
      [name, category, price, quantity, imageUrl]
    );
    return res.rows[0];
  } finally {
    client.release();
  }
}

async function restockProduct(productId, quantity) {
  const client = await pool.connect();
  try {
    const res = await client.query('SELECT id, stock FROM products WHERE id = $1', [productId]);
    if (res.rows.length === 0) throw new Error('Product not found');
    const current = res.rows[0].stock || 0;
    const updated = await client.query('UPDATE products SET stock = $1 WHERE id = $2 RETURNING *', [current + parseInt(quantity), productId]);
    return updated.rows[0];
  } finally {
    client.release();
  }
}

async function getAllProducts() {
  const client = await pool.connect();
  try {
    const res = await client.query('SELECT * FROM products ORDER BY created_at DESC');
    return res.rows;
  } finally {
    client.release();
  }
}

async function getProductById(id) {
  const client = await pool.connect();
  try {
    const res = await client.query('SELECT * FROM products WHERE id = $1', [id]);
    return res.rows[0];
  } finally {
    client.release();
  }
}

module.exports = { createProduct, restockProduct, getAllProducts, getProductById };