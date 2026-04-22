const pool = require('../db/connection');

class ProductRepository {
  async findAll() {
    const [rows] = await pool.query('SELECT * FROM productslist');
    return rows;
  }

  async search(query) {
    if (!query) return this.findAll();
    const [rows] = await pool.query(
      'SELECT * FROM productslist WHERE title LIKE ?',
      [`%${query}%`]
    );
    return rows;
  }

  async add(productData) {
    const { title, description, category, price, thumbnail } = productData;
    const [result] = await pool.query(
      'INSERT INTO productslist (title, description, category, price, thumbnail) VALUES (?, ?, ?, ?, ?)',
      [title, description, category, price, thumbnail]
    );
    return { id: result.insertId, ...productData };
  }
}

module.exports = new ProductRepository();
