import { Router } from 'express';
import { login, setPassword, getMe } from '../controllers/auth.controller';
import { authenticate } from '../middleware/auth';
import { authLimiter } from '../middleware/rateLimiter';

const router = Router();

router.post('/login', authLimiter, login);
router.post('/set-password', authLimiter, setPassword);
router.get('/me', authenticate, getMe);

export default router;
