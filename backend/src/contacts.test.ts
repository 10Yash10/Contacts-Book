import request from 'supertest';
import { loadEnv } from '../config/env.js';
import { createApp } from '../app.js';
import { closePool, getPool, runMigrations } from '../db/pool.js';

const env = loadEnv();
const app = createApp(env);

async function resetDatabase(): Promise<void> {
  const pool = getPool(env);
  await pool.query('TRUNCATE contacts, users RESTART IDENTITY CASCADE');
}

async function registerAndGetToken(username: string, password = 'password123'): Promise<string> {
  const res = await request(app)
    .post('/auth/register')
    .send({ username, password });
  return res.body.token as string;
}

beforeAll(async () => {
  await runMigrations(env);
});

beforeEach(async () => {
  await resetDatabase();
});

afterAll(async () => {
  await closePool();
});

describe('Contacts API', () => {
  it('POST /contacts creates a record and returns 201 with the created item', async () => {
    const token = await registerAndGetToken('creator_user');

    const res = await request(app)
      .post('/contacts')
      .set('Authorization', `Bearer ${token}`)
      .send({
        first_name: 'Jane',
        last_name: 'Doe',
        email: 'jane@example.com',
        phone: '+1 555-0100',
        company: 'Acme',
        tags: ['Client'],
      });

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      first_name: 'Jane',
      last_name: 'Doe',
      email: 'jane@example.com',
      tags: ['Client'],
    });
    expect(res.body.id).toBeDefined();
  });

  it('POST /contacts without auth returns 401', async () => {
    const res = await request(app)
      .post('/contacts')
      .send({ first_name: 'Jane', email: 'jane@example.com' });

    expect(res.status).toBe(401);
    expect(res.body.error).toBe('Authentication required');
  });

  it('GET /contacts/:id with non-existent ID returns 404', async () => {
    const res = await request(app).get('/contacts/99999');

    expect(res.status).toBe(404);
    expect(res.body.error).toBe('Contact not found');
  });

  it('POST /contacts with missing required field returns 400 with validation message', async () => {
    const token = await registerAndGetToken('validator_user');

    const res = await request(app)
      .post('/contacts')
      .set('Authorization', `Bearer ${token}`)
      .send({ last_name: 'NoFirstName', email: 'bad' });

    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Validation failed');
    expect(res.body.details).toEqual(
      expect.arrayContaining([
        expect.stringContaining('first_name'),
      ]),
    );
  });

  it('GET /contacts supports search query parameter', async () => {
    const token = await registerAndGetToken('search_user');

    await request(app)
      .post('/contacts')
      .set('Authorization', `Bearer ${token}`)
      .send({ first_name: 'Alice', email: 'alice@acme.com', company: 'Acme' });

    await request(app)
      .post('/contacts')
      .set('Authorization', `Bearer ${token}`)
      .send({ first_name: 'Bob', email: 'bob@vendor.io', company: 'VendorCo' });

    const res = await request(app).get('/contacts?search=acme');

    expect(res.status).toBe(200);
    expect(res.body.total).toBe(1);
    expect(res.body.data[0].first_name).toBe('Alice');
  });
});

describe('Auth API', () => {
  it('POST /auth/register hashes password and returns JWT', async () => {
    const res = await request(app)
      .post('/auth/register')
      .send({ username: 'newuser', password: 'securepass1' });

    expect(res.status).toBe(201);
    expect(res.body.token).toBeDefined();
    expect(res.body.user.username).toBe('newuser');
    expect(res.body.user).not.toHaveProperty('password_hash');
  });

  it('POST /auth/login with wrong password returns 401', async () => {
    await request(app)
      .post('/auth/register')
      .send({ username: 'loginuser', password: 'correctpass' });

    const res = await request(app)
      .post('/auth/login')
      .send({ username: 'loginuser', password: 'wrongpass' });

    expect(res.status).toBe(401);
    expect(res.body.error).toBe('Invalid username or password');
  });
});
