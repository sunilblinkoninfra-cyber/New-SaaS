import { z } from 'zod';

// Auth validation schemas
export const registerSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  fullName: z.string().min(2, 'Full name must be at least 2 characters')
});

export const loginSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string().min(1, 'Password is required')
});

// User validation schemas
export const updateUserSchema = z.object({
  fullName: z.string().min(2).optional(),
  avatarUrl: z.string().url().optional()
});

// Workspace validation schemas
export const createWorkspaceSchema = z.object({
  name: z.string().min(1, 'Name is required').max(255),
  description: z.string().optional()
});

export const updateWorkspaceSchema = z.object({
  name: z.string().min(1).max(255).optional(),
  description: z.string().optional()
});

// Board validation schemas
export const createBoardSchema = z.object({
  name: z.string().min(1, 'Name is required').max(255),
  description: z.string().optional()
});

export const updateBoardSchema = z.object({
  name: z.string().min(1).max(255).optional(),
  description: z.string().optional(),
  isArchived: z.boolean().optional()
});

// List validation schemas
export const createListSchema = z.object({
  name: z.string().min(1, 'Name is required').max(255),
  position: z.number().int().optional()
});

export const updateListSchema = z.object({
  name: z.string().min(1).max(255).optional(),
  position: z.number().int().optional()
});

// Task validation schemas
export const createTaskSchema = z.object({
  title: z.string().min(1, 'Title is required').max(500),
  description: z.string().optional(),
  position: z.number().int().optional(),
  dueDate: z.string().datetime().optional(),
  priority: z.enum(['low', 'medium', 'high']).optional(),
  assignedTo: z.string().uuid().optional()
});

export const updateTaskSchema = z.object({
  title: z.string().min(1).max(500).optional(),
  description: z.string().optional(),
  position: z.number().int().optional(),
  dueDate: z.string().datetime().nullable().optional(),
  priority: z.enum(['low', 'medium', 'high']).optional(),
  isCompleted: z.boolean().optional(),
  assignedTo: z.string().uuid().nullable().optional()
});

export const moveTaskSchema = z.object({
  listId: z.string().uuid('Invalid list ID'),
  position: z.number().int().optional()
});

// Label validation schemas
export const createLabelSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100),
  color: z.string().min(1, 'Color is required').max(20)
});

export const updateLabelSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  color: z.string().min(1).max(20).optional()
});

// Comment validation schemas
export const createCommentSchema = z.object({
  content: z.string().min(1, 'Content is required')
});

export const updateCommentSchema = z.object({
  content: z.string().min(1, 'Content is required')
});

// Type exports
export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type CreateWorkspaceInput = z.infer<typeof createWorkspaceSchema>;
export type UpdateWorkspaceInput = z.infer<typeof updateWorkspaceSchema>;
export type CreateBoardInput = z.infer<typeof createBoardSchema>;
export type UpdateBoardInput = z.infer<typeof updateBoardSchema>;
export type CreateListInput = z.infer<typeof createListSchema>;
export type UpdateListInput = z.infer<typeof updateListSchema>;
export type CreateTaskInput = z.infer<typeof createTaskSchema>;
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;
export type MoveTaskInput = z.infer<typeof moveTaskSchema>;
export type CreateLabelInput = z.infer<typeof createLabelSchema>;
export type UpdateLabelInput = z.infer<typeof updateLabelSchema>;
export type CreateCommentInput = z.infer<typeof createCommentSchema>;
export type UpdateCommentInput = z.infer<typeof updateCommentSchema>;