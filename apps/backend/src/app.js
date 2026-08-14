/**
 * =============================================================================
 * DataBridgeAI — Express Application Initialization
 * =============================================================================
 *
 * Purpose: Configures and exports the Express application.
 * Adds all global middlewares, security headers, and base routes.
 * Separated from server.js for easier testing (supertest).
 * =============================================================================
 */

import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';

// Middlewares
import { requestLogger } from './middlewares/requestLogger.js';
import { errorHandler } from './middlewares/errorHandler.js';
import { notFound } from './middlewares/notFound.js';

// Routes
import healthRoutes from './modules/health/health.routes.js';
import authRoutes from './routes/auth/index.js';

const app = express();

/**
 * 1. Global Middlewares
 */
// Security Headers
app.use(helmet());

// Cross-Origin Resource Sharing
app.use(cors({
  origin: function (origin, callback) {
    // Allow requests with no origin (like mobile apps or curl requests)
    if (!origin) return callback(null, true);
    
    // In development, allow any localhost or 127.0.0.1 origin
    if (origin.match(/^https?:\/\/(.*?\.)?localhost(:\d+)?$/) || origin.match(/^https?:\/\/127\.0\.0\.1(:\d+)?$/)) {
      return callback(null, true);
    }
    
    // Allow production FRONTEND_URL if set
    if (process.env.FRONTEND_URL && origin === process.env.FRONTEND_URL) {
      return callback(null, true);
    }

    // Allow any Vercel deployments (preview/production) for this tenant setup
    if (origin.match(/^https?:\/\/.*\.vercel\.app$/)) {
      return callback(null, true);
    }
    
    // Allow if FRONTEND_URLS comma-separated list is provided in cloud
    if (process.env.FRONTEND_URLS) {
      const allowedOrigins = process.env.FRONTEND_URLS.split(',').map(s => s.trim());
      if (allowedOrigins.includes(origin)) return callback(null, true);
    }
    
    return callback(new Error('Not allowed by CORS'));
  },
  credentials: true,
}));

// Rate Limiting (Global basic limit, can be customized per route)
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 1000, // Increased for development
  message: 'Too many requests from this IP, please try again after 15 minutes',
});
app.use(limiter);

// Payload compression
app.use(compression());

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Cookie parsing
app.use(cookieParser());

// Request logging (Morgan + Winston)
app.use(requestLogger);

/**
 * 2. API Routes
 */
const API_PREFIX = '/api/v1';

// Health check (Unprotected)
app.use('/health', healthRoutes);

// Auth routes
app.use(`${API_PREFIX}/auth`, authRoutes);

import chatRoutes from './routes/chat/index.js';
import documentRoutes from './routes/documents/index.js';
import conversationRoutes from './routes/conversations/index.js';
import settingsRoutes from './routes/settings/index.js';
import dashboardRoutes from './routes/dashboard/index.js';
import teamRoutes from './routes/team/index.js';
import developerRoutes from './routes/developer/index.js';
import { adminRouter } from './routes/admin/index.js';

app.use(`${API_PREFIX}/chat`, chatRoutes);
app.use(`${API_PREFIX}/documents`, documentRoutes);
app.use(`${API_PREFIX}/conversations`, conversationRoutes);
app.use(`${API_PREFIX}/settings`, settingsRoutes);
app.use(`${API_PREFIX}/dashboard`, dashboardRoutes);
app.use(`${API_PREFIX}/team`, teamRoutes);
app.use(`${API_PREFIX}/developer`, developerRoutes);
app.use(`${API_PREFIX}/admin`, adminRouter);

/**
 * 3. Error Handling
 */
// Catch 404 and forward to error handler
app.use(notFound);

// Global error handler
app.use(errorHandler);

export default app;
