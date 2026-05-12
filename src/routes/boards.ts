// @ts-nocheck
import { Router, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { eq, and } from 'drizzle-orm';
import { db } from '../db/index.js';
import { boards, lists, workspaceMembers } from '../db/schema.js';
import { AppError } from '../middleware/error.js';
import { authenticate, AuthRequest } from '../middleware/auth.js';
import { createBoardSchema, updateBoardSchema } from '../utils/validation.js';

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

// List boards in workspace
router.get('/workspaces/:workspaceId/boards', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { workspaceId } = req.params;

    await checkWorkspaceAccess(workspaceId, req.user!.userId);

    const boardsList = await db.query.boards.findMany({
      where: eq(boards.workspaceId, workspaceId)
    });

    // Get task counts for each board
    const boardsWithCounts = await Promise.all(
      boardsList.map(async (board) => {
        const boardLists = await db.query.lists.findMany({
          where: eq(lists.boardId, board.id)
        });
        return {
          ...board,
          listCount: boardLists.length
        };
      })
    );

    res.json({ boards: boardsWithCounts });
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }
    console.error('List boards error:', error);
    throw new AppError(500, 'Failed to list boards');
  }
});

// Create board
router.post('/workspaces/:workspaceId/boards', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { workspaceId } = req.params;

    await checkWorkspaceAccess(workspaceId, req.user!.userId);

    const validation = createBoardSchema.safeParse(req.body);

    if (!validation.success) {
      throw new AppError(400, validation.error.errors[0].message);
    }

    const { name, description } = validation.data;
    const now = new Date();
    const boardId = uuidv4();

    await db.insert(boards).values({
      id: boardId,
      workspaceId,
      name,
      description,
      isArchived: false,
      createdAt: now,
      updatedAt: now
    });

    // Create default lists
    const defaultLists = ['To Do', 'In Progress', 'Done'];
    for (let i = 0; i < defaultLists.length; i++) {
      await db.insert(lists).values({
        id: uuidv4(),
        boardId,
        name: defaultLists[i],
        position: i,
        createdAt: now,
        updatedAt: now
      });
    }

    res.status(201).json({
      message: 'Board created successfully',
      board: {
        id: boardId,
        workspaceId,
        name,
        description,
        isArchived: false,
        listCount: defaultLists.length,
        createdAt: now,
        updatedAt: now
      }
    });
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }
    console.error('Create board error:', error);
    throw new AppError(500, 'Failed to create board');
  }
});

// Get board with lists and tasks
router.get('/boards/:id', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const board = await db.query.boards.findFirst({
      where: eq(boards.id, id)
    });

    if (!board) {
      throw new AppError(404, 'Board not found');
    }

    await checkWorkspaceAccess(board.workspaceId, req.user!.userId);

    // Get lists
    const boardLists = await db.query.lists.findMany({
      where: eq(lists.boardId, id)
    });

    // Get tasks for each list
    const listsWithTasks = await Promise.all(
      boardLists.map(async (list) => {
        const listTasks = await db.query.tasks.findMany({
          where: eq(tasks.listId, list.id)
        });
        return {
          ...list,
          tasks: listTasks.sort((a, b) => a.position - b.position)
        };
      })
    );

    res.json({
      board: {
        ...board,
        lists: listsWithTasks
      }
    });
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }
    console.error('Get board error:', error);
    throw new AppError(500, 'Failed to get board');
  }
});

// Update board
router.put('/boards/:id', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const board = await db.query.boards.findFirst({
      where: eq(boards.id, id)
    });

    if (!board) {
      throw new AppError(404, 'Board not found');
    }

    await checkWorkspaceAccess(board.workspaceId, req.user!.userId);

    const validation = updateBoardSchema.safeParse(req.body);

    if (!validation.success) {
      throw new AppError(400, validation.error.errors[0].message);
    }

    const { name, description, isArchived } = validation.data;
    const now = new Date();

    await db.update(boards)
      .set({
        ...(name && { name }),
        ...(description !== undefined && { description }),
        ...(isArchived !== undefined && { isArchived }),
        updatedAt: now
      })
      .where(eq(boards.id, id));

    const updatedBoard = await db.query.boards.findFirst({
      where: eq(boards.id, id)
    });

    res.json({
      message: 'Board updated successfully',
      board: updatedBoard
    });
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }
    console.error('Update board error:', error);
    throw new AppError(500, 'Failed to update board');
  }
});

// Delete board
router.delete('/boards/:id', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const board = await db.query.boards.findFirst({
      where: eq(boards.id, id)
    });

    if (!board) {
      throw new AppError(404, 'Board not found');
    }

    await checkWorkspaceAccess(board.workspaceId, req.user!.userId);

    await db.delete(boards).where(eq(boards.id, id));

    res.json({ message: 'Board deleted successfully' });
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }
    console.error('Delete board error:', error);
    throw new AppError(500, 'Failed to delete board');
  }
});

export { checkWorkspaceAccess };
export default router;