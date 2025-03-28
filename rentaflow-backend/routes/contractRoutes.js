const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { createContract, getContracts, updateContract, deleteContract } = require('../controllers/contractController');

router.post('/', auth, createContract);
router.get('/', auth, getContracts);
router.put('/:id', auth, updateContract);
router.delete('/:id', auth, deleteContract);

module.exports = router;