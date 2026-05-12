// @ts-nocheck
import { Router, Response } from 'express';
import { db } from '../db/index.js';
import { users } from '../db/schema.js';
import { eq } from 'drizzle-orm';
import { AppError } from '../middleware/error.js';
import { authenticate, AuthRequest } from '../middleware/auth.js';
import { updateUserSchema } from '../utils/validation.js';

const router = Router();

// Get user profile
router.get('/:id', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    // Only allow users to view their own profile or workspace members
    if (id !== req.user!.userId) {
      throw new AppError(403, 'Not authorized to view this profile');
    }

    const user = await db.query.users.findFirst({
      where: eq(users.id, id)
    });

    if (!user) {
      throw new AppError(404, 'User not found');
    }

    res.json({
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        avatarUrl: user.avatarUrl,
        role: user.role,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt
      }
    });
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }
    console.error('Get user error:', error);
    throw new AppError(500, 'Failed to get user');
  }
});

// Update user profile
router.put('/:id', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    if (id !== req.user!.userId) {
      throw new AppError(403, 'Not authorized to update this profile');
    }

    const validation = updateUserSchema.safeParse(req.body);

    if (!validation.success) {
      throw new AppError(400, validation.error.errors[0].message);
    }

    const { fullName, avatarUrl } = validation.data;
    const now = new Date();

    await db.update(users)
      .set({
        ...(fullName && { fullName }),
        ...(avatarUrl && { avatarUrl }),
        updatedAt: now
      })
      .where(eq(users.id, id));

    const user = await db.query.users.findFirst({
      where: eq(users.id, id)
    });

    res.json({
      message: 'User updated successfully',
      user: {
        id: user!.id,
        email: user!.email,
        fullName: user!.fullName,
        avatarUrl: user!.avatarUrl,
        role: user!.role,
        updatedAt: user!.updatedAt
      }
    });
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }
    console.error('Update user error:', error);
    throw new AppError(500, 'Failed to update user');
  }
});

// Delete user account
router.delete('/:id', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    if (id !== req.user!.userId) {
      throw new AppError(403, 'Not authorized to delete this account');
    }

    await db.delete(users).where(eq(users.id, id));

    res.json({ message: 'User account deleted successfully' });
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }
    console.error('Delete user error:', error);
    throw new AppError(500, 'Failed to delete user');
  }
});

export default router;