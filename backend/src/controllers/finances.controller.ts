import { Request, Response, NextFunction } from 'express';
import prisma from '../config/database';
import { AuthRequest } from '../middleware/auth';
import { createError } from '../middleware/errorHandler';

/**
 * GET /api/finances
 */
export const getFinances = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { projectId, type, category, startDate, endDate, page = '1', pageSize = '20' } = req.query;
    const skip = (parseInt(page as string) - 1) * parseInt(pageSize as string);

    const where: any = {};
    if (projectId) where.projectId = parseInt(projectId as string);
    if (type) where.type = type;
    if (category) where.category = category;
    if (startDate || endDate) {
      where.date = {};
      if (startDate) where.date.gte = new Date(startDate as string);
      if (endDate) where.date.lte = new Date(endDate as string);
    }

    const [finances, total] = await Promise.all([
      prisma.finance.findMany({
        where,
        include: {
          project: { select: { id: true, name: true } },
          user: { select: { id: true, firstName: true, lastName: true } },
        },
        orderBy: { date: 'desc' },
        skip,
        take: parseInt(pageSize as string),
      }),
      prisma.finance.count({ where }),
    ]);

    res.json({
      success: true,
      data: finances,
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
 * POST /api/finances
 */
export const createFinance = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { projectId, type, category, amount, currency, description, date } = req.body;

    const finance = await prisma.finance.create({
      data: {
        projectId: projectId ? parseInt(projectId) : null,
        userId: req.user!.id,
        type,
        category,
        amount: parseFloat(amount),
        currency: currency || 'CHF',
        description: description || null,
        date: new Date(date),
      },
      include: {
        project: { select: { id: true, name: true } },
        user: { select: { id: true, firstName: true, lastName: true } },
      },
    });

    res.status(201).json({
      success: true,
      data: finance,
      message: 'Finance entry created successfully.',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/finances/:id
 */
export const updateFinance = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const { projectId, type, category, amount, currency, description, date } = req.body;

    const finance = await prisma.finance.update({
      where: { id: parseInt(id) },
      data: {
        ...(projectId !== undefined && { projectId: projectId ? parseInt(projectId) : null }),
        ...(type && { type }),
        ...(category && { category }),
        ...(amount !== undefined && { amount: parseFloat(amount) }),
        ...(currency && { currency }),
        ...(description !== undefined && { description: description || null }),
        ...(date && { date: new Date(date) }),
      },
      include: {
        project: { select: { id: true, name: true } },
        user: { select: { id: true, firstName: true, lastName: true } },
      },
    });

    res.json({
      success: true,
      data: finance,
      message: 'Finance entry updated successfully.',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/finances/:id
 */
export const deleteFinance = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;

    await prisma.finance.delete({
      where: { id: parseInt(id) },
    });

    res.json({
      success: true,
      message: 'Finance entry deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/finances/summary
 */
export const getFinanceSummary = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { projectId, startDate, endDate } = req.query;

    const where: any = {};
    if (projectId) where.projectId = parseInt(projectId as string);
    if (startDate || endDate) {
      where.date = {};
      if (startDate) where.date.gte = new Date(startDate as string);
      if (endDate) where.date.lte = new Date(endDate as string);
    }

    const [income, expenses, byCategory] = await Promise.all([
      prisma.finance.aggregate({
        where: { ...where, type: 'INCOME' },
        _sum: { amount: true },
      }),
      prisma.finance.aggregate({
        where: { ...where, type: 'EXPENSE' },
        _sum: { amount: true },
      }),
      prisma.finance.groupBy({
        by: ['category', 'type'],
        where,
        _sum: { amount: true },
        _count: true,
      }),
    ]);

    res.json({
      success: true,
      data: {
        totalIncome: Number(income._sum.amount || 0),
        totalExpenses: Number(expenses._sum.amount || 0),
        netProfit: Number(income._sum.amount || 0) - Number(expenses._sum.amount || 0),
        byCategory,
      },
    });
  } catch (error) {
    next(error);
  }
};
