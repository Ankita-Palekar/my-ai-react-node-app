const express = require('express');
const router = express.Router();
const productController = require('../controllers/product.controller');

router.get('/', productController.getAll);
router.get('/search', productController.search);
router.post('/', productController.create);

module.exports = router;
