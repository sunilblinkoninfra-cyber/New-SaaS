import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import app from '../src/index.js';

// Base URL for API tests
const BASE_URL = 'http://localhost:3000';

describe('Auth API', () => {
  const testUser = {
    email: 'test@example.com',
    password: 'password123',
    fullName: 'Test User'
  };

  let accessToken: string;
  let refreshToken: string;

  describe('POST /api/auth/register', () => {
    it('should register a new user', async () => {
      const res = await request(BASE_URL)
        .post('/api/auth/register')
        .send(testUser)
        .expect(201);

      expect(res.body.message).toBe('User registered successfully');
      expect(res.body.user).toBeDefined();
      expect(res.body.accessToken).toBeDefined();
      expect(res.body.refreshToken).toBeDefined();

      accessToken = res.body.accessToken;
      refreshToken = res.body.refreshToken;
    });

    it('should reject duplicate email', async () => {
      const res = await request(BASE_URL)
        .post('/api/auth/register')
        .send(testUser)
        .expect(400);

      expect(res.body.error).toBe('Email already registered');
    });

    it('should reject invalid email', async () => {
      const res = await request(BASE_URL)
        .post('/api/auth/register')
        .send({
          email: 'invalid',
          password: 'password123',
          fullName: 'Test'
        })
        .expect(400);

      expect(res.body.error).toBeDefined();
    });

    it('should reject short password', async () => {
      const res = await request(BASE_URL)
        .post('/api/auth/register')
        .send({
          email: 'new@example.com',
          password: 'short',
          fullName: 'Test'
        })
        .expect(400);

      expect(res.body.error).toBeDefined();
    });
  });

  describe('POST /api/auth/login', () => {
    it('should login with valid credentials', async () => {
      const res = await request(BASE_URL)
        .post('/api/auth/login')
        .send({
          email: testUser.email,
          password: testUser.password
        })
        .expect(200);

      expect(res.body.message).toBe('Login successful');
      expect(res.body.accessToken).toBeDefined();
    });

    it('should reject invalid password', async () => {
      const res = await request(BASE_URL)
        .post('/api/auth/login')
        .send({
          email: testUser.email,
          password: 'wrongpassword'
        })
        .expect(401);

      expect(res.body.error).toBe('Invalid email or password');
    });

    it('should reject non-existent user', async () => {
      const res = await request(BASE_URL)
        .post('/api/auth/login')
        .send({
          email: 'nonexistent@example.com',
          password: 'password123'
        })
        .expect(401);

      expect(res.body.error).toBe('Invalid email or password');
    });
  });

  describe('GET /api/auth/me', () => {
    it('should return current user with valid token', async () => {
      const res = await request(BASE_URL)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(res.body.user).toBeDefined();
      expect(res.body.user.email).toBe(testUser.email);
    });

    it('should reject request without token', async () => {
      const res = await request(BASE_URL)
        .get('/api/auth/me')
        .expect(401);

      expect(res.body.error).toBe('No token provided');
    });

    it('should reject invalid token', async () => {
      const res = await request(BASE_URL)
        .get('/api/auth/me')
        .set('Authorization', 'Bearer invalid-token')
        .expect(401);

      expect(res.body.error).toBe('Invalid token');
    });
  });
});

describe('Workspaces API', () => {
  let accessToken: string;

  beforeAll(async () => {
    // Login to get token
    const res = await request(BASE_URL)
      .post('/api/auth/login')
      .send({
        email: 'test@example.com',
        password: 'password123'
      });
    accessToken = res.body.accessToken;
  });

  describe('GET /api/workspaces', () => {
    it('should return empty list for new user', async () => {
      const res = await request(BASE_URL)
        .get('/api/workspaces')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(res.body.workspaces).toEqual([]);
    });
  });

  describe('POST /api/workspaces', () => {
    it('should create a new workspace', async () => {
      const res = await request(BASE_URL)
        .post('/api/workspaces')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          name: 'My Workspace',
          description: 'Test workspace'
        })
        .expect(201);

      expect(res.body.message).toBe('Workspace created successfully');
      expect(res.body.workspace.name).toBe('My Workspace');
      expect(res.body.workspace.userRole).toBe('owner');
    });

    it('should reject workspace without name', async () => {
      const res = await request(BASE_URL)
        .post('/api/workspaces')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          description: 'Test'
        })
        .expect(400);

      expect(res.body.error).toBeDefined();
    });
  });

  describe('GET /api/workspaces/:id', () => {
    it('should return workspace details', async () => {
      // First create a workspace
      const createRes = await request(BASE_URL)
        .post('/api/workspaces')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ name: 'Test Workspace' });

      const workspaceId = createRes.body.workspace.id;

      const res = await request(BASE_URL)
        .get(`/api/workspaces/${workspaceId}`)
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(res.body.workspace).toBeDefined();
      expect(res.body.workspace.name).toBe('Test Workspace');
    });
  });
});

describe('Boards API', () => {
  let accessToken: string;
  let workspaceId: string;

  beforeAll(async () => {
    // Login and create workspace
    const loginRes = await request(BASE_URL)
      .post('/api/auth/login')
      .send({
        email: 'test@example.com',
        password: 'password123'
      });
    accessToken = loginRes.body.accessToken;

    const wsRes = await request(BASE_URL)
      .post('/api/workspaces')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ name: 'Board Test Workspace' });
    workspaceId = wsRes.body.workspace.id;
  });

  describe('GET /api/workspaces/:workspaceId/boards', () => {
    it('should return empty boards list', async () => {
      const res = await request(BASE_URL)
        .get(`/api/workspaces/${workspaceId}/boards`)
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(res.body.boards).toEqual([]);
    });
  });

  describe('POST /api/workspaces/:workspaceId/boards', () => {
    it('should create a new board with default lists', async () => {
      const res = await request(BASE_URL)
        .post(`/api/workspaces/${workspaceId}/boards`)
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          name: 'Test Board',
          description: 'Test board description'
        })
        .expect(201);

      expect(res.body.message).toBe('Board created successfully');
      expect(res.body.board.listCount).toBe(3); // Default: To Do, In Progress, Done
    });
  });

  describe('GET /api/boards/:id', () => {
    it('should return board with lists and tasks', async () => {
      // Create a board first
      const createRes = await request(BASE_URL)
        .post(`/api/workspaces/${workspaceId}/boards`)
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ name: 'Detail Test Board' });

      const boardId = createRes.body.board.id;

      const res = await request(BASE_URL)
        .get(`/api/boards/${boardId}`)
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(res.body.board).toBeDefined();
      expect(res.body.board.lists).toBeDefined();
      expect(res.body.board.lists.length).toBe(3);
    });
  });
});

describe('Tasks API', () => {
  let accessToken: string;
  let boardId: string;
  let listId: string;

  beforeAll(async () => {
    // Login and create workspace with board
    const loginRes = await request(BASE_URL)
      .post('/api/auth/login')
      .send({
        email: 'test@example.com',
        password: 'password123'
      });
    accessToken = loginRes.body.accessToken;

    const wsRes = await request(BASE_URL)
      .post('/api/workspaces')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ name: 'Task Test Workspace' });

    const workspaceId = wsRes.body.workspace.id;

    const boardRes = await request(BASE_URL)
      .post(`/api/workspaces/${workspaceId}/boards`)
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ name: 'Task Test Board' });

    boardId = boardRes.body.board.id;

    // Get the first list (To Do)
    const boardDetails = await request(BASE_URL)
      .get(`/api/boards/${boardId}`)
      .set('Authorization', `Bearer ${accessToken}`);

    listId = boardDetails.body.board.lists[0].id;
  });

  describe('POST /api/lists/:listId/tasks', () => {
    it('should create a new task', async () => {
      const res = await request(BASE_URL)
        .post(`/api/lists/${listId}/tasks`)
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          title: 'Test Task',
          description: 'Test task description',
          priority: 'high'
        })
        .expect(201);

      expect(res.body.message).toBe('Task created successfully');
    });

    it('should reject task without title', async () => {
      const res = await request(BASE_URL)
        .post(`/api/lists/${listId}/tasks`)
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          description: 'Test'
        })
        .expect(400);

      expect(res.body.error).toBeDefined();
    });
  });

  describe('GET /api/lists/:listId/tasks', () => {
    it('should return tasks in list', async () => {
      const res = await request(BASE_URL)
        .get(`/api/lists/${listId}/tasks`)
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(res.body.tasks).toBeDefined();
      expect(res.body.tasks.length).toBeGreaterThan(0);
    });
  });
});

describe('Health Check', () => {
  it('should return ok status', async () => {
    const res = await request(BASE_URL)
      .get('/health')
      .expect(200);

    expect(res.body.status).toBe('ok');
  });
});