const orderRepository = require('../repositories/order.repository');

class OrderService {
  async placeOrder(userId, items) {
    await orderRepository.createOrders(userId, items);
  }

  async getOrdersByUser(userId) {
    return orderRepository.findByUserId(userId);
  }
}

module.exports = new OrderService();
