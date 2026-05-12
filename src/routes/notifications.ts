// @ts-nocheck
import { Router, Response } from 'express';
import { db } from '../db/index.js';
import { notifications } from '../db/schema.js';
import { eq } from 'drizzle-orm';
import { AppError } from '../middleware/error.js';
import { authenticate, AuthRequest } from '../middleware/auth.js';

const router = Router();

// Get user notifications
router.get('/', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const userNotifications = await db.query.notifications.findMany({
      where: eq(notifications.userId, req.user!.userId)
    });

    res.json({ notifications: userNotifications });
  } catch (error) {
    console.error('Get notifications error:', error);
    throw new AppError(500, 'Failed to get notifications');
  }
});

// Mark notification as read
router.put('/:id/read', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const notification = await db.query.notifications.findFirst({
      where: eq(notifications.id, id)
    });

    if (!notification) {
      throw new AppError(404, 'Notification not found');
    }

    if (notification.userId !== req.user!.userId) {
      throw new AppError(403, 'Not authorized');
    }

    await db.update(notifications)
      .set({ isRead: true })
      .where(eq(notifications.id, id));

    const updatedNotification = await db.query.notifications.findFirst({
      where: eq(notifications.id, id)
    });

    res.json({
      message: 'Notification marked as read',
      notification: updatedNotification
    });
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }
    console.error('Mark read error:', error);
    throw new AppError(500, 'Failed to mark notification as read');
  }
});

// Mark all notifications as read
router.put('/read-all', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    await db.update(notifications)
      .set({ isRead: true })
      .where(eq(notifications.userId, req.user!.userId));

    res.json({ message: 'All notifications marked as read' });
  } catch (error) {
    console.error('Mark all read error:', error);
    throw new AppError(500, 'Failed to mark all notifications as read');
  }
});

export default router;