/**
 * TaskFlow - Unit Tests
 * 
 * Run with: npx vitest run
 */

import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import {
  registerSchema,
  loginSchema,
  createWorkspaceSchema,
  createBoardSchema,
  createListSchema,
  createTaskSchema,
  createLabelSchema,
  createCommentSchema,
} from '../backend/src/utils/validation.js';

describe('Authentication Validation', () => {
  describe('registerSchema', () => {
    it('should validate valid registration data', () => {
      const validData = {
        email: 'test@example.com',
        password: 'password123',
        fullName: 'Test User',
      };
      const result = registerSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it('should reject invalid email format', () => {
      const invalidData = {
        email: 'not-an-email',
        password: 'password123',
        fullName: 'Test User',
      };
      const result = registerSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it('should reject short password', () => {
      const invalidData = {
        email: 'test@example.com',
        password: 'short',
        fullName: 'Test User',
      };
      const result = registerSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it('should reject short full name', () => {
      const invalidData = {
        email: 'test@example.com',
        password: 'password123',
        fullName: 'T',
      };
      const result = registerSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it('should reject missing required fields', () => {
      const invalidData = {
        email: 'test@example.com',
      };
      const result = registerSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });
  });

  describe('loginSchema', () => {
    it('should validate valid login data', () => {
      const validData = {
        email: 'test@example.com',
        password: 'password123',
      };
      const result = loginSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it('should reject missing email', () => {
      const invalidData = {
        password: 'password123',
      };
      const result = loginSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it('should reject empty password', () => {
      const invalidData = {
        email: 'test@example.com',
        password: '',
      };
      const result = loginSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });
  });
});

describe('Workspace Validation', () => {
  describe('createWorkspaceSchema', () => {
    it('should validate valid workspace data', () => {
      const validData = {
        name: 'My Workspace',
        description: 'Test description',
      };
      const result = createWorkspaceSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it('should validate workspace with only name', () => {
      const validData = {
        name: 'My Workspace',
      };
      const result = createWorkspaceSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it('should reject empty name', () => {
      const invalidData = {
        name: '',
      };
      const result = createWorkspaceSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it('should reject name exceeding 255 characters', () => {
      const invalidData = {
        name: 'a'.repeat(256),
      };
      const result = createWorkspaceSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });
  });
});

describe('Board Validation', () => {
  describe('createBoardSchema', () => {
    it('should validate valid board data', () => {
      const validData = {
        name: 'My Board',
        description: 'Test description',
      };
      const result = createBoardSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it('should reject empty name', () => {
      const invalidData = {
        name: '',
      };
      const result = createBoardSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });
  });
});

describe('List Validation', () => {
  describe('createListSchema', () => {
    it('should validate valid list data', () => {
      const validData = {
        name: 'To Do',
        position: 0,
      };
      const result = createListSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it('should reject empty name', () => {
      const invalidData = {
        name: '',
      };
      const result = createListSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it('should reject negative position', () => {
      const invalidData = {
        name: 'To Do',
        position: -1,
      };
      const result = createListSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });
  });
});

describe('Task Validation', () => {
  describe('createTaskSchema', () => {
    it('should validate valid task data', () => {
      const validData = {
        title: 'My Task',
        description: 'Task description',
        position: 0,
        priority: 'medium',
      };
      const result = createTaskSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it('should validate task with minimum required fields', () => {
      const validData = {
        title: 'My Task',
      };
      const result = createTaskSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it('should reject empty title', () => {
      const invalidData = {
        title: '',
      };
      const result = createTaskSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it('should reject title exceeding 500 characters', () => {
      const invalidData = {
        title: 'a'.repeat(501),
      };
      const result = createTaskSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it('should reject invalid priority', () => {
      const invalidData = {
        title: 'My Task',
        priority: 'invalid',
      };
      const result = createTaskSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it('should reject invalid UUID for assignedTo', () => {
      const invalidData = {
        title: 'My Task',
        assignedTo: 'not-a-uuid',
      };
      const result = createTaskSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });
  });
});

describe('Label Validation', () => {
  describe('createLabelSchema', () => {
    it('should validate valid label data', () => {
      const validData = {
        name: 'Bug',
        color: '#ff0000',
      };
      const result = createLabelSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it('should reject empty name', () => {
      const invalidData = {
        name: '',
        color: '#ff0000',
      };
      const result = createLabelSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it('should reject name exceeding 100 characters', () => {
      const invalidData = {
        name: 'a'.repeat(101),
        color: '#ff0000',
      };
      const result = createLabelSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });
  });
});

describe('Comment Validation', () => {
  describe('createCommentSchema', () => {
    it('should validate valid comment data', () => {
      const validData = {
        content: 'This is a comment',
      };
      const result = createCommentSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it('should reject empty content', () => {
      const invalidData = {
        content: '',
      };
      const result = createCommentSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it('should accept very long content', () => {
      const validData = {
        content: 'a'.repeat(10000),
      };
      const result = createCommentSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });
  });
});