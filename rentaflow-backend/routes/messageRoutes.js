const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { sendMessage, getMessages, markMessageAsRead, replyToMessage } = require('../controllers/messageController');

router.post('/', auth, sendMessage);
router.get('/', auth, getMessages);
router.post('/mark-read', auth, markMessageAsRead);
router.post('/reply', auth, replyToMessage);

module.exports = router;