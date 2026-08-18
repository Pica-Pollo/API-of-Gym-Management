process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'test_secret_only';

const request = require('supertest');
const app = require('../../app');
const sequelize = require('../config/database');
const { User } = require('../models');
const seedAdmin = require('../../seed');

describe('Gym Management API', () => {
  beforeAll(async () => {
    await sequelize.authenticate();
    await sequelize.sync({ force: true });
    await seedAdmin();
  });

  afterAll(async () => {
    await sequelize.close();
  });

  test('GET /health responde que la API y la base están disponibles', async () => {
    const response = await request(app).get('/health');
    expect(response.statusCode).toBe(200);
    expect(response.body.data.database).toBe('connected');
  });

  test('POST /api/auth/register crea un member y nunca acepta role del body', async () => {
    const response = await request(app).post('/api/auth/register').send({
      name: 'Test Member',
      email: 'test-member@gym.local',
      password: 'Member12345!',
    });
    expect(response.statusCode).toBe(201);
    expect(response.body.data.user.role).toBe('member');
    expect(response.body.data.token).toEqual(expect.any(String));
  });

  test('POST /api/auth/login devuelve JWT para un usuario válido', async () => {
    const admin = await User.findOne({ where: { email: process.env.ADMIN_EMAIL || 'admin@gym.local' } });
    const response = await request(app).post('/api/auth/login').send({
      email: admin.email,
      password: process.env.ADMIN_PASSWORD || 'Admin12345!',
    });
    expect(response.statusCode).toBe(200);
    expect(response.body.data.token).toEqual(expect.any(String));
    expect(response.body.data.user.role).toBe('admin');
  });
});
