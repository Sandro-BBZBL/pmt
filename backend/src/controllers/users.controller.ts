import { Request, Response, NextFunction } from 'express';
import prisma from '../config/database';
import { AuthRequest } from '../middleware/auth';
import { createError } from '../middleware/errorHandler';
import { generateSecureToken } from '../utils/crypto';
import { sendInviteEmail } from '../services/email.service';

/**
 * GET /api/users
 * List all users (Admin only)
 */
export const getUsers = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        isActive: true,
        avatar: true,
        lastLogin: true,
        createdAt: true,
        updatedAt: true,
        _count: {
          select: { projectMembers: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json({
      success: true,
      data: users,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/users
 * Create a new user (Admin only) — sends invite
 */
export const createUser = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { email, firstName, lastName, role } = req.body;

    // Check if user already exists
    const existing = await prisma.user.findUnique({
      where: { email: email.toLowerCase().trim() },
    });

    if (existing) {
      throw createError('A user with this email already exists.', 409);
    }

    // Generate invite token
    const inviteToken = generateSecureToken();
    const inviteExpiresAt = new Date(Date.now() + 48 * 60 * 60 * 1000); // 48 hours

    // Create user
    const user = await prisma.user.create({
      data: {
        email: email.toLowerCase().trim(),
        firstName,
        lastName,
        role: role || 'USER',
        isActive: false,
        inviteToken,
        inviteExpiresAt,
      },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    // Send invite email (or return invite URL)
    const { sent, inviteUrl } = await sendInviteEmail(
      user.email,
      user.firstName,
      inviteToken
    );

    // Create notification
    await prisma.notification.create({
      data: {
        userId: req.user!.id,
        title: 'User Created',
        message: `New user ${firstName} ${lastName} (${email}) has been created.`,
        type: 'SUCCESS',
      },
    });

    res.status(201).json({
      success: true,
      data: {
        user,
        inviteUrl: sent ? undefined : inviteUrl, // Return URL if email wasn't sent
        emailSent: sent,
      },
      message: sent
        ? 'User created. Invite email sent.'
        : 'User created. Copy the invite link and send it manually.',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/users/:id
 * Get user details (Admin only)
 */
export const getUser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;

    const user = await prisma.user.findUnique({
      where: { id: parseInt(id) },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        isActive: true,
        avatar: true,
        lastLogin: true,
        createdAt: true,
        updatedAt: true,
        _count: {
          select: {
            projectMembers: true,
            documents: true,
            finances: true,
          },
        },
      },
    });

    if (!user) {
      throw createError('User not found.', 404);
    }

    res.json({
      success: true,
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/users/:id
 * Update user (Admin only)
 */
export const updateUser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const { firstName, lastName, role, isActive } = req.body;

    const user = await prisma.user.update({
      where: { id: parseInt(id) },
      data: {
        ...(firstName && { firstName }),
        ...(lastName && { lastName }),
        ...(role && { role }),
        ...(typeof isActive === 'boolean' && { isActive }),
      },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        isActive: true,
        avatar: true,
        lastLogin: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    res.json({
      success: true,
      data: user,
      message: 'User updated successfully.',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/users/:id
 * Deactivate user (Admin only)
 */
export const deleteUser = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const userId = parseInt(id);

    // Prevent self-deletion
    if (userId === req.user!.id) {
      throw createError('You cannot deactivate your own account.', 400);
    }

    await prisma.user.update({
      where: { id: userId },
      data: { isActive: false },
    });

    res.json({
      success: true,
      message: 'User deactivated successfully.',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/users/:id/resend-invite
 * Resend invite link (Admin only)
 */
export const resendInvite = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;

    const user = await prisma.user.findUnique({
      where: { id: parseInt(id) },
    });

    if (!user) {
      throw createError('User not found.', 404);
    }

    if (user.isActive) {
      throw createError('User is already active.', 400);
    }

    // Generate new invite token
    const inviteToken = generateSecureToken();
    const inviteExpiresAt = new Date(Date.now() + 48 * 60 * 60 * 1000);

    await prisma.user.update({
      where: { id: user.id },
      data: { inviteToken, inviteExpiresAt },
    });

    // Send invite email
    const { sent, inviteUrl } = await sendInviteEmail(
      user.email,
      user.firstName,
      inviteToken
    );

    res.json({
      success: true,
      data: {
        inviteUrl: sent ? undefined : inviteUrl,
        emailSent: sent,
      },
      message: sent
        ? 'Invite email resent.'
        : 'New invite link generated. Copy and send it manually.',
    });
  } catch (error) {
    next(error);
  }
};
