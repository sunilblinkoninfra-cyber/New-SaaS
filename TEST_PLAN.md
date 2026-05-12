# TaskFlow Testing Strategy and Test Cases

## 1. Overview

This document outlines the comprehensive testing strategy for TaskFlow, a team collaboration SaaS platform. The strategy covers unit tests, integration tests, and end-to-end (E2E) tests across all features.

## 2. Test Architecture

### 2.1 Test Pyramid

```
       /\
      /  \     E2E Tests (10%)
     /----\
    /      \   Integration Tests (30%)
   /--------\
  /          \ Unit Tests (60%)
 /------------\
```

### 2.2 Test Stack

- **Unit Tests**: Vitest (Node.js) / Jest
- **Integration Tests**: Supertest (API)
- **E2E Tests**: Playwright
- **Frontend Tests**: React Testing Library + Vitest

## 3. Test Coverage by Feature

### 3.1 Authentication

#### Unit Tests

| ID | Test Case | Input | Expected Output |
|----|-----------|-------|-----------------|
| AUTH-UT-01 | Register with valid email and password | `{ email: "user@test.com", password: "password123", fullName: "Test User" }` | Success - user created |
| AUTH-UT-02 | Register with invalid email format | `{ email: "invalid-email", password: "password123", fullName: "Test" }` | Error: "Invalid email format" |
| AUTH-UT-03 | Register with short password (< 8 chars) | `{ email: "user@test.com", password: "pass", fullName: "Test" }` | Error: "Password must be at least 8 characters" |
| AUTH-UT-04 | Register with short full name (< 2 chars) | `{ email: "user@test.com", password: "password123", fullName: "T" }` | Error: "Full name must be at least 2 characters" |
| AUTH-UT-05 | Register duplicate email | `{ email: "existing@test.com", password: "password123", fullName: "User" }` | Error: "Email already exists" |
| AUTH-UT-06 | Login with correct credentials | `{ email: "user@test.com", password: "password123" }` | Success - tokens returned |
| AUTH-UT-07 | Login with wrong password | `{ email: "user@test.com", password: "wrongpass" }` | Error: "Invalid credentials" |
| AUTH-UT-08 | Login with non-existent email | `{ email: "notexist@test.com", password: "password123" }` | Error: "Invalid credentials" |
| AUTH-UT-09 | JWT token generation | Valid user payload | Access token generated with 15min expiry |
| AUTH-UT-10 | JWT token verification | Valid token | Payload decoded successfully |
| AUTH-UT-11 | JWT token verification | Expired/invalid token | Error: "Invalid token" |

#### Integration Tests

| ID | Test Case | Endpoint | HTTP Method | Status Code |
|----|-----------|----------|--------------|-------------|
| AUTH-IT-01 | Register new user | `/api/auth/register` | POST | 201 |
| AUTH-IT-02 | Register invalid input | `/api/auth/register` | POST | 400 |
| AUTH-IT-03 | Login valid user | `/api/auth/login` | POST | 200 |
| AUTH-IT-04 | Login invalid credentials | `/api/auth/login` | POST | 401 |
| AUTH-IT-05 | Get current user | `/api/auth/me` | GET | 200 (with valid token) |
| AUTH-IT-06 | Get user without token | `/api/auth/me` | GET | 401 |
| AUTH-IT-07 | Refresh token | `/api/auth/refresh` | POST | 200 |
| AUTH-IT-08 | Logout | `/api/auth/logout` | POST | 200 |

#### E2E Tests

| ID | Test Case | User Flow |
|----|-----------|-----------|
| AUTH-E2E-01 | Successful registration flow | Navigate to register → Fill form → Submit → Verify dashboard redirect |
| AUTH-E2E-02 | Successful login flow | Navigate to login → Fill credentials → Submit → Verify dashboard |
| AUTH-E2E-03 | Login validation | Login with wrong password → Verify error message |
| AUTH-E2E-04 | Session persistence | Login → Refresh page → Verify still logged in |
| AUTH-E2E-05 | Logout flow | Login → Click logout → Verify redirect to login |

### 3.2 Workspaces

#### Unit Tests

| ID | Test Case | Input | Expected Output |
|----|-----------|-------|-----------------|
| WS-UT-01 | Create workspace with valid name | `{ name: "My Workspace", description: "Test" }` | Success - workspace created |
| WS-UT-02 | Create workspace with empty name | `{ name: "" }` | Error: "Name is required" |
| WS-UT-03 | Create workspace with name > 255 chars | 256 char string | Error: "Name must be at most 255 characters" |
| WS-UT-04 | Update workspace name | `{ name: "New Name" }` | Success - name updated |
| WS-UT-05 | Delete workspace | Valid workspace ID | Success - workspace deleted |

#### Integration Tests

| ID | Test Case | Endpoint | HTTP Method | Status Code |
|----|-----------|----------|--------------|-------------|
| WS-IT-01 | Create workspace | `/api/workspaces` | POST | 201 |
| WS-IT-02 | List user workspaces | `/api/workspaces` | GET | 200 |
| WS-IT-03 | Get workspace details | `/api/workspaces/:id` | GET | 200 |
| WS-IT-04 | Update workspace | `/api/workspaces/:id` | PUT | 200 |
| WS-IT-05 | Delete workspace | `/api/workspaces/:id` | DELETE | 200 |
| WS-IT-06 | Add workspace member | `/api/workspaces/:id/members` | POST | 201 |
| WS-IT-07 | Remove workspace member | `/api/workspaces/:id/members/:userId` | DELETE | 200 |
| WS-IT-08 | Create workspace without auth | `/api/workspaces` | POST | 401 |
| WS-IT-09 | Access another user's private workspace | `/api/workspaces/:id` | GET | 403 |

#### E2E Tests

| ID | Test Case | User Flow |
|----|-----------|-----------|
| WS-E2E-01 | Create new workspace | Dashboard → Click New Workspace → Enter name → Save → Verify appears |
| WS-E2E-02 | View workspace details | Click workspace → Verify name, description, boards displayed |
| WS-E2E-03 | Edit workspace | Workspace settings → Edit name → Save → Verify updated |
| WS-E2E-04 | Delete workspace | Workspace settings → Delete → Confirm → Verify removed |

### 3.3 Boards

#### Unit Tests

| ID | Test Case | Input | Expected Output |
|----|-----------|-------|-----------------|
| BD-UT-01 | Create board with valid name | `{ name: "My Board" }` | Success - board created |
| BD-UT-02 | Create board with empty name | `{ name: "" }` | Error: "Name is required" |
| BD-UT-03 | Archive board | `{ isArchived: true }` | Success - archived |
| BD-UT-04 | Get board with lists and tasks | Valid board ID | Board with nested data |

#### Integration Tests

| ID | Test Case | Endpoint | HTTP Method | Status Code |
|----|-----------|----------|--------------|-------------|
| BD-IT-01 | Create board | `/api/workspaces/:workspaceId/boards` | POST | 201 |
| BD-IT-02 | List workspace boards | `/api/workspaces/:workspaceId/boards` | GET | 200 |
| BD-IT-03 | Get board details with lists | `/api/boards/:id` | GET | 200 |
| BD-IT-04 | Update board | `/api/boards/:id` | PUT | 200 |
| BD-IT-05 | Delete board | `/api/boards/:id` | DELETE | 200 |
| BD-IT-06 | List boards in non-existent workspace | `/api/workspaces/:invalidId/boards` | GET | 404 |

#### E2E Tests

| ID | Test Case | User Flow |
|----|-----------|-----------|
| BD-E2E-01 | Create new board | Workspace → Click New Board → Enter name → Save → Verify appears |
| BD-E2E-02 | View kanban board | Click board → Verify lists and cards displayed |
| BD-E2E-03 | Archive board | Board settings → Archive → Verify archived state |

### 3.4 Lists

#### Unit Tests

| ID | Test Case | Input | Expected Output |
|----|-----------|-------|-----------------|
| LIST-UT-01 | Create list with valid name | `{ name: "To Do" }` | Success - list created |
| LIST-UT-02 | Update list position | `{ position: 2 }` | Success - position updated |
| LIST-UT-03 | Reorder lists | Array of list IDs in new order | Success - reordered |

#### Integration Tests

| ID | Test Case | Endpoint | HTTP Method | Status Code |
|----|-----------|----------|--------------|-------------|
| LIST-IT-01 | Create list | `/api/boards/:boardId/lists` | POST | 201 |
| LIST-IT-02 | Get lists in board | `/api/boards/:boardId/lists` | GET | 200 |
| LIST-IT-03 | Update list | `/api/lists/:id` | PUT | 200 |
| LIST-IT-04 | Delete list | `/api/lists/:id` | DELETE | 200 |
| LIST-IT-05 | Reorder lists | `/api/lists/:id/reorder` | PUT | 200 |

#### E2E Tests

| ID | Test Case | User Flow |
|----|-----------|-----------|
| LIST-E2E-01 | Create new list | Board → Click Add List → Enter name → Verify appears |
| LIST-E2E-02 | Rename list | Click list name → Edit → Save → Verify renamed |
| LIST-E2E-03 | Drag to reorder | Drag list → Drop → Verify new position |

### 3.5 Tasks

#### Unit Tests

| ID | Test Case | Input | Expected Output |
|----|-----------|-------|-----------------|
| TASK-UT-01 | Create task with valid title | `{ title: "My Task" }` | Success - task created |
| TASK-UT-02 | Create task with empty title | `{ title: "" }` | Error: "Title is required" |
| TASK-UT-03 | Create task with title > 500 chars | 501 char string | Error: "Title must be at most 500 characters" |
| TASK-UT-04 | Update task priority | `{ priority: "high" }` | Success - priority updated |
| TASK-UT-05 | Mark task complete | `{ isCompleted: true }` | Success - marked complete |
| TASK-UT-06 | Assign task to user | `{ assignedTo: "user-id" }` | Success - assigned |
| TASK-UT-07 | Move task to different list | `{"listId": "new-list-id"}` | Success - moved |
| TASK-UT-08 | Set due date | `{ dueDate: "2024-12-31" }` | Success - due date set |

#### Integration Tests

| ID | Test Case | Endpoint | HTTP Method | Status Code |
|----|-----------|----------|--------------|-------------|
| TASK-IT-01 | Create task | `/api/lists/:listId/tasks` | POST | 201 |
| TASK-IT-02 | Get tasks in list | `/api/lists/:listId/tasks` | GET | 200 |
| TASK-IT-03 | Get task details | `/api/tasks/:id` | GET | 200 |
| TASK-IT-04 | Update task | `/api/tasks/:id` | PUT | 200 |
| TASK-IT-05 | Delete task | `/api/tasks/:id` | DELETE | 200 |
| TASK-IT-06 | Move task | `/api/tasks/:id/move` | PUT | 200 |
| TASK-IT-07 | Reorder task | `/api/tasks/:id/reorder` | PUT | 200 |
| TASK-IT-08 | Assign task | `/api/tasks/:id/assign` | POST | 200 |

#### E2E Tests

| ID | Test Case | User Flow |
|----|-----------|-----------|
| TASK-E2E-01 | Create new task | List → Click Add Card → Enter title → Save → Verify appears |
| TASK-E2E-02 | Edit task details | Click task → Edit title/description → Save → Verify updated |
| TASK-E2E-03 | Move task between lists | Drag card → Drop in new list → Verify moved |
| TASK-E2E-04 | Mark task complete | Click checkbox → Verify marked complete |
| TASK-E2E-05 | Assign task | Click assign → Select user → Verify assigned |
| TASK-E2E-06 | Set due date | Click due date → Select date → Verify set |

### 3.6 Labels

#### Integration Tests

| ID | Test Case | Endpoint | HTTP Method | Status Code |
|----|-----------|----------|--------------|-------------|
| LABEL-IT-01 | Create label | `/api/workspaces/:workspaceId/labels` | POST | 201 |
| LABEL-IT-02 | List workspace labels | `/api/workspaces/:workspaceId/labels` | GET | 200 |
| LABEL-IT-03 | Update label | `/api/labels/:id` | PUT | 200 |
| LABEL-IT-04 | Delete label | `/api/labels/:id` | DELETE | 200 |

#### E2E Tests

| ID | Test Case | User Flow |
|----|-----------|-----------|
| LABEL-E2E-01 | Create label | Workspace → Labels → Add Label → Enter name + color → Save |
| LABEL-E2E-02 | Apply label to task | Task details → Labels → Select label → Verify applied |

### 3.7 Comments

#### Integration Tests

| ID | Test Case | Endpoint | HTTP Method | Status Code |
|----|-----------|----------|--------------|-------------|
| COMM-IT-01 | Add comment | `/api/tasks/:taskId/comments` | POST | 201 |
| COMM-IT-02 | Get task comments | `/api/tasks/:taskId/comments` | GET | 200 |
| COMM-IT-03 | Update comment | `/api/comments/:id` | PUT | 200 |
| COMM-IT-04 | Delete comment | `/api/comments/:id` | DELETE | 200 |

#### E2E Tests

| ID | Test Case | User Flow |
|----|-----------|-----------|
| COMM-E2E-01 | Add comment to task | Task → Comments → Type comment → Submit → Verify appears |
| COMM-E2E-02 | Edit comment | Comment → Edit → Modify → Save → Verify updated |
| COMM-E2E-03 | Delete comment | Comment → Delete → Confirm → Verify removed |

## 4. Edge Cases and Boundary Conditions

### 4.1 Authentication Edge Cases
- Empty email field
- Invalid email format (no @, no TLD, special chars)
- Password with only spaces
- SQL injection attempts in username/password
- XSS attempts in full name
- Concurrent registration attempts for same email
- Expired refresh token usage

### 4.2 Data Validation Edge Cases
- Maximum character limits (255 for names, 500 for titles)
- Unicode/special characters in names
- Null/empty values in optional fields
- Future due dates / past due dates
- Negative positions
- Circular references (task → list → board → workspace)

### 4.3 Authorization Edge Cases
- Accessing other users' private workspaces
- Modifying tasks created by other users
- Deleting boards owned by another user
- SQL injection in ID parameters

### 4.4 Concurrency Edge Cases
- Multiple users editing same task simultaneously
- Moving task while another user moves it
- Deleting workspace with active users

### 4.5 Performance Edge Cases
- Large number of tasks in single list (100+)
- Deeply nested workspace/board structure
- Long task titles (500 chars)
- Many comments on single task (50+)

## 5. Test Data Requirements

### 5.1 Test Fixtures

```typescript
// Example test data
const testUsers = [
  { id: 'user-1', email: 'test1@taskflow.com', password: 'TestPass123!', fullName: 'Test User 1' },
  { id: 'user-2', email: 'test2@taskflow.com', password: 'TestPass123!', fullName: 'Test User 2' },
];

const testWorkspaces = [
  { id: 'ws-1', name: 'Test Workspace 1', ownerId: 'user-1' },
  { id: 'ws-2', name: 'Test Workspace 2', ownerId: 'user-2' },
];

const testBoards = [
  { id: 'board-1', name: 'Test Board 1', workspaceId: 'ws-1' },
  { id: 'board-2', name: 'Test Board 2', workspaceId: 'ws-1' },
];

const testLists = [
  { id: 'list-1', name: 'To Do', boardId: 'board-1', position: 0 },
  { id: 'list-2', name: 'In Progress', boardId: 'board-1', position: 1 },
  { id: 'list-3', name: 'Done', boardId: 'board-1', position: 2 },
];

const testTasks = [
  { id: 'task-1', title: 'Test Task 1', listId: 'list-1', position: 0, createdBy: 'user-1' },
  { id: 'task-2', title: 'Test Task 2', listId: 'list-1', position: 1, createdBy: 'user-1' },
];
```

### 5.2 Database Setup/Teardown

Each test should:
1. Set up fresh database state before test
2. Run the test
3. Clean up all created data after test

## 6. Testing Framework Setup

### 6.1 Backend Testing (Vitest)

```bash
# Install dependencies
npm install --save-dev vitest @vitest/coverage-v8 supertest
```

### 6.2 Frontend Testing (Vitest + React Testing Library)

```bash
npm install --save-dev vitest @testing-library/react @testing-library/jest-dom jsdom
```

### 6.3 E2E Testing (Playwright)

```bash
npm install --save-dev @playwright/test
npx playwright install chromium
```

## 7. Test Execution

### 7.1 Run All Tests
```bash
# Backend unit tests
npm run test:unit

# Backend integration tests  
npm run test:integration

# Frontend tests
npm run test:frontend

# E2E tests
npm run test:e2e
```

### 7.2 Test Coverage Target
- Backend: 80%+ code coverage
- Frontend: 70%+ component coverage

## 8. Bug Reporting Template

When a bug is found, create a test case first:

```typescript
describe('Bug: [Bug-ID] - [Short Description]', () => {
  it('should [expected behavior]', async () => {
    // Arrange
    const input = ...;
    
    // Act
    const result = await functionUnderTest(input);
    
    // Assert
    expect(result).toBe(expectedOutput);
  });
});
```