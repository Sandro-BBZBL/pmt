import { Response, NextFunction } from 'express';
import prisma from '../config/database';
import { AuthRequest } from '../middleware/auth';

/**
 * GET /api/dashboard/stats
 */
export const getStats = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const isAdmin = req.user!.role === 'ADMIN';
    const userId = req.user!.id;

    const projectWhere = isAdmin ? {} : { members: { some: { userId } } };

    const [
      totalProjects,
      activeProjects,
      totalCustomers,
      totalDocuments,
      incomeResult,
      expenseResult,
      projectsByStatus,
      recentNotifications,
      upcomingDeadlines,
    ] = await Promise.all([
      prisma.project.count({ where: projectWhere }),
      prisma.project.count({ where: { ...projectWhere, status: 'IN_PROGRESS' } }),
      prisma.customer.count(),
      prisma.document.count(),
      prisma.finance.aggregate({
        where: { type: 'INCOME' },
        _sum: { amount: true },
      }),
      prisma.finance.aggregate({
        where: { type: 'EXPENSE' },
        _sum: { amount: true },
      }),
      prisma.project.groupBy({
        by: ['status'],
        where: projectWhere,
        _count: true,
      }),
      prisma.notification.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        take: 10,
      }),
      prisma.project.findMany({
        where: {
          ...projectWhere,
          dueDate: {
            gte: new Date(),
            lte: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // Next 30 days
          },
          status: { notIn: ['COMPLETED', 'CANCELLED'] },
        },
        include: {
          customer: { select: { id: true, name: true } },
          _count: { select: { members: true } },
        },
        orderBy: { dueDate: 'asc' },
        take: 10,
      }),
    ]);

    // Transform projectsByStatus into a record
    const statusCounts: Record<string, number> = {};
    projectsByStatus.forEach((item) => {
      statusCounts[item.status] = item._count;
    });

    res.json({
      success: true,
      data: {
        totalProjects,
        activeProjects,
        totalCustomers,
        totalDocuments,
        totalIncome: Number(incomeResult._sum.amount || 0),
        totalExpenses: Number(expenseResult._sum.amount || 0),
        projectsByStatus: statusCounts,
        recentActivity: recentNotifications,
        upcomingDeadlines,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/dashboard/recent
 */
export const getRecentActivity = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const notifications = await prisma.notification.findMany({
      where: { userId: req.user!.id },
      orderBy: { createdAt: 'desc' },
      take: 20,
    });

    res.json({
      success: true,
      data: notifications,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/dashboard/calendar
 */
export const getCalendarEvents = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { month, year } = req.query;
    const isAdmin = req.user!.role === 'ADMIN';
    const userId = req.user!.id;

    const now = new Date();
    const targetMonth = month ? parseInt(month as string) - 1 : now.getMonth();
    const targetYear = year ? parseInt(year as string) : now.getFullYear();

    const startOfMonth = new Date(targetYear, targetMonth, 1);
    const endOfMonth = new Date(targetYear, targetMonth + 1, 0, 23, 59, 59);

    const projectWhere: any = {
      OR: [
        {
          dueDate: { gte: startOfMonth, lte: endOfMonth },
        },
        {
          startDate: { gte: startOfMonth, lte: endOfMonth },
        },
      ],
    };

    if (!isAdmin) {
      projectWhere.members = { some: { userId } };
    }

    const projects = await prisma.project.findMany({
      where: projectWhere,
      include: {
        customer: { select: { id: true, name: true } },
        _count: { select: { members: true, documents: true } },
      },
      orderBy: { dueDate: 'asc' },
    });

    // Transform to calendar events
    const events = projects.flatMap((project) => {
      const items: any[] = [];

      if (project.startDate) {
        items.push({
          id: `start-${project.id}`,
          title: `${project.name} — Start`,
          date: project.startDate,
          type: 'start',
          project,
        });
      }

      if (project.dueDate) {
        items.push({
          id: `due-${project.id}`,
          title: `${project.name} — Deadline`,
          date: project.dueDate,
          type: 'deadline',
          project,
        });
      }

      return items;
    });

    res.json({
      success: true,
      data: events,
    });
  } catch (error) {
    next(error);
  }
};
