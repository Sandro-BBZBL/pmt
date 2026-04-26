import { Request, Response, NextFunction } from 'express';
import prisma from '../config/database';
import { AuthRequest } from '../middleware/auth';
import { createError } from '../middleware/errorHandler';

/**
 * GET /api/projects
 */
export const getProjects = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { status, priority, search, page = '1', pageSize = '20' } = req.query;
    const skip = (parseInt(page as string) - 1) * parseInt(pageSize as string);

    const where: any = {};

    // Non-admin users only see their projects
    if (req.user!.role !== 'ADMIN') {
      where.members = { some: { userId: req.user!.id } };
    }

    if (status) where.status = status;
    if (priority) where.priority = priority;
    if (search) {
      where.OR = [
        { name: { contains: search as string } },
        { description: { contains: search as string } },
      ];
    }

    const [projects, total] = await Promise.all([
      prisma.project.findMany({
        where,
        include: {
          customer: { select: { id: true, name: true, company: true } },
          createdBy: { select: { id: true, firstName: true, lastName: true } },
          members: {
            include: {
              user: { select: { id: true, firstName: true, lastName: true, avatar: true } },
            },
          },
          _count: { select: { documents: true, finances: true } },
        },
        orderBy: { updatedAt: 'desc' },
        skip,
        take: parseInt(pageSize as string),
      }),
      prisma.project.count({ where }),
    ]);

    res.json({
      success: true,
      data: projects,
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
 * POST /api/projects
 */
export const createProject = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { name, description, status, priority, startDate, dueDate, budget, customerId } = req.body;

    const project = await prisma.project.create({
      data: {
        name,
        description,
        status: status || 'PLANNING',
        priority: priority || 'MEDIUM',
        startDate: startDate ? new Date(startDate) : null,
        dueDate: dueDate ? new Date(dueDate) : null,
        budget: budget || null,
        customerId: customerId || null,
        createdById: req.user!.id,
        members: {
          create: { userId: req.user!.id, role: 'lead' },
        },
      },
      include: {
        customer: { select: { id: true, name: true } },
        createdBy: { select: { id: true, firstName: true, lastName: true } },
        members: {
          include: {
            user: { select: { id: true, firstName: true, lastName: true, avatar: true } },
          },
        },
      },
    });

    res.status(201).json({
      success: true,
      data: project,
      message: 'Project created successfully.',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/projects/:id
 */
export const getProject = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;

    const project = await prisma.project.findUnique({
      where: { id: parseInt(id) },
      include: {
        customer: true,
        createdBy: { select: { id: true, firstName: true, lastName: true, email: true, avatar: true } },
        members: {
          include: {
            user: { select: { id: true, firstName: true, lastName: true, email: true, avatar: true } },
          },
        },
        documents: {
          include: {
            uploadedBy: { select: { id: true, firstName: true, lastName: true } },
          },
          orderBy: { createdAt: 'desc' },
        },
        finances: {
          orderBy: { date: 'desc' },
          take: 10,
        },
        _count: { select: { documents: true, members: true, finances: true } },
      },
    });

    if (!project) {
      throw createError('Project not found.', 404);
    }

    // Check access for non-admin users
    if (req.user!.role !== 'ADMIN') {
      const isMember = project.members.some(m => m.userId === req.user!.id);
      if (!isMember) {
        throw createError('Access denied.', 403);
      }
    }

    res.json({
      success: true,
      data: project,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/projects/:id
 */
export const updateProject = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const { name, description, status, priority, startDate, dueDate, budget, customerId } = req.body;

    const project = await prisma.project.update({
      where: { id: parseInt(id) },
      data: {
        ...(name && { name }),
        ...(description !== undefined && { description }),
        ...(status && { status }),
        ...(priority && { priority }),
        ...(startDate !== undefined && { startDate: startDate ? new Date(startDate) : null }),
        ...(dueDate !== undefined && { dueDate: dueDate ? new Date(dueDate) : null }),
        ...(budget !== undefined && { budget }),
        ...(customerId !== undefined && { customerId: customerId || null }),
      },
      include: {
        customer: { select: { id: true, name: true } },
        createdBy: { select: { id: true, firstName: true, lastName: true } },
        members: {
          include: {
            user: { select: { id: true, firstName: true, lastName: true, avatar: true } },
          },
        },
      },
    });

    res.json({
      success: true,
      data: project,
      message: 'Project updated successfully.',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/projects/:id
 */
export const deleteProject = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;

    await prisma.project.delete({
      where: { id: parseInt(id) },
    });

    res.json({
      success: true,
      message: 'Project deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/projects/:id/members
 */
export const addMember = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const { userId, role } = req.body;

    const member = await prisma.projectMember.create({
      data: {
        projectId: parseInt(id),
        userId: parseInt(userId),
        role: role || 'member',
      },
      include: {
        user: { select: { id: true, firstName: true, lastName: true, email: true, avatar: true } },
      },
    });

    // Notify the added user
    await prisma.notification.create({
      data: {
        userId: parseInt(userId),
        title: 'Added to Project',
        message: `You have been added to a project.`,
        type: 'INFO',
        link: `/projects/${id}`,
      },
    });

    res.status(201).json({
      success: true,
      data: member,
      message: 'Member added successfully.',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/projects/:id/members/:userId
 */
export const removeMember = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id, userId } = req.params;

    await prisma.projectMember.deleteMany({
      where: {
        projectId: parseInt(id),
        userId: parseInt(userId),
      },
    });

    res.json({
      success: true,
      message: 'Member removed successfully.',
    });
  } catch (error) {
    next(error);
  }
};
