// @ts-nocheck
import { Router, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { db } from '../db/index.js';
import { workspaces, workspaceMembers, boards } from '../db/schema.js';
import { eq, and, inArray, like } from 'drizzle-orm';
import { AppError } from '../middleware/error.js';
import { authenticate, AuthRequest } from '../middleware/auth.js';
import { createWorkspaceSchema, updateWorkspaceSchema } from '../utils/validation.js';

const router = Router();

// List user's workspaces
router.get('/', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    // Get workspaces where user is a member
    const memberWorkspaces = await db.query.workspaceMembers.findMany({
      where: eq(workspaceMembers.userId, req.user!.userId)
    });

    const workspaceIds = memberWorkspaces.map((m: { workspaceId: string }) => m.workspaceId);

    if (workspaceIds.length === 0) {
      res.json({ workspaces: [] });
      return;
    }

    const workspacesList = await db.query.workspaces.findMany({
      where: inArray(workspaces.id, workspaceIds)
    });

    // Get workspace members count for each
    const workspacesWithMembers = await Promise.all(
      workspacesList.map(async (ws) => {
        const members = await db.query.workspaceMembers.findMany({
          where: eq(workspaceMembers.workspaceId, ws.id)
        });
        const memberRole = members.find((m: { userId: string; role: string }) => m.userId === req.user!.userId)?.role || 'member';
        return {
          ...ws,
          memberCount: members.length,
          userRole: memberRole
        };
      })
    );

    res.json({ workspaces: workspacesWithMembers });
  } catch (error) {
    console.error('List workspaces error:', error);
    throw new AppError(500, 'Failed to list workspaces');
  }
});

// Create workspace
router.post('/', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const validation = createWorkspaceSchema.safeParse(req.body);

    if (!validation.success) {
      throw new AppError(400, validation.error.errors[0].message);
    }

    const { name, description } = validation.data;
    const now = new Date();
    const workspaceId = uuidv4();

    // Create workspace
    await db.insert(workspaces).values({
      id: workspaceId,
      name,
      description,
      ownerId: req.user!.userId,
      createdAt: now,
      updatedAt: now
    });

    // Add owner as member
    await db.insert(workspaceMembers).values({
      workspaceId,
      userId: req.user!.userId,
      role: 'owner',
      joinedAt: now
    });

    res.status(201).json({
      message: 'Workspace created successfully',
      workspace: {
        id: workspaceId,
        name,
        description,
        ownerId: req.user!.userId,
        memberCount: 1,
        userRole: 'owner',
        createdAt: now,
        updatedAt: now
      }
    });
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }
    console.error('Create workspace error:', error);
    throw new AppError(500, 'Failed to create workspace');
  }
});

// Get workspace details
router.get('/:id', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    // Check if user is a member
    const member = await db.query.workspaceMembers.findFirst({
      where: and(
        eq(workspaceMembers.workspaceId, id),
        eq(workspaceMembers.userId, req.user!.userId)
      )
    });

    if (!member) {
      throw new AppError(403, 'Not a member of this workspace');
    }

    const workspace = await db.query.workspaces.findFirst({
      where: eq(workspaces.id, id)
    });

    if (!workspace) {
      throw new AppError(404, 'Workspace not found');
    }

    // Get all members
    const allMembers = await db.query.workspaceMembers.findMany({
      where: eq(workspaceMembers.workspaceId, id)
    });

    res.json({
      workspace: {
        ...workspace,
        memberCount: allMembers.length,
        userRole: member.role || 'member'
      }
    });
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }
    console.error('Get workspace error:', error);
    throw new AppError(500, 'Failed to get workspace');
  }
});

// Update workspace
router.put('/:id', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    // Check if user is owner or admin
    const member = await db.query.workspaceMembers.findFirst({
      where: and(
        eq(workspaceMembers.workspaceId, id),
        eq(workspaceMembers.userId, req.user!.userId)
      )
    });

    if (!member || !['owner', 'admin'].includes(member.role || '')) {
      throw new AppError(403, 'Not authorized to update this workspace');
    }

    const validation = updateWorkspaceSchema.safeParse(req.body);

    if (!validation.success) {
      throw new AppError(400, validation.error.errors[0].message);
    }

    const { name, description } = validation.data;
    const now = new Date();

    await db.update(workspaces)
      .set({
        ...(name && { name }),
        ...(description !== undefined && { description }),
        updatedAt: now
      })
      .where(eq(workspaces.id, id));

    const workspace = await db.query.workspaces.findFirst({
      where: eq(workspaces.id, id)
    });

    res.json({
      message: 'Workspace updated successfully',
      workspace
    });
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }
    console.error('Update workspace error:', error);
    throw new AppError(500, 'Failed to update workspace');
  }
});

// Delete workspace
router.delete('/:id', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    // Check if user is owner
    const member = await db.query.workspaceMembers.findFirst({
      where: and(
        eq(workspaceMembers.workspaceId, id),
        eq(workspaceMembers.userId, req.user!.userId)
      )
    });

    if (!member || member.role !== 'owner') {
      throw new AppError(403, 'Only owner can delete this workspace');
    }

    await db.delete(workspaces).where(eq(workspaces.id, id));

    res.json({ message: 'Workspace deleted successfully' });
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }
    console.error('Delete workspace error:', error);
    throw new AppError(500, 'Failed to delete workspace');
  }
});

// Add member to workspace
router.post('/:id/members', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { userId, role = 'member' } = req.body;

    // Check if user is owner or admin
    const member = await db.query.workspaceMembers.findFirst({
      where: and(
        eq(workspaceMembers.workspaceId, id),
        eq(workspaceMembers.userId, req.user!.userId)
      )
    });

    if (!member || !['owner', 'admin'].includes(member.role || '')) {
      throw new AppError(403, 'Not authorized to add members');
    }

    // Check if user is already a member
    const existingMember = await db.query.workspaceMembers.findFirst({
      where: and(
        eq(workspaceMembers.workspaceId, id),
        eq(workspaceMembers.userId, userId)
      )
    });

    if (existingMember) {
      throw new AppError(400, 'User is already a member');
    }

    const now = new Date();

    await db.insert(workspaceMembers).values({
      workspaceId: id,
      userId,
      role,
      joinedAt: now
    });

    res.status(201).json({
      message: 'Member added successfully',
      member: {
        workspaceId: id,
        userId,
        role,
        joinedAt: now
      }
    });
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }
    console.error('Add member error:', error);
    throw new AppError(500, 'Failed to add member');
  }
});

// Remove member from workspace
router.delete('/:id/members/:userId', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { id, userId } = req.params;

    // Check if user is owner or admin
    const member = await db.query.workspaceMembers.findFirst({
      where: and(
        eq(workspaceMembers.workspaceId, id),
        eq(workspaceMembers.userId, req.user!.userId)
      )
    });

    if (!member || !['owner', 'admin'].includes(member.role || '')) {
      throw new AppError(403, 'Not authorized to remove members');
    }

    // Cannot remove owner
    if (userId === req.user!.userId) {
      throw new AppError(400, 'Cannot remove yourself from workspace');
    }

    await db.delete(workspaceMembers)
      .where(and(
        eq(workspaceMembers.workspaceId, id),
        eq(workspaceMembers.userId, userId)
      ));

    res.json({ message: 'Member removed successfully' });
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }
    console.error('Remove member error:', error);
    throw new AppError(500, 'Failed to remove member');
  }
});

export default router;