import { Router } from 'express';
import multer from 'multer';
import { uploadFile } from '../controllers/uploadController.js';
import { authenticate } from '../middlewares/authMiddleware.js';

const upload = multer({ 
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  }
});

const router = Router();

// Protect it with admin authentication for now
router.post('/', authenticate, upload.single('file'), uploadFile);

export default router;
