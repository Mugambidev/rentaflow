const { after, before, beforeEach, test } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

const config = require('../config');

config.jwtSecret = 'a-secret-that-is-only-used-in-tests';

const createApp = require('../app');
const Contract = require('../models/Contract');
const User = require('../models/User');
const { today } = require('../utils');

let database;
let server;
let base;
let landlord;
let tenant;
let stranger;
let contract;

const listen = (app) => new Promise((resolve) => {
  const listening = app.listen(0, '127.0.0.1', () => resolve(listening));
});

async function call(user, method, path, body) {
  const response = await fetch(base + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(user && { Authorization: `Bearer ${user.token}` }) },
    body: body && JSON.stringify(body),
  });
  const content = await response.text();
  return { status: response.status, body: content ? JSON.parse(content) : null };
}

async function expectStatus(status, ...request) {
  const response = await call(...request);
  assert.equal(response.status, status, `${request[1]} ${request[2]}: ${JSON.stringify(response.body)}`);
  return response.body;
}

const account = (name, extra) =>
  ({ name, email: `${name}@example.com`, password: 'long-enough', ...extra });
const signUp = (name, extra) => expectStatus(201, null, 'POST', '/auth/register', account(name, extra));
const terms = { title: 'Flat 1', price: 1000, startDate: '2020-01-01', endDate: '2999-01-01' };
const payment = (extra) =>
  ({ contract: contract.id, amount: 400, month: today().slice(0, 7), method: 'mpesa', reference: 'ABC123', ...extra });

before(async () => {
  database = process.env.TEST_MONGO_URI ? null : await MongoMemoryServer.create();
  await mongoose.connect(process.env.TEST_MONGO_URI || database.getUri(), { dbName: 'rentaflow-test' });
  server = await listen(createApp({ loginLimit: 1000 }));
  base = `http://127.0.0.1:${server.address().port}/api`;
});

after(async () => {
  server.close();
  await mongoose.disconnect();
  await database?.stop();
});

beforeEach(async () => {
  await Promise.all(Object.values(mongoose.models).map(async (model) => {
    await model.init();
    await model.deleteMany({});
  }));
  landlord = await signUp('landlord', { role: 'owner' });
  stranger = await signUp('stranger', { role: 'owner' });
  contract = await expectStatus(201, landlord, 'POST', '/contracts', terms);
  tenant = await signUp('tenant', { role: 'renter', inviteCode: contract.inviteCode });
});

test('a tenant joins with an invite code that works only once', async () => {
  const [joined] = await expectStatus(200, tenant, 'GET', '/contracts');
  assert.equal(joined.tenant, 'tenant');
  assert.equal(joined.inviteCode, undefined);
  await expectStatus(400, null, 'POST', '/auth/register', account('late', { role: 'renter', inviteCode: contract.inviteCode }));
  assert.equal(await User.countDocuments({ email: 'late@example.com' }), 0);
});

test('two people racing for one invite code: only one gets in', async () => {
  const { inviteCode } = await expectStatus(201, landlord, 'POST', '/contracts', terms);
  const results = await Promise.all(['one', 'two'].map((name) =>
    call(null, 'POST', '/auth/register', account(name, { role: 'renter', inviteCode }))));
  assert.deepEqual(results.map((result) => result.status).sort(), [201, 400]);
});

test('a contract created with a tenant has no invite code', async () => {
  const made = await Contract.create({ ...terms, owner: landlord.user.id, renter: tenant.user.id });
  assert.equal(made.inviteCode, undefined);
});

test('sign-up rejects bad details', async () => {
  for (const extra of [{ password: 'short' }, { email: 'nope' }, { role: 'admin' }, { name: '' }, { password: 'x'.repeat(73) }]) {
    await expectStatus(400, null, 'POST', '/auth/register', account('new', { role: 'owner', ...extra }));
  }
  await expectStatus(409, null, 'POST', '/auth/register', account('landlord', { role: 'owner' }));
});

test('login needs the right password and never returns the hash', async () => {
  const body = await expectStatus(200, null, 'POST', '/auth/login', { email: 'Landlord@Example.com', password: 'long-enough' });
  assert.deepEqual(Object.keys(body.user).sort(), ['email', 'id', 'name', 'role']);
  await expectStatus(401, null, 'POST', '/auth/login', { email: 'landlord@example.com', password: 'wrong-password' });
  await expectStatus(400, null, 'POST', '/auth/login', { email: { $gt: '' }, password: 'long-enough' });
});

test('every private route needs a valid token', async () => {
  for (const path of ['/contracts', '/dashboard', '/messages', '/payments', '/visitors']) {
    await expectStatus(401, null, 'GET', path);
    await expectStatus(401, { token: 'made.up.token' }, 'GET', path);
  }
});

test('strangers cannot see or change a contract', async () => {
  for (const path of ['/contracts', '/messages', '/payments', '/visitors']) {
    assert.deepEqual(await expectStatus(200, stranger, 'GET', path), []);
  }
  await expectStatus(404, stranger, 'PUT', `/contracts/${contract.id}`, terms);
  await expectStatus(404, stranger, 'POST', `/contracts/${contract.id}/end`);
  await expectStatus(404, stranger, 'POST', '/messages', { contract: contract.id, content: 'Hi' });
  await expectStatus(404, stranger, 'POST', '/visitors', { contract: contract.id, name: 'A', date: today(), time: '10:00' });
});

test('tenants cannot manage contracts', async () => {
  await expectStatus(403, tenant, 'POST', '/contracts', terms);
  await expectStatus(403, tenant, 'PUT', `/contracts/${contract.id}`, { ...terms, price: 1 });
  await expectStatus(403, tenant, 'POST', `/contracts/${contract.id}/end`);
});

test('editing a contract cannot change its owner or tenant', async () => {
  await expectStatus(200, landlord, 'PUT', `/contracts/${contract.id}`,
    { ...terms, price: 1200, owner: stranger.user.id, renter: stranger.user.id });
  const saved = await Contract.findById(contract.id);
  assert.equal(saved.price, 1200);
  assert.equal(String(saved.owner), landlord.user.id);
  assert.equal(String(saved.renter), tenant.user.id);
});

test('contracts need sensible details, and past ones show as expired', async () => {
  for (const extra of [{ price: -5 }, { price: 'lots' }, { startDate: '2026-02-30' }, { endDate: '2019-01-01' }, { title: ' ' }]) {
    await expectStatus(400, landlord, 'POST', '/contracts', { ...terms, ...extra });
  }
  const old = await expectStatus(201, landlord, 'POST', '/contracts', { ...terms, endDate: '2021-01-01' });
  assert.equal(old.status, 'expired');
});

test('a payment counts only after the landlord confirms it', async () => {
  const owed = async () => (await expectStatus(200, tenant, 'GET', '/dashboard')).rentOutstanding;
  assert.equal(await owed(), 1000);

  const reported = await expectStatus(201, tenant, 'POST', '/payments', payment({ status: 'confirmed' }));
  assert.equal(reported.status, 'pending');
  assert.equal(await owed(), 1000);

  await expectStatus(403, tenant, 'POST', `/payments/${reported.id}/confirm`);
  await expectStatus(404, stranger, 'POST', `/payments/${reported.id}/confirm`);
  await expectStatus(200, landlord, 'POST', `/payments/${reported.id}/confirm`);
  assert.equal(await owed(), 600);
  await expectStatus(404, landlord, 'POST', `/payments/${reported.id}/reject`);
});

test('rejected payments and other months do not reduce the rent owed', async () => {
  const wrong = await expectStatus(201, tenant, 'POST', '/payments', payment());
  await expectStatus(200, landlord, 'POST', `/payments/${wrong.id}/reject`);
  const earlier = await expectStatus(201, tenant, 'POST', '/payments', payment({ month: '2020-01' }));
  await expectStatus(200, landlord, 'POST', `/payments/${earlier.id}/confirm`);
  assert.equal((await expectStatus(200, landlord, 'GET', '/dashboard')).rentOutstanding, 1000);
});

test('payments need valid details', async () => {
  for (const extra of [{ amount: 0 }, { month: '2026-13' }, { method: 'paypal' }, { reference: '' }]) {
    await expectStatus(400, tenant, 'POST', '/payments', payment(extra));
  }
  await expectStatus(201, tenant, 'POST', '/payments', payment({ method: 'cash', reference: '' }));
  await expectStatus(403, landlord, 'POST', '/payments', payment());
});

test('messages go to the other person on the contract', async () => {
  const { id } = await expectStatus(201, tenant, 'POST', '/messages',
    { contract: contract.id, content: 'The tap leaks', receiver: stranger.user.id });
  const [received] = await expectStatus(200, landlord, 'GET', '/messages');
  assert.deepEqual([received.from, received.content, received.read], ['tenant', 'The tap leaks', false]);
  await expectStatus(404, tenant, 'POST', `/messages/${id}/read`);
  await expectStatus(204, landlord, 'POST', `/messages/${id}/read`);
  assert.equal((await expectStatus(200, landlord, 'GET', '/dashboard')).unreadMessages, 0);
});

test('visitors keep the date and time entered, and strangers cannot remove them', async () => {
  const { id } = await expectStatus(201, tenant, 'POST', '/visitors',
    { contract: contract.id, name: 'Amina', date: today(), time: '00:30' });
  const [visitor] = await expectStatus(200, landlord, 'GET', '/visitors');
  assert.deepEqual([visitor.date, visitor.time], [today(), '00:30']);
  await expectStatus(404, stranger, 'DELETE', `/visitors/${id}`);
  await expectStatus(204, tenant, 'DELETE', `/visitors/${id}`);
  await expectStatus(400, tenant, 'DELETE', '/visitors/not-an-id');
});

test('ending a contract cancels its invite code and its rent', async () => {
  const other = await expectStatus(201, landlord, 'POST', '/contracts', terms);
  await expectStatus(200, landlord, 'POST', `/contracts/${other.id}/end`);
  await expectStatus(400, null, 'POST', '/auth/register', account('late', { role: 'renter', inviteCode: other.inviteCode }));
  await expectStatus(200, landlord, 'POST', `/contracts/${contract.id}/end`);
  assert.equal((await expectStatus(200, landlord, 'GET', '/dashboard')).rentOutstanding, 0);
});

test('the website is served but backend files are not', async () => {
  const site = base.replace('/api', '');
  for (const path of ['/', '/js/app.js', '/css/style.css']) assert.equal((await fetch(site + path)).status, 200);
  for (const path of ['/rentaflow-backend/.env', '/rentaflow-backend/config.js', '/js/..%2frentaflow-backend/config.js', '/.git/config']) {
    assert.equal((await fetch(site + path)).status, 404, path);
  }
});

test('repeated login attempts are blocked', async () => {
  const strict = await listen(createApp({ loginLimit: 2 }));
  const attempt = () => fetch(`http://127.0.0.1:${strict.address().port}/api/auth/login`, { method: 'POST' });
  const statuses = [(await attempt()).status, (await attempt()).status, (await attempt()).status];
  strict.close();
  assert.equal(statuses[2], 429);
});
