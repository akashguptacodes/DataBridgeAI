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

// Rate Limiting (Global basic limit, can be customized per route)
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again after 15 minutes',
});
app.use(limiter);

// Cross-Origin Resource Sharing
app.use(cors({
  origin: process.env.CORS_ORIGIN || '*', // Should be restricted in production
  credentials: true,
}));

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

app.use(`${API_PREFIX}/chat`, chatRoutes);
app.use(`${API_PREFIX}/documents`, documentRoutes);
app.use(`${API_PREFIX}/conversations`, conversationRoutes);
// app.use(`${API_PREFIX}/billing`, billingRoutes);
// app.use(`${API_PREFIX}/settings`, settingsRoutes);
// app.use(`${API_PREFIX}/admin`, adminRoutes);

/**
 * 3. Error Handling
 */
// Catch 404 and forward to error handler
app.use(notFound);

// Global error handler
app.use(errorHandler);

export default app;
