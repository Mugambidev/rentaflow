// Runs RentaFlow with sample data and a temporary database. Everything is lost when it stops.
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const config = require('./config');

config.jwtSecret = crypto.randomBytes(32).toString('hex');

const createApp = require('./app');
const Contract = require('./models/Contract');
const Message = require('./models/Message');
const Payment = require('./models/Payment');
const User = require('./models/User');
const Visitor = require('./models/Visitor');
const { today } = require('./utils');

async function seed() {
  const password = await bcrypt.hash('demo-password', 10);
  const [landlord, tenant] = await User.create([
    { name: 'Wanjiru Kamau', email: 'landlord@example.com', password, role: 'owner' },
    { name: 'Brian Otieno', email: 'tenant@example.com', password, role: 'renter' },
  ]);
  const year = Number(today().slice(0, 4));
  const dates = { startDate: `${year}-01-01`, endDate: `${year + 1}-12-31` };
  const flat = await Contract.create({
    title: 'Flat 4B, Riverside Court', price: 32500, owner: landlord, renter: tenant, ...dates,
  });
  await Contract.create({ title: 'Flat 2A, Riverside Court', price: 28000, owner: landlord, ...dates });
  const month = today().slice(0, 7);
  const payment = { contract: flat, user: tenant, month };
  await Payment.create({ ...payment, amount: 20000, method: 'mpesa', reference: 'SAMPLE1234', status: 'confirmed' });
  await Payment.create({ ...payment, amount: 12500, method: 'bank', reference: 'SAMPLE-BANK-01' });
  await Message.create({
    contract: flat, sender: landlord, receiver: tenant, content: 'The water will be off on Saturday morning for repairs.',
  });
  await Message.create({
    contract: flat, sender: tenant, receiver: landlord, content: 'The kitchen tap is leaking. Could someone take a look?',
  });
  await Visitor.create({ contract: flat, visitorName: 'Amina Hassan', visitDate: today(), visitTime: '15:30' });
}

async function start() {
  const database = await MongoMemoryServer.create();
  await mongoose.connect(database.getUri());
  await Promise.all(Object.values(mongoose.models).map((model) => model.init()));
  await seed();
  const server = createApp().listen(config.port, '127.0.0.1', () => {
    console.log(`RentaFlow demo: http://localhost:${config.port}`);
    console.log('Log in as landlord@example.com or tenant@example.com with the password demo-password');
  });
  const stop = async () => {
    server.close();
    await mongoose.disconnect();
    await database.stop();
    process.exit(0);
  };
  process.on('SIGINT', stop);
  process.on('SIGTERM', stop);
}

start().catch((error) => {
  console.error(error);
  process.exit(1);
});
