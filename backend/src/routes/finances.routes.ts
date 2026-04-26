import { Router } from 'express';
import {
  getFinances,
  createFinance,
  updateFinance,
  deleteFinance,
  getFinanceSummary,
} from '../controllers/finances.controller';
import { authenticate } from '../middleware/auth';

const router = Router();

router.use(authenticate);

router.get('/', getFinances);
router.get('/summary', getFinanceSummary);
router.post('/', createFinance);
router.put('/:id', updateFinance);
router.delete('/:id', deleteFinance);

export default router;
