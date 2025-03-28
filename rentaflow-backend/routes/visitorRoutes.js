const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { createVisitorLog, getVisitorLogs, addVisitor, deleteVisitor } = require('../controllers/visitorController');

router.post('/', auth, createVisitorLog);
router.get('/', auth, getVisitorLogs);
router.post('/add', auth, addVisitor);
router.post('/delete', auth, deleteVisitor);

module.exports = router;