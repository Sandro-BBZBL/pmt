import { Router } from 'express';
import {
  getPasswords,
  createPassword,
  getPassword,
  updatePassword,
  deletePassword,
} from '../controllers/passwords.controller';
import { authenticate } from '../middleware/auth';

const router = Router();

router.use(authenticate);

router.get('/', getPasswords);
router.post('/', createPassword);
router.get('/:id', getPassword);
router.put('/:id', updatePassword);
router.delete('/:id', deletePassword);

export default router;
