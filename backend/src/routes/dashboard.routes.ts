import { Router } from 'express';
import { getStats, getRecentActivity, getCalendarEvents } from '../controllers/dashboard.controller';
import { authenticate } from '../middleware/auth';

const router = Router();

router.use(authenticate);

router.get('/stats', getStats);
router.get('/recent', getRecentActivity);
router.get('/calendar', getCalendarEvents);

export default router;
