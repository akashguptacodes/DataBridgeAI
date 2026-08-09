import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { logger } from '../../logger/index.js';
import { authenticate } from '../../middlewares/auth.js';
import { resolveTenant } from '../../middlewares/tenantResolver.js';
import { authorize } from '../../middlewares/rbac.js';

const router = Router();

// Protect all document routes
router.use(authenticate);
router.use(resolveTenant);
router.use(authorize());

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
router.post('/upload', upload.single('file'), authorize('OWNER', 'ADMIN', 'ANALYST'), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded or unsupported file type' });
    }

    const tenant_id = req.tenant.slug; // Trust backend resolution
    const filePath = req.file.path; // Absolute path on the shared local filesystem
    
    logger.info(`Forwarding document ${req.file.originalname} (path: ${filePath}) to AI Service`);

    const aiUrl = `${process.env.AI_SERVICE_URL}/api/v1/documents/ingest`;
    
    // Call the AI Service with the absolute file path
    const aiResponse = await fetch(aiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        tenant_id,
        file_path: filePath
      })
    });

    if (!aiResponse.ok) {
      const errText = await aiResponse.text();
      logger.error(`AI Service Ingestion Error: ${errText}`);
      return res.status(aiResponse.status).json({ error: 'Failed to process document', details: errText });
    }

    const data = await aiResponse.json();
    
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
    const tenant_id = req.tenant.slug; // Trust backend resolution
    const aiUrl = `${process.env.AI_SERVICE_URL}/api/v1/documents?tenant_id=${tenant_id}`;
    
    const aiResponse = await fetch(aiUrl);
    
    if (!aiResponse.ok) {
      const errText = await aiResponse.text();
      logger.error(`AI Service List Documents Error: ${errText}`);
      return res.status(aiResponse.status).json({ error: 'Failed to retrieve documents' });
    }

    const data = await aiResponse.json();
    return res.json(data);
  } catch (error) {
    logger.error('List documents endpoint error:', error);
    next(error);
  }
});

export default router;
