import { Response, NextFunction } from 'express';
import path from 'path';
import fs from 'fs';
import prisma from '../config/database';
import { AuthRequest } from '../middleware/auth';
import { createError } from '../middleware/errorHandler';
import { env } from '../config/env';

/**
 * GET /api/documents
 */
export const getDocuments = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { projectId, search, page = '1', pageSize = '20' } = req.query;
    const skip = (parseInt(page as string) - 1) * parseInt(pageSize as string);

    const where: any = {};
    if (projectId) where.projectId = parseInt(projectId as string);
    if (search) {
      where.OR = [
        { name: { contains: search as string } },
        { fileName: { contains: search as string } },
      ];
    }

    const [documents, total] = await Promise.all([
      prisma.document.findMany({
        where,
        include: {
          project: { select: { id: true, name: true } },
          uploadedBy: { select: { id: true, firstName: true, lastName: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: parseInt(pageSize as string),
      }),
      prisma.document.count({ where }),
    ]);

    res.json({
      success: true,
      data: documents,
      pagination: {
        page: parseInt(page as string),
        pageSize: parseInt(pageSize as string),
        total,
        totalPages: Math.ceil(total / parseInt(pageSize as string)),
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/documents/upload
 */
export const uploadDocument = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.file) {
      throw createError('No file uploaded.', 400);
    }

    const { name, projectId } = req.body;

    const document = await prisma.document.create({
      data: {
        name: name || req.file.originalname,
        fileName: req.file.filename,
        filePath: req.file.path,
        fileSize: req.file.size,
        mimeType: req.file.mimetype,
        projectId: projectId ? parseInt(projectId) : null,
        uploadedById: req.user!.id,
      },
      include: {
        project: { select: { id: true, name: true } },
        uploadedBy: { select: { id: true, firstName: true, lastName: true } },
      },
    });

    res.status(201).json({
      success: true,
      data: document,
      message: 'Document uploaded successfully.',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/documents/:id/download
 */
export const downloadDocument = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;

    const document = await prisma.document.findUnique({
      where: { id: parseInt(id) },
    });

    if (!document) {
      throw createError('Document not found.', 404);
    }

    const filePath = path.resolve(env.UPLOAD_DIR, document.fileName);

    if (!fs.existsSync(filePath)) {
      throw createError('File not found on server.', 404);
    }

    res.setHeader('Content-Disposition', `attachment; filename="${document.name}"`);
    res.setHeader('Content-Type', document.mimeType);
    res.sendFile(filePath);
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/documents/:id
 */
export const deleteDocument = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;

    const document = await prisma.document.findUnique({
      where: { id: parseInt(id) },
    });

    if (!document) {
      throw createError('Document not found.', 404);
    }

    // Delete file from disk
    const filePath = path.resolve(env.UPLOAD_DIR, document.fileName);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    // Delete DB record
    await prisma.document.delete({
      where: { id: parseInt(id) },
    });

    res.json({
      success: true,
      message: 'Document deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};
