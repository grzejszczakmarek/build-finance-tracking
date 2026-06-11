import { INestApplication } from '@nestjs/common';
// @ts-ignore
import request from 'supertest';
import { createApp, registerUser, AuthTokens, getAuthHeader } from './setup';

describe('Projects (e2e)', () => {
  let app: INestApplication;
  let userA: AuthTokens;
  let userB: AuthTokens;

  beforeAll(async () => {
    app = await createApp();
    userA = await registerUser(app, 'project-a@example.com', 'projectuserA');
    userB = await registerUser(app, 'project-b@example.com', 'projectuserB');
  });

  afterAll(async () => {
    await app.close();
  });

  let projectId: string;

  describe('POST /api/projects', () => {
    it('should create a project successfully', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/projects')
        .set(getAuthHeader(userA))
        .send({
          name: 'Test Project',
          description: 'A test project',
          location: 'Test Location',
        })
        .expect(201);

      expect(res.body.success).toBe(true);
      expect(res.body.data.name).toBe('Test Project');
      expect(res.body.data.description).toBe('A test project');
      expect(res.body.data.status).toBe('planning');
      expect(res.body.data.id).toBeDefined();
      projectId = res.body.data.id;
    });

    it('should return 400 for missing name', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/projects')
        .set(getAuthHeader(userA))
        .send({ description: 'No name project' })
        .expect(400);

      expect(res.body.success).toBe(false);
    });

    it('should return 401 without auth', async () => {
      await request(app.getHttpServer())
        .post('/api/projects')
        .send({ name: 'Unauthorized' })
        .expect(401);
    });
  });

  describe('GET /api/projects', () => {
    it('should list all projects for the user', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/projects')
        .set(getAuthHeader(userA))
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body.data.length).toBeGreaterThanOrEqual(1);
    });

    it('should return empty list for user with no projects', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/projects')
        .set(getAuthHeader(userB))
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data).toEqual([]);
    });
  });

  describe('GET /api/projects/:id', () => {
    it('should get project by id', async () => {
      const res = await request(app.getHttpServer())
        .get(`/api/projects/${projectId}`)
        .set(getAuthHeader(userA))
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data.id).toBe(projectId);
      expect(res.body.data.name).toBe('Test Project');
    });

    it('should return 404 for non-existent project', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/projects/00000000-0000-0000-0000-000000000000')
        .set(getAuthHeader(userA))
        .expect(404);

      expect(res.body.success).toBe(false);
      expect(res.body.error.code).toBe('PROJECT_001');
    });

    it('should return 404 for another users project (isolation)', async () => {
      const res = await request(app.getHttpServer())
        .get(`/api/projects/${projectId}`)
        .set(getAuthHeader(userB))
        .expect(404);

      expect(res.body.success).toBe(false);
    });
  });

  describe('PUT /api/projects/:id', () => {
    it('should update a project successfully', async () => {
      const res = await request(app.getHttpServer())
        .put(`/api/projects/${projectId}`)
        .set(getAuthHeader(userA))
        .send({ name: 'Updated Project', status: 'in_progress' })
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data.name).toBe('Updated Project');
      expect(res.body.data.status).toBe('in_progress');
    });

    it('should return 400 for invalid status', async () => {
      const res = await request(app.getHttpServer())
        .put(`/api/projects/${projectId}`)
        .set(getAuthHeader(userA))
        .send({ status: 'invalid_status' })
        .expect(400);

      expect(res.body.success).toBe(false);
      expect(res.body.error.code).toBe('VALIDATION_001');
    });

    it('should return 404 for non-existent project', async () => {
      const res = await request(app.getHttpServer())
        .put('/api/projects/00000000-0000-0000-0000-000000000000')
        .set(getAuthHeader(userA))
        .send({ name: 'Ghost' })
        .expect(404);

      expect(res.body.success).toBe(false);
    });
  });

  describe('DELETE /api/projects/:id', () => {
    let deleteProjectId: string;

    beforeEach(async () => {
      const res = await request(app.getHttpServer())
        .post('/api/projects')
        .set(getAuthHeader(userA))
        .send({ name: 'To Delete' })
        .expect(201);
      deleteProjectId = res.body.data.id;
    });

    it('should delete a project successfully', async () => {
      await request(app.getHttpServer())
        .delete(`/api/projects/${deleteProjectId}`)
        .set(getAuthHeader(userA))
        .expect(204);
    });

    it('should return 404 for already deleted project', async () => {
      await request(app.getHttpServer())
        .delete(`/api/projects/${deleteProjectId}`)
        .set(getAuthHeader(userA))
        .expect(204);

      await request(app.getHttpServer())
        .delete(`/api/projects/${deleteProjectId}`)
        .set(getAuthHeader(userA))
        .expect(404);
    });
  });
});
