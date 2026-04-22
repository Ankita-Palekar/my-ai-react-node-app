const pool = require('../db/connection');

class OrderRepository {
  async createOrders(userId, items) {
    const values = items.map(item => [userId, item.productId, item.quantity]);
    await pool.query(
      'INSERT INTO user_orders (user_id, product_id, quantity) VALUES ?',
      [values]
    );
  }

  async findByUserId(userId) {
    const [rows] = await pool.query(
      `SELECT uo.order_id, uo.product_id, uo.quantity, uo.order_date,
              p.title, p.price, p.thumbnail
       FROM user_orders uo
       JOIN productslist p ON p.id = uo.product_id
       WHERE uo.user_id = ?
       ORDER BY uo.order_date DESC`,
      [userId]
    );
    return rows;
  }
}

module.exports = new OrderRepository();
