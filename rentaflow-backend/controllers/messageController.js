const Message = require('../models/Message');

const sendMessage = async (req, res) => {
  const { receiver, content } = req.body;
  try {
    const message = new Message({
      sender: req.user,
      receiver,
      content,
    });
    await message.save();
    res.status(201).json(message);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const getMessages = async (req, res) => {
  try {
    const userId = req.user;
    const messages = await Message.find({
      $or: [
        { sender: userId },
        { receiver: userId },
      ],
    })
      .populate('sender', 'name email')
      .populate('receiver', 'name email')
      .sort('timestamp');
    res.json(messages.map(msg => ({
      id: msg._id,
      title: `Message from ${msg.sender.name}`,
      content: msg.content,
      read: msg.read,
      date: msg.timestamp.toISOString().split('T')[0],
    })));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const markMessageAsRead = async (req, res) => {
  const { messageId, userId } = req.body;
  try {
    const message = await Message.findById(messageId);
    if (!message) return res.status(404).json({ msg: 'Message not found' });
    if (message.receiver.toString() !== userId) {
      return res.status(403).json({ msg: 'Unauthorized' });
    }
    message.read = true;
    await message.save();
    res.json({ msg: 'Message marked as read' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const replyToMessage = async (req, res) => {
  const { messageId, userId, content } = req.body;
  try {
    const originalMessage = await Message.findById(messageId);
    if (!originalMessage) return res.status(404).json({ msg: 'Message not found' });
    if (originalMessage.receiver.toString() !== userId) {
      return res.status(403).json({ msg: 'Unauthorized' });
    }
    const reply = new Message({
      sender: userId,
      receiver: originalMessage.sender,
      content,
    });
    await reply.save();
    res.status(201).json(reply);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = { sendMessage, getMessages, markMessageAsRead, replyToMessage };