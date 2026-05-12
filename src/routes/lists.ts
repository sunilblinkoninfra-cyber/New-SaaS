// @ts-nocheck
import { Router, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { eq, and } from 'drizzle-orm';
import { db } from '../db/index.js';
import { lists, boards, workspaceMembers } from '../db/schema.js';
import { AppError } from '../middleware/error.js';
import { authenticate, AuthRequest } from '../middleware/auth.js';
import { createListSchema, updateListSchema } from '../utils/validation.js';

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

// Get lists in board
router.get('/boards/:boardId/lists', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { boardId } = req.params;

    const board = await db.query.boards.findFirst({
      where: eq(boards.id, boardId)
    });

    if (!board) {
      throw new AppError(404, 'Board not found');
    }

    await checkWorkspaceAccess(board.workspaceId, req.user!.userId);

    const boardLists = await db.query.lists.findMany({
      where: eq(lists.boardId, boardId)
    });

    res.json({ lists: boardLists });
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }
    console.error('Get lists error:', error);
    throw new AppError(500, 'Failed to get lists');
  }
});

// Create list
router.post('/boards/:boardId/lists', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { boardId } = req.params;

    const board = await db.query.boards.findFirst({
      where: eq(boards.id, boardId)
    });

    if (!board) {
      throw new AppError(404, 'Board not found');
    }

    await checkWorkspaceAccess(board.workspaceId, req.user!.userId);

    const validation = createListSchema.safeParse(req.body);

    if (!validation.success) {
      throw new AppError(400, validation.error.errors[0].message);
    }

    const { name, position } = validation.data;

    // Get current max position
    const existingLists = await db.query.lists.findMany({
      where: eq(lists.boardId, boardId)
    });

    const maxPosition = existingLists.length > 0
      ? Math.max(...existingLists.map(l => l.position))
      : -1;

    const now = new Date();

    await db.insert(lists).values({
      id: uuidv4(),
      boardId,
      name,
      position: position ?? maxPosition + 1,
      createdAt: now,
      updatedAt: now
    });

    res.status(201).json({
      message: 'List created successfully',
      list: {
        boardId,
        name,
        position: position ?? maxPosition + 1,
        createdAt: now,
        updatedAt: now
      }
    });
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }
    console.error('Create list error:', error);
    throw new AppError(500, 'Failed to create list');
  }
});

// Update list
router.put('/lists/:id', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const list = await db.query.lists.findFirst({
      where: eq(lists.id, id)
    });

    if (!list) {
      throw new AppError(404, 'List not found');
    }

    const board = await db.query.boards.findFirst({
      where: eq(boards.id, list.boardId)
    });

    await checkWorkspaceAccess(board!.workspaceId, req.user!.userId);

    const validation = updateListSchema.safeParse(req.body);

    if (!validation.success) {
      throw new AppError(400, validation.error.errors[0].message);
    }

    const { name, position } = validation.data;
    const now = new Date();

    await db.update(lists)
      .set({
        ...(name && { name }),
        ...(position !== undefined && { position }),
        updatedAt: now
      })
      .where(eq(lists.id, id));

    const updatedList = await db.query.lists.findFirst({
      where: eq(lists.id, id)
    });

    res.json({
      message: 'List updated successfully',
      list: updatedList
    });
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }
    console.error('Update list error:', error);
    throw new AppError(500, 'Failed to update list');
  }
});

// Delete list
router.delete('/lists/:id', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const list = await db.query.lists.findFirst({
      where: eq(lists.id, id)
    });

    if (!list) {
      throw new AppError(404, 'List not found');
    }

    const board = await db.query.boards.findFirst({
      where: eq(boards.id, list.boardId)
    });

    await checkWorkspaceAccess(board!.workspaceId, req.user!.userId);

    await db.delete(lists).where(eq(lists.id, id));

    res.json({ message: 'List deleted successfully' });
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }
    console.error('Delete list error:', error);
    throw new AppError(500, 'Failed to delete list');
  }
});

// Reorder lists
router.put('/lists/:id/reorder', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { position } = req.body;

    if (typeof position !== 'number') {
      throw new AppError(400, 'Position is required');
    }

    const list = await db.query.lists.findFirst({
      where: eq(lists.id, id)
    });

    if (!list) {
      throw new AppError(404, 'List not found');
    }

    const board = await db.query.boards.findFirst({
      where: eq(boards.id, list.boardId)
    });

    await checkWorkspaceAccess(board!.workspaceId, req.user!.userId);

    const now = new Date();

    await db.update(lists)
      .set({ position, updatedAt: now })
      .where(eq(lists.id, id));

    const updatedList = await db.query.lists.findFirst({
      where: eq(lists.id, id)
    });

    res.json({
      message: 'List reordered successfully',
      list: updatedList
    });
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }
    console.error('Reorder list error:', error);
    throw new AppError(500, 'Failed to reorder list');
  }
});

export default router;