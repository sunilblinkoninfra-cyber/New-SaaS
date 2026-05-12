// @ts-nocheck
import { Router, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { eq } from 'drizzle-orm';
import { db } from '../db/index.js';
import { comments, tasks, lists, boards, workspaceMembers } from '../db/schema.js';
import { and } from 'drizzle-orm';
import { AppError } from '../middleware/error.js';
import { authenticate, AuthRequest } from '../middleware/auth.js';
import { createCommentSchema, updateCommentSchema } from '../utils/validation.js';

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

// Get comments for task
router.get('/tasks/:taskId/comments', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { taskId } = req.params;

    const task = await db.query.tasks.findFirst({
      where: eq(tasks.id, taskId)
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

    const taskComments = await db.query.comments.findMany({
      where: eq(comments.taskId, taskId)
    });

    res.json({ comments: taskComments });
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }
    console.error('Get comments error:', error);
    throw new AppError(500, 'Failed to get comments');
  }
});

// Add comment to task
router.post('/tasks/:taskId/comments', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { taskId } = req.params;

    const task = await db.query.tasks.findFirst({
      where: eq(tasks.id, taskId)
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

    const validation = createCommentSchema.safeParse(req.body);

    if (!validation.success) {
      throw new AppError(400, validation.error.errors[0].message);
    }

    const { content } = validation.data;
    const now = new Date();

    await db.insert(comments).values({
      id: uuidv4(),
      taskId,
      userId: req.user!.userId,
      content,
      createdAt: now,
      updatedAt: now
    });

    res.status(201).json({
      message: 'Comment added successfully',
      comment: {
        id: uuidv4(),
        taskId,
        userId: req.user!.userId,
        content,
        createdAt: now,
        updatedAt: now
      }
    });
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }
    console.error('Add comment error:', error);
    throw new AppError(500, 'Failed to add comment');
  }
});

// Update comment
router.put('/comments/:id', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const comment = await db.query.comments.findFirst({
      where: eq(comments.id, id)
    });

    if (!comment) {
      throw new AppError(404, 'Comment not found');
    }

    // Only allow author to update their own comment
    if (comment.userId !== req.user!.userId) {
      throw new AppError(403, 'Not authorized to update this comment');
    }

    const validation = updateCommentSchema.safeParse(req.body);

    if (!validation.success) {
      throw new AppError(400, validation.error.errors[0].message);
    }

    const { content } = validation.data;
    const now = new Date();

    await db.update(comments)
      .set({
        content,
        updatedAt: now
      })
      .where(eq(comments.id, id));

    const updatedComment = await db.query.comments.findFirst({
      where: eq(comments.id, id)
    });

    res.json({
      message: 'Comment updated successfully',
      comment: updatedComment
    });
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }
    console.error('Update comment error:', error);
    throw new AppError(500, 'Failed to update comment');
  }
});

// Delete comment
router.delete('/comments/:id', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const comment = await db.query.comments.findFirst({
      where: eq(comments.id, id)
    });

    if (!comment) {
      throw new AppError(404, 'Comment not found');
    }

    // Only allow author to delete their own comment
    if (comment.userId !== req.user!.userId) {
      throw new AppError(403, 'Not authorized to delete this comment');
    }

    await db.delete(comments).where(eq(comments.id, id));

    res.json({ message: 'Comment deleted successfully' });
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }
    console.error('Delete comment error:', error);
    throw new AppError(500, 'Failed to delete comment');
  }
});

export default router;