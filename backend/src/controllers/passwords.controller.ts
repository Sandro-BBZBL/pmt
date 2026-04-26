import { Request, Response, NextFunction } from 'express';
import prisma from '../config/database';
import { AuthRequest } from '../middleware/auth';
import { createError } from '../middleware/errorHandler';
import { encrypt, decrypt } from '../utils/crypto';

/**
 * GET /api/passwords
 * List user's password entries (passwords encrypted, not returned in list)
 */
export const getPasswords = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { category, search } = req.query;

    const where: any = { userId: req.user!.id };
    if (category) where.category = category;
    if (search) {
      where.OR = [
        { title: { contains: search as string } },
        { username: { contains: search as string } },
        { url: { contains: search as string } },
      ];
    }

    const entries = await prisma.passwordEntry.findMany({
      where,
      select: {
        id: true,
        title: true,
        username: true,
        url: true,
        category: true,
        createdAt: true,
        updatedAt: true,
        // password NOT included in list
      },
      orderBy: { updatedAt: 'desc' },
    });

    res.json({
      success: true,
      data: entries,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/passwords
 * Create encrypted password entry
 */
export const createPassword = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { title, username, password, url, notes, category } = req.body;

    if (!title || !password) {
      throw createError('Title and password are required.', 400);
    }

    const encryptedPassword = encrypt(password);
    const encryptedNotes = notes ? encrypt(notes) : null;

    const entry = await prisma.passwordEntry.create({
      data: {
        userId: req.user!.id,
        title,
        username: username || null,
        password: encryptedPassword,
        url: url || null,
        notes: encryptedNotes,
        category: category || null,
      },
      select: {
        id: true,
        title: true,
        username: true,
        url: true,
        category: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    res.status(201).json({
      success: true,
      data: entry,
      message: 'Password entry created successfully.',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/passwords/:id
 * Get decrypted password entry
 */
export const getPassword = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;

    const entry = await prisma.passwordEntry.findFirst({
      where: { id: parseInt(id), userId: req.user!.id },
    });

    if (!entry) {
      throw createError('Password entry not found.', 404);
    }

    res.json({
      success: true,
      data: {
        ...entry,
        password: decrypt(entry.password),
        notes: entry.notes ? decrypt(entry.notes) : null,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/passwords/:id
 */
export const updatePassword = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const { title, username, password, url, notes, category } = req.body;

    // Verify ownership
    const existing = await prisma.passwordEntry.findFirst({
      where: { id: parseInt(id), userId: req.user!.id },
    });

    if (!existing) {
      throw createError('Password entry not found.', 404);
    }

    const entry = await prisma.passwordEntry.update({
      where: { id: parseInt(id) },
      data: {
        ...(title && { title }),
        ...(username !== undefined && { username: username || null }),
        ...(password && { password: encrypt(password) }),
        ...(url !== undefined && { url: url || null }),
        ...(notes !== undefined && { notes: notes ? encrypt(notes) : null }),
        ...(category !== undefined && { category: category || null }),
      },
      select: {
        id: true,
        title: true,
        username: true,
        url: true,
        category: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    res.json({
      success: true,
      data: entry,
      message: 'Password entry updated successfully.',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/passwords/:id
 */
export const deletePassword = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;

    const existing = await prisma.passwordEntry.findFirst({
      where: { id: parseInt(id), userId: req.user!.id },
    });

    if (!existing) {
      throw createError('Password entry not found.', 404);
    }

    await prisma.passwordEntry.delete({
      where: { id: parseInt(id) },
    });

    res.json({
      success: true,
      message: 'Password entry deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};
