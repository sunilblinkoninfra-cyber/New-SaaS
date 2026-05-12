/**
 * TaskFlow - API Integration Tests
 * 
 * These tests require the backend server to be running.
 * Run with: npx vitest run --config vitest.integration.config.ts
 * 
 * Prerequisite: Start the server on port 3000
 */

import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import request from 'supertest';
import { hashPassword } from '../backend/src/utils/password.js';
import { generateAccessToken, generateRefreshToken } from '../backend/src/utils/auth.js';

// Configure base URL
const BASE_URL = process.env.TEST_BASE_URL || 'http://localhost:3000';
const api = request(BASE_URL);

// Test data storage (in a real app, use a test database)
let testUser: { id: string; email: string; password: string; accessToken: string };
let testWorkspace: { id: string; name: string };
let testBoard: { id: string; name: string };
let testList: { id: string; name: string };
let testTask: { id: string; title: string };

describe('Authentication API', () => {
  describe('POST /api/auth/register', () => {
    it('should register a new user successfully', async () => {
      const response = await api
        .post('/api/auth/register')
        .send({
          email: `test-${Date.now()}@example.com`,
          password: 'password123',
          fullName: 'Test User',
        });

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('accessToken');
      expect(response.body).toHaveProperty('user');
    });

    it('should reject duplicate email', async () => {
      const email = `duplicate-${Date.now()}@example.com`;
      
      await api
        .post('/api/auth/register')
        .send({
          email,
          password: 'password123',
          fullName: 'Test User',
        });

      const response = await api
        .post('/api/auth/register')
        .send({
          email,
          password: 'password123',
          fullName: 'Test User',
        });

      expect(response.status).toBe(400);
    });

    it('should reject invalid email format', async () => {
      const response = await api
        .post('/api/auth/register')
        .send({
          email: 'not-an-email',
          password: 'password123',
          fullName: 'Test User',
        });

      expect(response.status).toBe(400);
    });

    it('should reject short password', async () => {
      const response = await api
        .post('/api/auth/register')
        .send({
          email: 'test@example.com',
          password: 'short',
          fullName: 'Test User',
        });

      expect(response.status).toBe(400);
    });
  });

  describe('POST /api/auth/login', () => {
    beforeAll(async () => {
      // Create a test user first
      const email = `logintest-${Date.now()}@example.com`;
      const response = await api
        .post('/api/auth/register')
        .send({
          email,
          password: 'password123',
          fullName: 'Login Test User',
        });

      testUser = {
        id: response.body.user.id,
        email,
        password: 'password123',
        accessToken: response.body.accessToken,
      };
    });

    it('should login with valid credentials', async () => {
      const response = await api
        .post('/api/auth/login')
        .send({
          email: testUser.email,
          password: testUser.password,
        });

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('accessToken');
    });

    it('should reject invalid password', async () => {
      const response = await api
        .post('/api/auth/login')
        .send({
          email: testUser.email,
          password: 'wrongpassword',
        });

      expect(response.status).toBe(401);
    });

    it('should reject non-existent email', async () => {
      const response = await api
        .post('/api/auth/login')
        .send({
          email: 'nonexistent@example.com',
          password: 'password123',
        });

      expect(response.status).toBe(401);
    });
  });

  describe('GET /api/auth/me', () => {
    it('should return current user with valid token', async () => {
      const response = await api
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${testUser.accessToken}`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('id');
      expect(response.body.email).toBe(testUser.email);
    });

    it('should reject request without token', async () => {
      const response = await api.get('/api/auth/me');
      expect(response.status).toBe(401);
    });

    it('should reject invalid token', async () => {
      const response = await api
        .get('/api/auth/me')
        .set('Authorization', 'Bearer invalid-token');

      expect(response.status).toBe(401);
    });
  });
});

describe('Workspaces API', () => {
  const validToken = () => testUser?.accessToken;

  describe('POST /api/workspaces', () => {
    it('should create a new workspace', async () => {
      const response = await api
        .post('/api/workspaces')
        .set('Authorization', `Bearer ${validToken()}`)
        .send({
          name: 'Test Workspace',
          description: 'A test workspace',
        });

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('id');
      testWorkspace = response.body;
    });

    it('should reject workspace without name', async () => {
      const response = await api
        .post('/api/workspaces')
        .set('Authorization', `Bearer ${validToken()}`)
        .send({
          description: 'No name provided',
        });

      expect(response.status).toBe(400);
    });

    it('should reject unauthenticated request', async () => {
      const response = await api
        .post('/api/workspaces')
        .send({
          name: 'Test Workspace',
        });

      expect(response.status).toBe(401);
    });
  });

  describe('GET /api/workspaces', () => {
    it('should list user workspaces', async () => {
      const response = await api
        .get('/api/workspaces')
        .set('Authorization', `Bearer ${validToken()}`);

      expect(response.status).toBe(200);
      expect(Array.isArray(response.body)).toBe(true);
    });
  });

  describe('GET /api/workspaces/:id', () => {
    it('should get workspace details', async () => {
      const response = await api
        .get(`/api/workspaces/${testWorkspace.id}`)
        .set('Authorization', `Bearer ${validToken()}`);

      expect(response.status).toBe(200);
      expect(response.body.name).toBe(testWorkspace.name);
    });

    it('should return 404 for non-existent workspace', async () => {
      const response = await api
        .get('/api/workspaces/non-existent-id')
        .set('Authorization', `Bearer ${validToken()}`);

      expect(response.status).toBe(404);
    });
  });

  describe('PUT /api/workspaces/:id', () => {
    it('should update workspace', async () => {
      const response = await api
        .put(`/api/workspaces/${testWorkspace.id}`)
        .set('Authorization', `Bearer ${validToken()}`)
        .send({
          name: 'Updated Workspace Name',
        });

      expect(response.status).toBe(200);
      expect(response.body.name).toBe('Updated Workspace Name');
    });
  });

  describe('DELETE /api/workspaces/:id', () => {
    it('should delete workspace', async () => {
      const response = await api
        .delete(`/api/workspaces/${testWorkspace.id}`)
        .set('Authorization', `Bearer ${validToken()}`);

      expect(response.status).toBe(200);
    });
  });
});

describe('Boards API', () => {
  describe('POST /api/workspaces/:workspaceId/boards', () => {
    it('should create a new board', async () => {
      const response = await api
        .post(`/api/workspaces/${testWorkspace.id}/boards`)
        .set('Authorization', `Bearer ${testUser.accessToken}`)
        .send({
          name: 'Test Board',
        });

      expect(response.status).toBe(201);
      testBoard = response.body;
    });
  });

  describe('GET /api/workspaces/:workspaceId/boards', () => {
    it('should list workspace boards', async () => {
      const response = await api
        .get(`/api/workspaces/${testWorkspace.id}/boards`)
        .set('Authorization', `Bearer ${testUser.accessToken}`);

      expect(response.status).toBe(200);
    });
  });

  describe('GET /api/boards/:id', () => {
    it('should get board with lists and tasks', async () => {
      const response = await api
        .get(`/api/boards/${testBoard.id}`)
        .set('Authorization', `Bearer ${testUser.accessToken}`);

      expect(response.status).toBe(200);
    });
  });
});

describe('Lists API', () => {
  describe('POST /api/boards/:boardId/lists', () => {
    it('should create a new list', async () => {
      const response = await api
        .post(`/api/boards/${testBoard.id}/lists`)
        .set('Authorization', `Bearer ${testUser.accessToken}`)
        .send({
          name: 'To Do',
          position: 0,
        });

      expect(response.status).toBe(201);
      testList = response.body;
    });
  });

  describe('GET /api/boards/:boardId/lists', () => {
    it('should get lists in board', async () => {
      const response = await api
        .get(`/api/boards/${testBoard.id}/lists`)
        .set('Authorization', `Bearer ${testUser.accessToken}`);

      expect(response.status).toBe(200);
    });
  });

  describe('PUT /api/lists/:id', () => {
    it('should update list', async () => {
      const response = await api
        .put(`/api/lists/${testList.id}`)
        .set('Authorization', `Bearer ${testUser.accessToken}`)
        .send({
          name: 'Updated List Name',
        });

      expect(response.status).toBe(200);
    });
  });
});

describe('Tasks API', () => {
  describe('POST /api/lists/:listId/tasks', () => {
    it('should create a new task', async () => {
      const response = await api
        .post(`/api/lists/${testList.id}/tasks`)
        .set('Authorization', `Bearer ${testUser.accessToken}`)
        .send({
          title: 'Test Task',
          description: 'Test description',
          priority: 'medium',
        });

      expect(response.status).toBe(201);
      testTask = response.body;
    });

    it('should reject task without title', async () => {
      const response = await api
        .post(`/api/lists/${testList.id}/tasks`)
        .set('Authorization', `Bearer ${testUser.accessToken}`)
        .send({
          description: 'No title provided',
        });

      expect(response.status).toBe(400);
    });
  });

  describe('GET /api/lists/:listId/tasks', () => {
    it('should get tasks in list', async () => {
      const response = await api
        .get(`/api/lists/${testList.id}/tasks`)
        .set('Authorization', `Bearer ${testUser.accessToken}`);

      expect(response.status).toBe(200);
    });
  });

  describe('GET /api/tasks/:id', () => {
    it('should get task details', async () => {
      const response = await api
        .get(`/api/tasks/${testTask.id}`)
        .set('Authorization', `Bearer ${testUser.accessToken}`);

      expect(response.status).toBe(200);
      expect(response.body.title).toBe(testTask.title);
    });
  });

  describe('PUT /api/tasks/:id', () => {
    it('should update task', async () => {
      const response = await api
        .put(`/api/tasks/${testTask.id}`)
        .set('Authorization', `Bearer ${testUser.accessToken}`)
        .send({
          title: 'Updated Task Title',
          priority: 'high',
        });

      expect(response.status).toBe(200);
      expect(response.body.title).toBe('Updated Task Title');
    });
  });

  describe('PUT /api/tasks/:id/move', () => {
    it('should move task to different list', async () => {
      // First create a new list
      const newList = await api
        .post(`/api/boards/${testBoard.id}/lists`)
        .set('Authorization', `Bearer ${testUser.accessToken}`)
        .send({
          name: 'In Progress',
          position: 1,
        });

      const response = await api
        .put(`/api/tasks/${testTask.id}/move`)
        .set('Authorization', `Bearer ${testUser.accessToken}`)
        .send({
          listId: newList.body.id,
        });

      expect(response.status).toBe(200);
    });
  });

  describe('DELETE /api/tasks/:id', () => {
    it('should delete task', async () => {
      const response = await api
        .delete(`/api/tasks/${testTask.id}`)
        .set('Authorization', `Bearer ${testUser.accessToken}`);

      expect(response.status).toBe(200);
    });
  });
});

describe('Comments API', () => {
  let testTaskForComment: { id: string };

  beforeAll(async () => {
    // Create a task for comment tests
    const response = await api
      .post(`/api/lists/${testList.id}/tasks`)
      .set('Authorization', `Bearer ${testUser.accessToken}`)
      .send({
        title: 'Task for Comment Test',
      });
    testTaskForComment = response.body;
  });

  describe('POST /api/tasks/:taskId/comments', () => {
    it('should add a comment', async () => {
      const response = await api
        .post(`/api/tasks/${testTaskForComment.id}/comments`)
        .set('Authorization', `Bearer ${testUser.accessToken}`)
        .send({
          content: 'This is a test comment',
        });

      expect(response.status).toBe(201);
    });
  });

  describe('GET /api/tasks/:taskId/comments', () => {
    it('should get task comments', async () => {
      const response = await api
        .get(`/api/tasks/${testTaskForComment.id}/comments`)
        .set('Authorization', `Bearer ${testUser.accessToken}`);

      expect(response.status).toBe(200);
    });
  });
});

describe('Labels API', () => {
  describe('POST /api/workspaces/:workspaceId/labels', () => {
    it('should create a label', async () => {
      const response = await api
        .post(`/api/workspaces/${testWorkspace.id}/labels`)
        .set('Authorization', `Bearer ${testUser.accessToken}`)
        .send({
          name: 'Bug',
          color: '#ff0000',
        });

      expect(response.status).toBe(201);
    });
  });

  describe('GET /api/workspaces/:workspaceId/labels', () => {
    it('should list workspace labels', async () => {
      const response = await api
        .get(`/api/workspaces/${testWorkspace.id}/labels`)
        .set('Authorization', `Bearer ${testUser.accessToken}`);

      expect(response.status).toBe(200);
    });
  });
});