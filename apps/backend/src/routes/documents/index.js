import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { prisma } from '../../database/client.js';
import { logger } from '../../logger/index.js';
import { authenticate } from '../../middlewares/auth.js';

const router = Router();

// Protect all document routes
router.use(authenticate);

// Configure multer
const uploadDir = path.join(process.cwd(), 'temp_uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + '-' + file.originalname);
  }
});

const fileFilter = (req, file, cb) => {
  const allowedExts = ['.pdf', '.docx', '.txt'];
  const ext = path.extname(file.originalname).toLowerCase();
  
  if (allowedExts.includes(ext)) {
    cb(null, true);
  } else {
    cb(new Error(`Unsupported file type: ${ext}. Only .pdf, .docx, and .txt are allowed.`));
  }
};

const upload = multer({ 
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter
});

// POST /api/v1/documents/upload
router.post('/upload', upload.single('file'), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded or unsupported file type' });
    }

    const user_id = req.user.id;
    const filePath = req.file.path; // Absolute path on the shared local filesystem
    
    logger.info(`Forwarding document ${req.file.originalname} (path: ${filePath}) to AI Service`);

    const aiUrl = `${process.env.AI_SERVICE_URL}/api/v1/documents/ingest`;
    
    // Call the AI Service with the absolute file path
    const aiResponse = await fetch(aiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        user_id,
        file_path: filePath
      })
    });

    if (!aiResponse.ok) {
      const errText = await aiResponse.text();
      logger.error(`AI Service Ingestion Error: ${errText}`);
      return res.status(aiResponse.status).json({ error: 'Failed to process document', details: errText });
    }

    const data = await aiResponse.json();
    
    // Save to PostgreSQL
    if (data.success && data.cloudinary_url) {
      await prisma.document.create({
        data: {
          userId: req.user.id,
          name: req.file.originalname,
          cloudinaryUrl: data.cloudinary_url,
          cloudinaryPublicId: data.cloudinary_public_id || ''
        }
      });
    }
    
    // Delete file upon successful ingestion
    fs.unlink(filePath, (err) => {
      if (err) logger.error(`Failed to delete temp file ${filePath}:`, err);
    });

    return res.json(data);
  } catch (error) {
    // We do NOT delete the file here to keep enough information for debugging
    logger.error('Document upload endpoint error:', error);
    next(error);
  }
});

// GET /api/v1/documents
router.get('/', async (req, res, next) => {
  try {
    const documents = await prisma.document.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: 'desc' }
    });
    return res.json({ documents });
  } catch (error) {
    logger.error('List documents endpoint error:', error);
    next(error);
  }
});

// DELETE /api/v1/documents/:id
router.delete('/:id', async (req, res, next) => {
  try {
    const doc = await prisma.document.findFirst({
      where: {
        id: req.params.id,
        userId: req.user.id
      }
    });

    if (!doc) {
      return res.status(404).json({ error: 'Document not found' });
    }

    // Call AI service to delete from Qdrant and Cloudinary
    const aiUrl = `${process.env.AI_SERVICE_URL}/api/v1/documents`;
    const aiResponse = await fetch(aiUrl, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        user_id: req.user.id,
        document_name: doc.name,
        public_id: doc.cloudinaryPublicId
      })
    });

    if (!aiResponse.ok) {
      const errText = await aiResponse.text();
      logger.error(`Failed to delete from AI Service/Cloudinary: ${errText}`);
    }

    // Delete from Prisma
    await prisma.document.delete({ where: { id: doc.id } });

    return res.json({ success: true });
  } catch (error) {
    logger.error('Delete document endpoint error:', error);
    next(error);
  }
});

export default router;
