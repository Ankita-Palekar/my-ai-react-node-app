const express = require('express');
const router = express.Router();
const orderController = require('../controllers/order.controller');

router.post('/', orderController.create);
router.get('/:userId', orderController.getByUser);

module.exports = router;
