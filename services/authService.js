const pool = require('../db/index');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

async function registerUser({ name, email, password, role }) {
  const client = await pool.connect();
  try {
    const res = await client.query('SELECT id FROM users WHERE email = $1', [email]);
    if (res.rows.length > 0) {
      throw new Error('User already exists');
    }
    const hashed = await bcrypt.hash(password, 10);
    const insert = await client.query(
      'INSERT INTO users (name, email, password, role) VALUES ($1,$2,$3,$4) RETURNING id, role',
      [name, email, hashed, role || 'user']
    );
    const user = insert.rows[0];
    const token = jwt.sign({ id: user.id, role: user.role }, process.env.TOKEN_SECRET, { expiresIn: '1h' });
    return token;
  } finally {
    client.release();
  }
}

async function loginUser({ email, password }) {
  const client = await pool.connect();
  try {
    const res = await client.query('SELECT id, password, role FROM users WHERE email = $1', [email]);
    if (res.rows.length === 0) throw new Error('Invalid credentials');
    const user = res.rows[0];
    const match = await bcrypt.compare(password, user.password);
    if (!match) throw new Error('Invalid credentials');
    const token = jwt.sign({ id: user.id, role: user.role }, process.env.TOKEN_SECRET, { expiresIn: '1h' });
    return token;
  } finally {
    client.release();
  }
}

module.exports = { registerUser, loginUser };