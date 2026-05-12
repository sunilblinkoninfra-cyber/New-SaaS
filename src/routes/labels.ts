// @ts-nocheck
import { Router, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { eq, and } from 'drizzle-orm';
import { db } from '../db/index.js';
import { labels, workspaceMembers, boards, lists } from '../db/schema.js';
import { AppError } from '../middleware/error.js';
import { authenticate, AuthRequest } from '../middleware/auth.js';
import { createLabelSchema, updateLabelSchema } from '../utils/validation.js';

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

// List labels in workspace
router.get('/workspaces/:workspaceId/labels', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { workspaceId } = req.params;

    await checkWorkspaceAccess(workspaceId, req.user!.userId);

    const workspaceLabels = await db.query.labels.findMany({
      where: eq(labels.workspaceId, workspaceId)
    });

    res.json({ labels: workspaceLabels });
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }
    console.error('List labels error:', error);
    throw new AppError(500, 'Failed to list labels');
  }
});

// Create label
router.post('/workspaces/:workspaceId/labels', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { workspaceId } = req.params;

    await checkWorkspaceAccess(workspaceId, req.user!.userId);

    const validation = createLabelSchema.safeParse(req.body);

    if (!validation.success) {
      throw new AppError(400, validation.error.errors[0].message);
    }

    const { name, color } = validation.data;

    await db.insert(labels).values({
      id: uuidv4(),
      name,
      color,
      workspaceId
    });

    res.status(201).json({
      message: 'Label created successfully',
      label: {
        id: uuidv4(),
        name,
        color,
        workspaceId
      }
    });
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }
    console.error('Create label error:', error);
    throw new AppError(500, 'Failed to create label');
  }
});

// Update label
router.put('/labels/:id', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const label = await db.query.labels.findFirst({
      where: eq(labels.id, id)
    });

    if (!label) {
      throw new AppError(404, 'Label not found');
    }

    await checkWorkspaceAccess(label.workspaceId, req.user!.userId);

    const validation = updateLabelSchema.safeParse(req.body);

    if (!validation.success) {
      throw new AppError(400, validation.error.errors[0].message);
    }

    const { name, color } = validation.data;

    await db.update(labels)
      .set({
        ...(name && { name }),
        ...(color && { color })
      })
      .where(eq(labels.id, id));

    const updatedLabel = await db.query.labels.findFirst({
      where: eq(labels.id, id)
    });

    res.json({
      message: 'Label updated successfully',
      label: updatedLabel
    });
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }
    console.error('Update label error:', error);
    throw new AppError(500, 'Failed to update label');
  }
});

// Delete label
router.delete('/labels/:id', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const label = await db.query.labels.findFirst({
      where: eq(labels.id, id)
    });

    if (!label) {
      throw new AppError(404, 'Label not found');
    }

    await checkWorkspaceAccess(label.workspaceId, req.user!.userId);

    await db.delete(labels).where(eq(labels.id, id));

    res.json({ message: 'Label deleted successfully' });
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }
    console.error('Delete label error:', error);
    throw new AppError(500, 'Failed to delete label');
  }
});

export default router;