const mongoose = require('mongoose');
const config = require('./config');
const createApp = require('./app');

async function start() {
  if (!config.mongoUri) throw new Error('Set MONGO_URI in rentaflow-backend/.env');
  if (!config.jwtSecret || config.jwtSecret.length < 32) {
    throw new Error('Set JWT_SECRET in rentaflow-backend/.env to at least 32 random characters');
  }
  await mongoose.connect(config.mongoUri);
  // Wait for unique indexes before accepting sign-ups
  await Promise.all(Object.values(mongoose.models).map((model) => model.init()));
  createApp().listen(config.port, () => console.log(`RentaFlow is running at http://localhost:${config.port}`));
}

start().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
