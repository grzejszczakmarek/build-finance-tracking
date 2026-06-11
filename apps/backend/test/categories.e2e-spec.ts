import { INestApplication } from '@nestjs/common';
// @ts-ignore
import request from 'supertest';
import { createApp, registerUser, AuthTokens, getAuthHeader } from './setup';

describe('Categories (e2e)', () => {
  let app: INestApplication;
  let userA: AuthTokens;
  let userB: AuthTokens;
  let projectId: string;

  beforeAll(async () => {
    app = await createApp();
    userA = await registerUser(app, 'cat-a@example.com', 'catuserA');
    userB = await registerUser(app, 'cat-b@example.com', 'catuserB');

    const projectRes = await request(app.getHttpServer())
      .post('/api/projects')
      .set(getAuthHeader(userA))
      .send({ name: 'Category Test Project' })
      .expect(201);
    projectId = projectRes.body.data.id;
  });

  afterAll(async () => {
    await app.close();
  });

  let categoryId: string;

  describe('POST /api/projects/:projectId/categories', () => {
    it('should create a category successfully', async () => {
      const res = await request(app.getHttpServer())
        .post(`/api/projects/${projectId}/categories`)
        .set(getAuthHeader(userA))
        .send({ name: 'Materials', color: '#FF5733' })
        .expect(201);

      expect(res.body.success).toBe(true);
      expect(res.body.data.name).toBe('Materials');
      expect(res.body.data.color).toBe('#FF5733');
      expect(res.body.data.projectId).toBe(projectId);
      categoryId = res.body.data.id;
    });

    it('should return 409 for duplicate category name', async () => {
      const res = await request(app.getHttpServer())
        .post(`/api/projects/${projectId}/categories`)
        .set(getAuthHeader(userA))
        .send({ name: 'Materials' })
        .expect(409);

      expect(res.body.success).toBe(false);
      expect(res.body.error.code).toBe('CATEGORY_002');
    });

    it('should return 404 for non-existent project', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/projects/00000000-0000-0000-0000-000000000000/categories')
        .set(getAuthHeader(userA))
        .send({ name: 'Orphan Category' })
        .expect(404);

      expect(res.body.success).toBe(false);
    });

    it('should return 404 for another users project', async () => {
      const res = await request(app.getHttpServer())
        .post(`/api/projects/${projectId}/categories`)
        .set(getAuthHeader(userB))
        .send({ name: 'Stolen Category' })
        .expect(404);

      expect(res.body.success).toBe(false);
    });
  });

  describe('GET /api/projects/:projectId/categories', () => {
    it('should list categories for a project', async () => {
      const res = await request(app.getHttpServer())
        .get(`/api/projects/${projectId}/categories`)
        .set(getAuthHeader(userA))
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body.data.length).toBeGreaterThanOrEqual(1);
      expect(res.body.data.some((c: any) => c.name === 'Materials')).toBe(true);
    });

    it('should return 404 for another users project', async () => {
      await request(app.getHttpServer())
        .get(`/api/projects/${projectId}/categories`)
        .set(getAuthHeader(userB))
        .expect(404);
    });
  });

  describe('GET /api/projects/:projectId/categories/:id', () => {
    it('should get category by id', async () => {
      const res = await request(app.getHttpServer())
        .get(`/api/projects/${projectId}/categories/${categoryId}`)
        .set(getAuthHeader(userA))
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data.id).toBe(categoryId);
      expect(res.body.data.name).toBe('Materials');
    });

    it('should return 404 for non-existent category', async () => {
      const res = await request(app.getHttpServer())
        .get(`/api/projects/${projectId}/categories/00000000-0000-0000-0000-000000000000`)
        .set(getAuthHeader(userA))
        .expect(404);

      expect(res.body.success).toBe(false);
    });
  });

  describe('PUT /api/projects/:projectId/categories/:id', () => {
    it('should update a category successfully', async () => {
      const res = await request(app.getHttpServer())
        .put(`/api/projects/${projectId}/categories/${categoryId}`)
        .set(getAuthHeader(userA))
        .send({ name: 'Building Materials', color: '#33FF57' })
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data.name).toBe('Building Materials');
      expect(res.body.data.color).toBe('#33FF57');
    });

    it('should return 409 when renaming to existing name', async () => {
      await request(app.getHttpServer())
        .post(`/api/projects/${projectId}/categories`)
        .set(getAuthHeader(userA))
        .send({ name: 'Labor' })
        .expect(201);

      const res = await request(app.getHttpServer())
        .put(`/api/projects/${projectId}/categories/${categoryId}`)
        .set(getAuthHeader(userA))
        .send({ name: 'Labor' })
        .expect(409);

      expect(res.body.success).toBe(false);
      expect(res.body.error.code).toBe('CATEGORY_002');
    });

    it('should return 404 for non-existent category', async () => {
      const res = await request(app.getHttpServer())
        .put(`/api/projects/${projectId}/categories/00000000-0000-0000-0000-000000000000`)
        .set(getAuthHeader(userA))
        .send({ name: 'Ghost' })
        .expect(404);

      expect(res.body.success).toBe(false);
    });
  });

  describe('DELETE /api/projects/:projectId/categories/:id', () => {
    let deleteCategoryId: string;

    beforeEach(async () => {
      const res = await request(app.getHttpServer())
        .post(`/api/projects/${projectId}/categories`)
        .set(getAuthHeader(userA))
        .send({ name: 'To Delete' })
        .expect(201);
      deleteCategoryId = res.body.data.id;
    });

    it('should delete a category successfully', async () => {
      await request(app.getHttpServer())
        .delete(`/api/projects/${projectId}/categories/${deleteCategoryId}`)
        .set(getAuthHeader(userA))
        .expect(204);
    });

    it('should return 404 for already deleted category', async () => {
      await request(app.getHttpServer())
        .delete(`/api/projects/${projectId}/categories/${deleteCategoryId}`)
        .set(getAuthHeader(userA))
        .expect(204);

      await request(app.getHttpServer())
        .delete(`/api/projects/${projectId}/categories/${deleteCategoryId}`)
        .set(getAuthHeader(userA))
        .expect(404);
    });
  });
});
