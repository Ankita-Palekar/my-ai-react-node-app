const productService = require('../services/product.service');
const authService = require('../services/auth.service');
const orderService = require('../services/order.service');

const rootValue = {
  products: async ({ search }) => {
    return search
      ? productService.searchProducts(search)
      : productService.getAllProducts();
  },

  orders: async ({ userId }) => {
    return orderService.getOrdersByUser(userId);
  },

  signup: async ({ email, password }) => {
    return authService.signup(email, password);
  },

  signin: async ({ email, password }) => {
    return authService.signin(email, password);
  },

  placeOrder: async ({ userId, items }) => {
    await orderService.placeOrder(userId, items);
    return true;
  },
};

module.exports = rootValue;
