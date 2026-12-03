import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { env } from './config/env';
import { errorHandler, notFound } from './middleware/error';
import adminRoutes from './modules/admin/admin.routes';
import authRoutes from './modules/auth/auth.routes';
import publicRoutes from './modules/public/public.routes';

export const app = express();

if (env.NODE_ENV === 'production') app.set('trust proxy', 1);

app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors({ origin: env.CORS_ORIGIN.split(','), credentials: true }));
app.use(express.json({ limit: '1mb' }));

app.get('/health', (_req, res) => res.json({ status: 'ok' }));

app.use('/api/public', publicRoutes); // tanpa login: daftar program + form pendaftaran
app.use('/api/auth', authRoutes); // login admin
app.use('/api/admin', adminRoutes); // wajib login admin

app.use(notFound);
app.use(errorHandler);
