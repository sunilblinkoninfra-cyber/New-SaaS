/**
 * Test Utilities and Fixtures for TaskFlow Testing
 * 
 * This module provides reusable test fixtures and utilities for all test suites.
 * This is a standalone file that doesn't depend on the backend codebase.
 */

import { v4 as uuidv4 } from 'uuid';

// ============================================================================
// Test Data Generators
// ============================================================================

/**
 * Generate a unique test email
 */
export function generateTestEmail(prefix = 'test'): string {
  return `${prefix}-${uuidv4()}@taskflow-test.com`;
}

/**
 * Generate a valid test password
 */
export function generateTestPassword(): string {
  return `TestPass${uuidv4().slice(0, 8)}!`;
}

/**
 * Generate a UUID
 */
export function generateId(): string {
  return uuidv4();
}

// ============================================================================
// Test Interfaces
// ============================================================================

export interface TestUser {
  id: string;
  email: string;
  password: string;
  passwordHash: string;
  fullName: string;
}

export interface TestWorkspace {
  id: string;
  name: string;
  description?: string;
  ownerId: string;
}

export interface TestBoard {
  id: string;
  name: string;
  description?: string;
  workspaceId: string;
}

export interface TestList {
  id: string;
  name: string;
  boardId: string;
  position: number;
}

export interface TestTask {
  id: string;
  title: string;
  description?: string;
  listId: string;
  position: number;
  priority?: 'low' | 'medium' | 'high';
  dueDate?: Date;
  assignedTo?: string;
  createdBy: string;
}

export interface TestLabel {
  id: string;
  name: string;
  color: string;
  workspaceId: string;
}

export interface TestComment {
  id: string;
  taskId: string;
  userId: string;
  content: string;
}

// ============================================================================
// Factory Functions
// ============================================================================

/**
 * Create a test user (without password hashing - for mock data)
 */
export function createUser(overrides: Partial<TestUser> = {}): TestUser {
  const id = overrides.id || generateId();
  
  return {
    id,
    email: overrides.email || generateTestEmail(),
    password: overrides.password || generateTestPassword(),
    passwordHash: overrides.passwordHash || 'mock-hash',
    fullName: overrides.fullName || `Test User ${id.slice(0, 8)}`,
    ...overrides,
  };
}

/**
 * Create a test workspace
 */
export function createWorkspace(overrides: Partial<TestWorkspace> = {}): TestWorkspace {
  return {
    id: overrides.id || generateId(),
    name: overrides.name || `Test Workspace ${Date.now()}`,
    description: overrides.description || 'Test workspace description',
    ownerId: overrides.ownerId || generateId(),
    ...overrides,
  };
}

/**
 * Create a test board
 */
export function createBoard(overrides: Partial<TestBoard> = {}): TestBoard {
  return {
    id: overrides.id || generateId(),
    name: overrides.name || `Test Board ${Date.now()}`,
    description: overrides.description || 'Test board description',
    workspaceId: overrides.workspaceId || generateId(),
    ...overrides,
  };
}

/**
 * Create a test list
 */
export function createList(overrides: Partial<TestList> = {}): TestList {
  return {
    id: overrides.id || generateId(),
    name: overrides.name || 'To Do',
    boardId: overrides.boardId || generateId(),
    position: overrides.position || 0,
    ...overrides,
  };
}

/**
 * Create a test task
 */
export function createTask(overrides: Partial<TestTask> = {}): TestTask {
  return {
    id: overrides.id || generateId(),
    title: overrides.title || `Test Task ${Date.now()}`,
    description: overrides.description || 'Test task description',
    listId: overrides.listId || generateId(),
    position: overrides.position || 0,
    priority: overrides.priority || 'medium',
    createdBy: overrides.createdBy || generateId(),
    ...overrides,
  };
}

/**
 * Create a test label
 */
export function createLabel(overrides: Partial<TestLabel> = {}): TestLabel {
  return {
    id: overrides.id || generateId(),
    name: overrides.name || 'Test Label',
    color: overrides.color || '#ff0000',
    workspaceId: overrides.workspaceId || generateId(),
    ...overrides,
  };
}

/**
 * Create a test comment
 */
export function createComment(overrides: Partial<TestComment> = {}): TestComment {
  return {
    id: overrides.id || generateId(),
    taskId: overrides.taskId || generateId(),
    userId: overrides.userId || generateId(),
    content: overrides.content || 'Test comment content',
    ...overrides,
  };
}

// ============================================================================
// Test Scenarios
// ============================================================================

/**
 * Create a complete test scenario with all related entities
 */
export interface TestScenario {
  users: TestUser[];
  workspaces: TestWorkspace[];
  boards: TestBoard[];
  lists: TestList[];
  tasks: TestTask[];
  labels: TestLabel[];
  comments: TestComment[];
}

export function createTestScenario(): TestScenario {
  const user1 = createUser({ email: 'scenario1@taskflow-test.com', fullName: 'Scenario User 1' });
  const user2 = createUser({ email: 'scenario2@taskflow-test.com', fullName: 'Scenario User 2' });
  
  const workspace1 = createWorkspace({ name: 'Scenario Workspace', ownerId: user1.id });
  
  const board1 = createBoard({ name: 'Scenario Board', workspaceId: workspace1.id });
  
  const list1 = createList({ name: 'To Do', boardId: board1.id, position: 0 });
  const list2 = createList({ name: 'In Progress', boardId: board1.id, position: 1 });
  const list3 = createList({ name: 'Done', boardId: board1.id, position: 2 });
  
  const task1 = createTask({ title: 'Task 1', listId: list1.id, position: 0, createdBy: user1.id });
  const task2 = createTask({ title: 'Task 2', listId: list1.id, position: 1, createdBy: user1.id });
  const task3 = createTask({ title: 'Task 3', listId: list2.id, position: 0, createdBy: user1.id });
  
  const label1 = createLabel({ name: 'Bug', color: '#ff0000', workspaceId: workspace1.id });
  const label2 = createLabel({ name: 'Feature', color: '#00ff00', workspaceId: workspace1.id });
  
  const comment1 = createComment({ taskId: task1.id, userId: user1.id, content: 'Test comment 1' });
  
  return {
    users: [user1, user2],
    workspaces: [workspace1],
    boards: [board1],
    lists: [list1, list2, list3],
    tasks: [task1, task2, task3],
    labels: [label1, label2],
    comments: [comment1],
  };
}

// ============================================================================
// Test Helpers
// ============================================================================

/**
 * Deep clone an object
 */
export function cloneDeep<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj));
}

/**
 * Extract auth token from response
 */
export function extractToken(response: { body: { accessToken?: string } }): string | undefined {
  return response.body.accessToken;
}

/**
 * Create auth headers
 */
export function createAuthHeaders(token: string): Record<string, string> {
  return {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json',
  };
}

// ============================================================================
// Validation Test Data
// ============================================================================

export const invalidEmails = [
  'notanemail',
  '@nodomain',
  'no@domain',
  'spaces in@email.com',
  'special@char@acter.com',
  '',
];

export const invalidPasswords = [
  'short',           // Too short
  'all spaces ',    // Only spaces
  '',              // Empty
];

export const validEmails = [
  'test@example.com',
  'user.name@domain.co.uk',
  'user+tag@subdomain.example.com',
];

// ============================================================================
// Edge Case Test Data
// ============================================================================

export const longStrings = {
  name: 'a'.repeat(255),
  nameTooLong: 'a'.repeat(256),
  title: 'a'.repeat(500),
  titleTooLong: 'a'.repeat(501),
};

export const specialCharacters = [
  'Test <script>alert(1)</script>',
  'Test "quotes" and \'apostrophes\'',
  'Test with\nnewlines',
  'Test with\ttabs',
  'Test 🎉 emoji',
  'Test ü العربية 中文',
];

// ============================================================================
// Default Export
// ============================================================================

export default {
  generateTestEmail,
  generateTestPassword,
  generateId,
  createUser,
  createWorkspace,
  createBoard,
  createList,
  createTask,
  createLabel,
  createComment,
  createTestScenario,
  cloneDeep,
  extractToken,
  createAuthHeaders,
  invalidEmails,
  invalidPasswords,
  validEmails,
  longStrings,
  specialCharacters,
};