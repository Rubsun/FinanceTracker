const request = require('supertest');
const app = require('../server');
const User = require('../models/User');
const Category = require('../models/Category');
const Transaction = require('../models/Transaction');
const mongoose = require('mongoose');

const TEST_DB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/finance-tracker-test';

let authToken;
let testUserId;
let testCategoryId;
let testIncomeCategoryId;

beforeAll(async () => {
  await mongoose.connect(TEST_DB_URI);
  await User.deleteMany({});
  await Category.deleteMany({});
  await Transaction.deleteMany({});

  const registerResponse = await request(app)
    .post('/api/auth/register')
    .send({
      username: 'testuser',
      email: 'test@example.com',
      password: 'password123',
    });

  authToken = registerResponse.body.data.token;
  testUserId = registerResponse.body.data.user.id;

  const categoryResponse = await request(app)
    .post('/api/categories')
    .set('Authorization', `Bearer ${authToken}`)
    .send({ name: 'Food', type: 'expense' });

  testCategoryId = categoryResponse.body.data._id;

  const incomeCategoryResponse = await request(app)
    .post('/api/categories')
    .set('Authorization', `Bearer ${authToken}`)
    .send({ name: 'Salary', type: 'income' });

  testIncomeCategoryId = incomeCategoryResponse.body.data._id;
});

afterAll(async () => {
  await User.deleteMany({});
  await Category.deleteMany({});
  await Transaction.deleteMany({});
  await mongoose.connection.close();
});

describe('🔐 Authentication API', () => {
  beforeEach(async () => {
    await User.deleteMany({ email: { $ne: 'test@example.com' } });
  });

  describe('POST /api/auth/register', () => {
    it('должен зарегистрировать нового пользователя', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send({
          username: 'newuser',
          email: 'newuser@example.com',
          password: 'password123',
        });

      expect(response.statusCode).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.user).toHaveProperty('id');
      expect(response.body.data.user.username).toBe('newuser');
      expect(response.body.data.user.email).toBe('newuser@example.com');
      expect(response.body.data).toHaveProperty('token');
      expect(response.body.data.token).toBeTruthy();
    });

    it('не должен регистрировать пользователя с невалидным email', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send({
          username: 'testuser',
          email: 'invalid-email',
          password: 'password123',
        });

      expect(response.statusCode).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('не должен регистрировать пользователя с коротким паролем', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send({
          username: 'testuser',
          email: 'test@example.com',
          password: '12345',
        });

      expect(response.statusCode).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('не должен регистрировать пользователя с дублирующимся email', async () => {
      await request(app)
        .post('/api/auth/register')
        .send({
          username: 'user1',
          email: 'duplicate@example.com',
          password: 'password123',
        });

      const response = await request(app)
        .post('/api/auth/register')
        .send({
          username: 'user2',
          email: 'duplicate@example.com',
          password: 'password123',
        });

      expect(response.statusCode).toBe(400);
      expect(response.body.success).toBe(false);
    });
  });

  describe('POST /api/auth/login', () => {
    beforeEach(async () => {
      await User.deleteMany({ email: { $ne: 'test@example.com' } });
      await request(app)
        .post('/api/auth/register')
        .send({
          username: 'loginuser',
          email: 'login@example.com',
          password: 'password123',
        });
    });

    it('должен войти с валидными учетными данными', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'login@example.com',
          password: 'password123',
        });

      expect(response.statusCode).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.user.email).toBe('login@example.com');
      expect(response.body.data).toHaveProperty('token');
    });

    it('не должен войти с неверным паролем', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'login@example.com',
          password: 'wrongpassword',
        });

      expect(response.statusCode).toBe(401);
      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Invalid credentials');
    });

    it('не должен войти с несуществующим email', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'nonexistent@example.com',
          password: 'password123',
        });

      expect(response.statusCode).toBe(401);
      expect(response.body.success).toBe(false);
    });
  });

  describe('GET /api/auth/me', () => {
    it('должен получить информацию о текущем пользователе с валидным токеном', async () => {
      const response = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.statusCode).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.user.email).toBe('test@example.com');
      expect(response.body.data.user).toHaveProperty('id');
      expect(response.body.data.user).toHaveProperty('username');
    });

    it('не должен получить пользователя без токена', async () => {
      const response = await request(app)
        .get('/api/auth/me');

      expect(response.statusCode).toBe(401);
    });

    it('не должен получить пользователя с невалидным токеном', async () => {
      const response = await request(app)
        .get('/api/auth/me')
        .set('Authorization', 'Bearer invalid-token');

      expect(response.statusCode).toBe(401);
    });
  });
});

describe('📁 Categories API', () => {
  beforeEach(async () => {
  });

  describe('POST /api/categories', () => {
    it('должен создать новую категорию', async () => {
      const response = await request(app)
        .post('/api/categories')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: 'Transport',
          type: 'expense',
        });

      expect(response.statusCode).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.name).toBe('Transport');
      expect(response.body.data.type).toBe('expense');
      expect(response.body.data.user).toBe(testUserId);
    });

    it('не должен создать категорию без аутентификации', async () => {
      const response = await request(app)
        .post('/api/categories')
        .send({
          name: 'Transport',
          type: 'expense',
        });

      expect(response.statusCode).toBe(401);
    });

    it('не должен создать категорию с невалидным типом', async () => {
      const response = await request(app)
        .post('/api/categories')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: 'Transport',
          type: 'invalid',
        });

      expect(response.statusCode).toBe(400);
    });
  });

  describe('GET /api/categories', () => {
    beforeEach(async () => {
      await request(app)
        .post('/api/categories')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ name: 'Food', type: 'expense' });
      await request(app)
        .post('/api/categories')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ name: 'Salary', type: 'income' });
    });

    it('должен получить все категории пользователя', async () => {
      const response = await request(app)
        .get('/api/categories')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.statusCode).toBe(200);
      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
      expect(response.body.data.length).toBeGreaterThanOrEqual(2);
    });

    it('должен фильтровать категории по типу', async () => {
      const response = await request(app)
        .get('/api/categories?type=expense')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.statusCode).toBe(200);
      expect(response.body.data.every(cat => cat.type === 'expense')).toBe(true);
    });
  });

  describe('GET /api/categories/:id', () => {
    let categoryId;

    beforeEach(async () => {
      const uniqueName = `Test Category-${Date.now()}-${Math.random()}`;
      const response = await request(app)
        .post('/api/categories')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ name: uniqueName, type: 'expense' });
      categoryId = response.body.data._id;
    });

    it('должен получить категорию по ID', async () => {
      const response = await request(app)
        .get(`/api/categories/${categoryId}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.statusCode).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data._id).toBe(categoryId);
    });

    it('не должен получить несуществующую категорию', async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const response = await request(app)
        .get(`/api/categories/${fakeId}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.statusCode).toBe(404);
    });
  });

  describe('PUT /api/categories/:id', () => {
    let categoryId;

    beforeEach(async () => {
      const response = await request(app)
        .post('/api/categories')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ name: 'Old Name', type: 'expense' });
      categoryId = response.body.data._id;
    });

    it('должен обновить категорию', async () => {
      const response = await request(app)
        .put(`/api/categories/${categoryId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ name: 'New Name' });

      expect(response.statusCode).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.name).toBe('New Name');
    });
  });

  describe('DELETE /api/categories/:id', () => {
    let categoryId;

    beforeEach(async () => {
      const response = await request(app)
        .post('/api/categories')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ name: 'To Delete', type: 'expense' });
      categoryId = response.body.data._id;
    });

    it('должен удалить категорию', async () => {
      const response = await request(app)
        .delete(`/api/categories/${categoryId}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.statusCode).toBe(200);
      expect(response.body.success).toBe(true);
    });
  });
});

describe('💰 Transactions API', () => {
  beforeEach(async () => {
    await Transaction.deleteMany({});
  });

  describe('POST /api/transactions', () => {
    it('должен создать новую транзакцию', async () => {
      const uniqueName = `Food-${Date.now()}-${Math.random()}`;
      const categoryResponse = await request(app)
        .post('/api/categories')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ name: uniqueName, type: 'expense' });
      const categoryId = categoryResponse.body.data._id;

      const response = await request(app)
        .post('/api/transactions')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          amount: 100.50,
          type: 'expense',
          description: 'Grocery shopping',
          category: categoryId,
        });

      expect(response.statusCode).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.amount).toBe(100.50);
      expect(response.body.data.type).toBe('expense');
      expect(response.body.data.description).toBe('Grocery shopping');
    });

    it('не должен создать транзакцию с несуществующей категорией', async () => {
      const fakeCategoryId = new mongoose.Types.ObjectId();
      const response = await request(app)
        .post('/api/transactions')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          amount: 100.50,
          type: 'expense',
          category: fakeCategoryId,
        });

      expect(response.statusCode).toBe(404);
      expect(response.body.error).toBe('Category not found');
    });

    it('не должен создать транзакцию с несовпадающим типом категории', async () => {
      const uniqueName = `Food-${Date.now()}-${Math.random()}`;
      const categoryResponse = await request(app)
        .post('/api/categories')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ name: uniqueName, type: 'expense' });
      const categoryId = categoryResponse.body.data._id;

      const response = await request(app)
        .post('/api/transactions')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          amount: 100.50,
          type: 'income',
          category: categoryId,
        });

      expect(response.statusCode).toBe(400);
      expect(response.body.error).toBe('Category type does not match transaction type');
    });
  });

  describe('GET /api/transactions', () => {
    beforeEach(async () => {
      const uniqueIncomeName = `Salary-${Date.now()}-${Math.random()}`;
      const uniqueExpenseName = `Food-${Date.now()}-${Math.random()}`;
      const incomeCategoryResponse = await request(app)
        .post('/api/categories')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ name: uniqueIncomeName, type: 'income' });
      const incomeCategoryId = incomeCategoryResponse.body.data._id;

      const expenseCategoryResponse = await request(app)
        .post('/api/categories')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ name: uniqueExpenseName, type: 'expense' });
      const expenseCategoryId = expenseCategoryResponse.body.data._id;

      await request(app)
        .post('/api/transactions')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          amount: 1000,
          type: 'income',
          category: incomeCategoryId,
        });

      await request(app)
        .post('/api/transactions')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          amount: 200,
          type: 'expense',
          category: expenseCategoryId,
        });
    });

    it('должен получить все транзакции пользователя', async () => {
      const response = await request(app)
        .get('/api/transactions')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.statusCode).toBe(200);
      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
      expect(response.body.data.length).toBeGreaterThanOrEqual(2);
      expect(response.body.pagination).toBeDefined();
    });

    it('должен фильтровать транзакции по типу', async () => {
      const response = await request(app)
        .get('/api/transactions?type=expense')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.statusCode).toBe(200);
      expect(response.body.data.every(t => t.type === 'expense')).toBe(true);
    });

    it('должен поддерживать пагинацию', async () => {
      const response = await request(app)
        .get('/api/transactions?page=1&limit=1')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.statusCode).toBe(200);
      expect(response.body.pagination.page).toBe(1);
      expect(response.body.pagination.limit).toBe(1);
      expect(response.body.data.length).toBeLessThanOrEqual(1);
    });
  });

  describe('GET /api/transactions/stats/summary', () => {
    beforeEach(async () => {
      const uniqueIncomeName = `Salary-${Date.now()}-${Math.random()}`;
      const uniqueExpenseName = `Food-${Date.now()}-${Math.random()}`;
      const incomeCategoryResponse = await request(app)
        .post('/api/categories')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ name: uniqueIncomeName, type: 'income' });
      const incomeCategoryId = incomeCategoryResponse.body.data._id;

      const expenseCategoryResponse = await request(app)
        .post('/api/categories')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ name: uniqueExpenseName, type: 'expense' });
      const expenseCategoryId = expenseCategoryResponse.body.data._id;

      await request(app)
        .post('/api/transactions')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          amount: 1000,
          type: 'income',
          category: incomeCategoryId,
        });

      await request(app)
        .post('/api/transactions')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          amount: 200,
          type: 'expense',
          category: expenseCategoryId,
        });

      await request(app)
        .post('/api/transactions')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          amount: 150,
          type: 'expense',
          category: expenseCategoryId,
        });
    });

    it('должен получить финансовую статистику', async () => {
      const response = await request(app)
        .get('/api/transactions/stats/summary')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.statusCode).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.totalIncome).toBe(1000);
      expect(response.body.data.totalExpense).toBe(350);
      expect(response.body.data.balance).toBe(650);
      expect(response.body.data.transactionCount).toBeGreaterThanOrEqual(3);
    });
  });

  describe('GET /api/transactions/:id', () => {
    let transactionId;

    beforeEach(async () => {
      const uniqueName = `Food-${Date.now()}-${Math.random()}`;
      const categoryResponse = await request(app)
        .post('/api/categories')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ name: uniqueName, type: 'expense' });
      const categoryId = categoryResponse.body.data._id;

      const response = await request(app)
        .post('/api/transactions')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          amount: 500,
          type: 'expense',
          category: categoryId,
          description: 'Test transaction',
        });
      transactionId = response.body.data._id;
    });

    it('должен получить транзакцию по ID', async () => {
      const response = await request(app)
        .get(`/api/transactions/${transactionId}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.statusCode).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data._id).toBe(transactionId);
      expect(response.body.data.amount).toBe(500);
    });
  });

  describe('PUT /api/transactions/:id', () => {
    let transactionId;

    beforeEach(async () => {
      const uniqueName = `Food-${Date.now()}-${Math.random()}`;
      const categoryResponse = await request(app)
        .post('/api/categories')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ name: uniqueName, type: 'expense' });
      const categoryId = categoryResponse.body.data._id;

      const response = await request(app)
        .post('/api/transactions')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          amount: 100,
          type: 'expense',
          category: categoryId,
        });
      transactionId = response.body.data._id;
    });

    it('должен обновить транзакцию', async () => {
      const response = await request(app)
        .put(`/api/transactions/${transactionId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ amount: 200 });

      expect(response.statusCode).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.amount).toBe(200);
    });
  });

  describe('DELETE /api/transactions/:id', () => {
    let transactionId;

    beforeEach(async () => {
      const uniqueName = `Food-${Date.now()}-${Math.random()}`;
      const categoryResponse = await request(app)
        .post('/api/categories')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ name: uniqueName, type: 'expense' });
      
      const categoryId = categoryResponse.body.data._id;

      const response = await request(app)
        .post('/api/transactions')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          amount: 100,
          type: 'expense',
          category: categoryId,
        });
      
      transactionId = response.body.data._id;
    });

    it('должен удалить транзакцию', async () => {
      const response = await request(app)
        .delete(`/api/transactions/${transactionId}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.statusCode).toBe(200);
      expect(response.body.success).toBe(true);
    });
  });
});

describe('🏥 Health Check', () => {
  it('должен вернуть статус здоровья сервера', async () => {
    const response = await request(app).get('/health');

    expect(response.statusCode).toBe(200);
    expect(response.body.status).toBe('OK');
    expect(response.body).toHaveProperty('timestamp');
  });
});
