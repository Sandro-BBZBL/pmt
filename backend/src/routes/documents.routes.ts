import { Router } from 'express';
import {
  getDocuments,
  uploadDocument,
  downloadDocument,
  deleteDocument,
} from '../controllers/documents.controller';
import { authenticate } from '../middleware/auth';
import { upload } from '../config/multer';

const router = Router();

router.use(authenticate);

router.get('/', getDocuments);
router.post('/upload', upload.single('file'), uploadDocument);
router.get('/:id/download', downloadDocument);
router.delete('/:id', deleteDocument);

export default router;
