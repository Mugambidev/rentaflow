const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { createPayment, getPayments, processPayment, generateReceipt } = require('../controllers/paymentController');

router.post('/', auth, createPayment);
router.get('/', auth, getPayments);
router.post('/process', auth, processPayment);
router.get('/receipt/:paymentId', auth, generateReceipt);

module.exports = router;