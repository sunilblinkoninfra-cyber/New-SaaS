// @ts-nocheck
import { Router, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { eq, and } from 'drizzle-orm';
import { db } from '../db/index.js';
import { tasks, lists, boards, workspaceMembers } from '../db/schema.js';
import { AppError } from '../middleware/error.js';
import { authenticate, AuthRequest } from '../middleware/auth.js';
import { createTaskSchema, updateTaskSchema, moveTaskSchema } from '../utils/validation.js';

const router = Router();

// Helper to check workspace access
async function checkWorkspaceAccess(workspaceId: string, userId: string): Promise<string> {
  const member = await db.query.workspaceMembers.findFirst({
    where: and(
      eq(workspaceMembers.workspaceId, workspaceId),
      eq(workspaceMembers.userId, userId)
    )
  });

  if (!member) {
    throw new AppError(403, 'Not a member of this workspace');
  }

  return member.role;
}

// Get tasks in list
router.get('/lists/:listId/tasks', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { listId } = req.params;

    const list = await db.query.lists.findFirst({
      where: eq(lists.id, listId)
    });

    if (!list) {
      throw new AppError(404, 'List not found');
    }

    const board = await db.query.boards.findFirst({
      where: eq(boards.id, list.boardId)
    });

    await checkWorkspaceAccess(board!.workspaceId, req.user!.userId);

    const listTasks = await db.query.tasks.findMany({
      where: eq(tasks.listId, listId)
    });

    res.json({ tasks: listTasks.sort((a, b) => a.position - b.position) });
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }
    console.error('Get tasks error:', error);
    throw new AppError(500, 'Failed to get tasks');
  }
});

// Create task
router.post('/lists/:listId/tasks', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { listId } = req.params;

    const list = await db.query.lists.findFirst({
      where: eq(lists.id, listId)
    });

    if (!list) {
      throw new AppError(404, 'List not found');
    }

    const board = await db.query.boards.findFirst({
      where: eq(boards.id, list.boardId)
    });

    await checkWorkspaceAccess(board!.workspaceId, req.user!.userId);

    const validation = createTaskSchema.safeParse(req.body);

    if (!validation.success) {
      throw new AppError(400, validation.error.errors[0].message);
    }

    const { title, description, position, dueDate, priority, assignedTo } = validation.data;

    // Get current max position
    const existingTasks = await db.query.tasks.findMany({
      where: eq(tasks.listId, listId)
    });

    const maxPosition = existingTasks.length > 0
      ? Math.max(...existingTasks.map(t => t.position))
      : -1;

    const now = new Date();

    await db.insert(tasks).values({
      id: uuidv4(),
      listId,
      title,
      description,
      position: position ?? maxPosition + 1,
      dueDate: dueDate ? new Date(dueDate) : null,
      priority: priority ?? 'medium',
      isCompleted: false,
      assignedTo,
      createdBy: req.user!.userId,
      createdAt: now,
      updatedAt: now
    });

    res.status(201).json({
      message: 'Task created successfully'
    });
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }
    console.error('Create task error:', error);
    throw new AppError(500, 'Failed to create task');
  }
});

// Get task details
router.get('/tasks/:id', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const task = await db.query.tasks.findFirst({
      where: eq(tasks.id, id)
    });

    if (!task) {
      throw new AppError(404, 'Task not found');
    }

    const list = await db.query.lists.findFirst({
      where: eq(lists.id, task.listId)
    });

    const board = await db.query.boards.findFirst({
      where: eq(boards.id, list!.boardId)
    });

    await checkWorkspaceAccess(board!.workspaceId, req.user!.userId);

    res.json({ task });
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }
    console.error('Get task error:', error);
    throw new AppError(500, 'Failed to get task');
  }
});

// Update task
router.put('/tasks/:id', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const task = await db.query.tasks.findFirst({
      where: eq(tasks.id, id)
    });

    if (!task) {
      throw new AppError(404, 'Task not found');
    }

    const list = await db.query.lists.findFirst({
      where: eq(lists.id, task.listId)
    });

    const board = await db.query.boards.findFirst({
      where: eq(boards.id, list!.boardId)
    });

    await checkWorkspaceAccess(board!.workspaceId, req.user!.userId);

    const validation = updateTaskSchema.safeParse(req.body);

    if (!validation.success) {
      throw new AppError(400, validation.error.errors[0].message);
    }

    const { title, description, position, dueDate, priority, isCompleted, assignedTo } = validation.data;
    const now = new Date();

    await db.update(tasks)
      .set({
        ...(title && { title }),
        ...(description !== undefined && { description }),
        ...(position !== undefined && { position }),
        ...(dueDate !== undefined && { dueDate: dueDate ? new Date(dueDate) : null }),
        ...(priority && { priority }),
        ...(isCompleted !== undefined && { isCompleted }),
        ...(assignedTo !== undefined && { assignedTo }),
        updatedAt: now
      })
      .where(eq(tasks.id, id));

    const updatedTask = await db.query.tasks.findFirst({
      where: eq(tasks.id, id)
    });

    res.json({
      message: 'Task updated successfully',
      task: updatedTask
    });
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }
    console.error('Update task error:', error);
    throw new AppError(500, 'Failed to update task');
  }
});

// Delete task
router.delete('/tasks/:id', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const task = await db.query.tasks.findFirst({
      where: eq(tasks.id, id)
    });

    if (!task) {
      throw new AppError(404, 'Task not found');
    }

    const list = await db.query.lists.findFirst({
      where: eq(lists.id, task.listId)
    });

    const board = await db.query.boards.findFirst({
      where: eq(boards.id, list!.boardId)
    });

    await checkWorkspaceAccess(board!.workspaceId, req.user!.userId);

    await db.delete(tasks).where(eq(tasks.id, id));

    res.json({ message: 'Task deleted successfully' });
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }
    console.error('Delete task error:', error);
    throw new AppError(500, 'Failed to delete task');
  }
});

// Move task to different list
router.put('/tasks/:id/move', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const validation = moveTaskSchema.safeParse(req.body);

    if (!validation.success) {
      throw new AppError(400, validation.error.errors[0].message);
    }

    const { listId, position } = validation.data;

    const task = await db.query.tasks.findFirst({
      where: eq(tasks.id, id)
    });

    if (!task) {
      throw new AppError(404, 'Task not found');
    }

    const list = await db.query.lists.findFirst({
      where: eq(lists.id, task.listId)
    });

    const board = await db.query.boards.findFirst({
      where: eq(boards.id, list!.boardId)
    });

    await checkWorkspaceAccess(board!.workspaceId, req.user!.userId);

    // Get max position in destination list
    const existingTasks = await db.query.tasks.findMany({
      where: eq(tasks.listId, listId)
    });

    const maxPosition = existingTasks.length > 0
      ? Math.max(...existingTasks.map(t => t.position))
      : -1;

    const now = new Date();

    await db.update(tasks)
      .set({
        listId,
        position: position ?? maxPosition + 1,
        updatedAt: now
      })
      .where(eq(tasks.id, id));

    const updatedTask = await db.query.tasks.findFirst({
      where: eq(tasks.id, id)
    });

    res.json({
      message: 'Task moved successfully',
      task: updatedTask
    });
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }
    console.error('Move task error:', error);
    throw new AppError(500, 'Failed to move task');
  }
});

// Reorder task within list
router.put('/tasks/:id/reorder', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { position } = req.body;

    if (typeof position !== 'number') {
      throw new AppError(400, 'Position is required');
    }

    const task = await db.query.tasks.findFirst({
      where: eq(tasks.id, id)
    });

    if (!task) {
      throw new AppError(404, 'Task not found');
    }

    const list = await db.query.lists.findFirst({
      where: eq(lists.id, task.listId)
    });

    const board = await db.query.boards.findFirst({
      where: eq(boards.id, list!.boardId)
    });

    await checkWorkspaceAccess(board!.workspaceId, req.user!.userId);

    const now = new Date();

    await db.update(tasks)
      .set({ position, updatedAt: now })
      .where(eq(tasks.id, id));

    const updatedTask = await db.query.tasks.findFirst({
      where: eq(tasks.id, id)
    });

    res.json({
      message: 'Task reordered successfully',
      task: updatedTask
    });
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }
    console.error('Reorder task error:', error);
    throw new AppError(500, 'Failed to reorder task');
  }
});

// Assign task to user
router.post('/tasks/:id/assign', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { userId } = req.body;

    const task = await db.query.tasks.findFirst({
      where: eq(tasks.id, id)
    });

    if (!task) {
      throw new AppError(404, 'Task not found');
    }

    const list = await db.query.lists.findFirst({
      where: eq(lists.id, task.listId)
    });

    const board = await db.query.boards.findFirst({
      where: eq(boards.id, list!.boardId)
    });

    await checkWorkspaceAccess(board!.workspaceId, req.user!.userId);

    const now = new Date();

    await db.update(tasks)
      .set({
        assignedTo: userId,
        updatedAt: now
      })
      .where(eq(tasks.id, id));

    const updatedTask = await db.query.tasks.findFirst({
      where: eq(tasks.id, id)
    });

    res.json({
      message: 'Task assigned successfully',
      task: updatedTask
    });
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }
    console.error('Assign task error:', error);
    throw new AppError(500, 'Failed to assign task');
  }
});

export default router;