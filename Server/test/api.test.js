const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { after, before, beforeEach, test } = require('node:test');
const { MongoMemoryServer } = require('mongodb-memory-server');
const mongoose = require('mongoose');
const request = require('supertest');

const createApp = require('../app');
const connectDB = require('../config/database');
const Contact = require('../models/Contact');
const Register = require('../models/Register');

const SITE = 'https://site.example';
const application = {
    fullName: 'Asha Roy',
    email: 'Asha@Example.com',
    department: 'Computer Science',
    yop: '2026',
    domain: 'AI/ML',
    driveLink: 'https://drive.example/project',
};
const contact = { fullName: 'Asha Roy', email: 'asha@example.com', subject: 'Hello', message: 'Hi' };

let mongo;
let app;
const apply = (body) => request(app).post('/api/register/create-register').send(body);
const write = (body) => request(app).post('/api/contact/create-contact').send(body);

before(async () => {
    mongo = await MongoMemoryServer.create();
    await connectDB(mongo.getUri());
});
after(async () => {
    await mongoose.disconnect();
    await mongo.stop();
});
beforeEach(async () => {
    await Promise.all([Contact.deleteMany(), Register.deleteMany()]);
    app = createApp({ allowedOrigins: [SITE], submissionsPerHour: 3 });
});

test('saves an application and does not send it back', async () => {
    const reply = await apply(application).expect(201);
    assert.deepEqual(reply.body, { success: true, message: 'Your application has been received.' });
    const saved = await Register.findOne();
    assert.equal(saved.email, 'asha@example.com');
    assert.equal(saved.yop, 2026);
});

test('saves a contact message', async () => {
    await write(contact).expect(201);
    assert.equal(await Contact.countDocuments(), 1);
});

test('accepts one application per email, even when two arrive together', async () => {
    const replies = await Promise.all([apply(application), apply({ ...application, email: 'asha@example.com' })]);
    assert.deepEqual(replies.map((r) => r.status).sort(), [201, 409]);
    assert.equal(await Register.countDocuments(), 1);
});

test('applications expire after 90 days', async () => {
    const indexes = await Register.collection.indexes();
    assert.equal(indexes.find((i) => i.key.createdAt).expireAfterSeconds, 90 * 24 * 60 * 60);
});

for (const [field, value] of [
    ['email', 'nope'],
    ['email', { $ne: null }],
    ['yop', '26'],
    ['domain', 'Other'],
    ['driveLink', 'javascript:alert(1)'],
    ['fullName', 'x'.repeat(101)],
]) {
    test(`refuses ${field} = ${JSON.stringify(value).slice(0, 30)}`, async () => {
        const reply = await apply({ ...application, [field]: value }).expect(400);
        assert.deepEqual(Object.keys(reply.body.errors), [field]);
        assert.equal(await Register.countDocuments(), 0);
    });
}

test('answers unreadable requests with JSON', async () => {
    const reply = await request(app)
        .post('/api/contact/create-contact')
        .set('Content-Type', 'application/json')
        .send('{')
        .expect(400);
    assert.equal(reply.body.success, false);
    await write().expect(400);
    await request(app).get('/nothing').expect(404);
});

test('only allows the configured websites', async () => {
    const from = (origin) =>
        request(app).options('/api/register/create-register').set('Origin', origin).set('Access-Control-Request-Method', 'POST');
    assert.equal((await from(SITE)).headers['access-control-allow-origin'], SITE);
    assert.equal((await from('https://other.example')).headers['access-control-allow-origin'], undefined);
});

test('limits submissions, but not corrections', async () => {
    for (let i = 0; i < 5; i++) await write({}).expect(400);
    for (let i = 0; i < 3; i++) await write(contact).expect(201);
    await write(contact).expect(429);
});

test('reports whether the database is connected', () => request(app).get('/healthz').expect(200));

test('the website uses the same rules as the server', () => {
    const read = (...parts) => fs.readFileSync(path.join(__dirname, '..', ...parts), 'utf8');
    assert.equal(read('..', 'docs', 'app', 'validation.js'), read('validation.js'));
});
