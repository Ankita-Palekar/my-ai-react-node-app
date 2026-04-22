const orderService = require('../services/order.service');

exports.create = async (req, res, next) => {
  try {
    const { userId, items } = req.body;
    if (!userId || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ success: false, message: 'userId and items are required' });
    }
    await orderService.placeOrder(userId, items);
    res.status(201).json({ success: true });
  } catch (err) {
    next(err);
  }
};

exports.getByUser = async (req, res, next) => {
  try {
    const orders = await orderService.getOrdersByUser(req.params.userId);
    res.json({ success: true, data: orders });
  } catch (err) {
    next(err);
  }
};
