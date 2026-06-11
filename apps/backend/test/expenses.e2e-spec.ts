import { INestApplication } from '@nestjs/common';
// @ts-ignore
import request from 'supertest';
import { createApp, registerUser, AuthTokens, getAuthHeader } from './setup';

describe('Expenses (e2e)', () => {
  let app: INestApplication;
  let userA: AuthTokens;
  let userB: AuthTokens;
  let projectId: string;
  let categoryId: string;

  beforeAll(async () => {
    app = await createApp();
    userA = await registerUser(app, 'exp-a@example.com', 'expuserA');
    userB = await registerUser(app, 'exp-b@example.com', 'expuserB');

    const projectRes = await request(app.getHttpServer())
      .post('/api/projects')
      .set(getAuthHeader(userA))
      .send({ name: 'Expense Test Project', description: 'For testing expenses' })
      .expect(201);
    projectId = projectRes.body.data.id;

    const catRes = await request(app.getHttpServer())
      .post(`/api/projects/${projectId}/categories`)
      .set(getAuthHeader(userA))
      .send({ name: 'Test Category', color: '#123456' })
      .expect(201);
    categoryId = catRes.body.data.id;
  });

  afterAll(async () => {
    await app.close();
  });

  let expenseId: string;

  describe('POST /api/expenses/:projectId', () => {
    it('should create an expense successfully', async () => {
      const res = await request(app.getHttpServer())
        .post(`/api/expenses/${projectId}`)
        .set(getAuthHeader(userA))
        .send({
          amount: 1500.50,
          description: 'Foundation materials',
          date: '2024-01-15',
          vendor: 'ABC Construction',
        })
        .expect(201);

      expect(res.body.success).toBe(true);
      expect(res.body.data.amount).toBe(1500.5);
      expect(res.body.data.description).toBe('Foundation materials');
      expect(res.body.data.vendor).toBe('ABC Construction');
      expect(res.body.data.status).toBe('recorded');
      expenseId = res.body.data.id;
    });

    it('should create an expense with a category', async () => {
      const res = await request(app.getHttpServer())
        .post(`/api/expenses/${projectId}`)
        .set(getAuthHeader(userA))
        .send({
          amount: 2500,
          description: 'Electrical wiring',
          date: '2024-02-01',
          categoryId,
        })
        .expect(201);

      expect(res.body.success).toBe(true);
      expect(res.body.data.categoryId).toBe(categoryId);
      expect(res.body.data.categoryName).toBe('Test Category');
    });

    it('should return 400 for zero amount', async () => {
      const res = await request(app.getHttpServer())
        .post(`/api/expenses/${projectId}`)
        .set(getAuthHeader(userA))
        .send({
          amount: 0,
          description: 'Free item',
          date: '2024-01-15',
        })
        .expect(400);

      expect(res.body.success).toBe(false);
    });

    it('should return 400 for negative amount', async () => {
      const res = await request(app.getHttpServer())
        .post(`/api/expenses/${projectId}`)
        .set(getAuthHeader(userA))
        .send({
          amount: -100,
          description: 'Negative expense',
          date: '2024-01-15',
        })
        .expect(400);

      expect(res.body.success).toBe(false);
    });

    it('should return 404 for non-existent project', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/expenses/00000000-0000-0000-0000-000000000000')
        .set(getAuthHeader(userA))
        .send({
          amount: 100,
          description: 'Orphan expense',
          date: '2024-01-15',
        })
        .expect(404);

      expect(res.body.success).toBe(false);
    });

    it('should return 404 for another users project', async () => {
      const res = await request(app.getHttpServer())
        .post(`/api/expenses/${projectId}`)
        .set(getAuthHeader(userB))
        .send({
          amount: 100,
          description: 'Stolen expense',
          date: '2024-01-15',
        })
        .expect(404);

      expect(res.body.success).toBe(false);
    });

    it('should return 404 for non-existent category', async () => {
      const res = await request(app.getHttpServer())
        .post(`/api/expenses/${projectId}`)
        .set(getAuthHeader(userA))
        .send({
          amount: 100,
          description: 'Bad category',
          date: '2024-01-15',
          categoryId: '00000000-0000-0000-0000-000000000000',
        })
        .expect(404);

      expect(res.body.success).toBe(false);
    });
  });

  describe('GET /api/expenses/project/:projectId', () => {
    it('should list all expenses for a project', async () => {
      const res = await request(app.getHttpServer())
        .get(`/api/expenses/project/${projectId}`)
        .set(getAuthHeader(userA))
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body.data.length).toBeGreaterThanOrEqual(2);
    });

    it('should return 404 for another users project', async () => {
      await request(app.getHttpServer())
        .get(`/api/expenses/project/${projectId}`)
        .set(getAuthHeader(userB))
        .expect(404);
    });
  });

  describe('GET /api/expenses/:id', () => {
    it('should get expense by id', async () => {
      const res = await request(app.getHttpServer())
        .get(`/api/expenses/${expenseId}`)
        .set(getAuthHeader(userA))
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data.id).toBe(expenseId);
      expect(res.body.data.description).toBe('Foundation materials');
    });

    it('should return 404 for non-existent expense', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/expenses/00000000-0000-0000-0000-000000000000')
        .set(getAuthHeader(userA))
        .expect(404);

      expect(res.body.success).toBe(false);
    });
  });

  describe('PUT /api/expenses/:id', () => {
    it('should update an expense successfully', async () => {
      const res = await request(app.getHttpServer())
        .put(`/api/expenses/${expenseId}`)
        .set(getAuthHeader(userA))
        .send({
          amount: 1800,
          description: 'Updated foundation materials',
          status: 'verified',
        })
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data.amount).toBe(1800);
      expect(res.body.data.description).toBe('Updated foundation materials');
      expect(res.body.data.status).toBe('verified');
    });

    it('should return 400 for invalid status', async () => {
      const res = await request(app.getHttpServer())
        .put(`/api/expenses/${expenseId}`)
        .set(getAuthHeader(userA))
        .send({ status: 'invalid_status' })
        .expect(400);

      expect(res.body.success).toBe(false);
    });

    it('should return 404 for non-existent expense', async () => {
      const res = await request(app.getHttpServer())
        .put('/api/expenses/00000000-0000-0000-0000-000000000000')
        .set(getAuthHeader(userA))
        .send({ amount: 100 })
        .expect(404);

      expect(res.body.success).toBe(false);
    });
  });

  describe('DELETE /api/expenses/:id', () => {
    let deleteExpenseId: string;

    beforeEach(async () => {
      const res = await request(app.getHttpServer())
        .post(`/api/expenses/${projectId}`)
        .set(getAuthHeader(userA))
        .send({
          amount: 500,
          description: 'To delete',
          date: '2024-03-01',
        })
        .expect(201);
      deleteExpenseId = res.body.data.id;
    });

    it('should delete an expense successfully', async () => {
      await request(app.getHttpServer())
        .delete(`/api/expenses/${deleteExpenseId}`)
        .set(getAuthHeader(userA))
        .expect(204);
    });

    it('should return 404 for already deleted expense', async () => {
      await request(app.getHttpServer())
        .delete(`/api/expenses/${deleteExpenseId}`)
        .set(getAuthHeader(userA))
        .expect(204);

      await request(app.getHttpServer())
        .delete(`/api/expenses/${deleteExpenseId}`)
        .set(getAuthHeader(userA))
        .expect(404);
    });
  });

  describe('GET /api/expenses/project/:projectId/range', () => {
    beforeAll(async () => {
      await request(app.getHttpServer())
        .post(`/api/expenses/${projectId}`)
        .set(getAuthHeader(userA))
        .send({ amount: 100, description: 'Jan expense', date: '2024-01-10' })
        .expect(201);

      await request(app.getHttpServer())
        .post(`/api/expenses/${projectId}`)
        .set(getAuthHeader(userA))
        .send({ amount: 200, description: 'Feb expense', date: '2024-02-15' })
        .expect(201);

      await request(app.getHttpServer())
        .post(`/api/expenses/${projectId}`)
        .set(getAuthHeader(userA))
        .send({ amount: 300, description: 'Mar expense', date: '2024-03-20' })
        .expect(201);
    });

    it('should return expenses within date range', async () => {
      const res = await request(app.getHttpServer())
        .get(`/api/expenses/project/${projectId}/range`)
        .set(getAuthHeader(userA))
        .query({ startDate: '2024-02-01', endDate: '2024-03-31' })
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data.length).toBeGreaterThanOrEqual(2);
      res.body.data.forEach((exp: any) => {
        const d = new Date(exp.date);
        expect(d >= new Date('2024-02-01')).toBe(true);
        expect(d <= new Date('2024-03-31')).toBe(true);
      });
    });

    it('should return empty array for non-overlapping range', async () => {
      const res = await request(app.getHttpServer())
        .get(`/api/expenses/project/${projectId}/range`)
        .set(getAuthHeader(userA))
        .query({ startDate: '2025-01-01', endDate: '2025-12-31' })
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data).toEqual([]);
    });
  });

  describe('GET /api/expenses/project/:projectId/total-spent', () => {
    it('should return correct total spent', async () => {
      const res = await request(app.getHttpServer())
        .get(`/api/expenses/project/${projectId}/total-spent`)
        .set(getAuthHeader(userA))
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(typeof res.body.data.totalSpent).toBe('number');
      expect(res.body.data.totalSpent).toBeGreaterThan(0);
    });

    it('should return 0 for project with no expenses', async () => {
      const emptyRes = await request(app.getHttpServer())
        .post('/api/projects')
        .set(getAuthHeader(userA))
        .send({ name: 'Empty Project' })
        .expect(201);
      const emptyProjectId = emptyRes.body.data.id;

      const res = await request(app.getHttpServer())
        .get(`/api/expenses/project/${emptyProjectId}/total-spent`)
        .set(getAuthHeader(userA))
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data.totalSpent).toBe(0);
    });
  });
});
