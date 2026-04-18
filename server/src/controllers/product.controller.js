const productService = require('../services/product.service');

exports.getAll = async (req, res, next) => {
  try {
    const products = await productService.getAllProducts();
    res.json({ success: true, data: products });
  } catch (err) {
    next(err);
  }
};

exports.search = async (req, res, next) => {
  try {
    const { q } = req.query;
    const products = await productService.searchProducts(q || '');
    res.json({ success: true, data: products });
  } catch (err) {
    next(err);
  }
};

exports.create = async (req, res, next) => {
  try {
    const created = await productService.addProduct(req.body);
    res.status(201).json({ success: true, data: created });
  } catch (err) {
    next(err);
  }
};
