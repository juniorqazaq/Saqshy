import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { db } from './db';

import authRoutes from './routes/auth';
import reportsRoutes from './routes/reports';
import checksRoutes from './routes/checks';
import newsRoutes from './routes/news';
import mapRoutes from './routes/map';
import chatRoutes from './routes/chat';
import adminRoutes from './routes/admin';

dotenv.config();

const app = express();
const port = process.env.PORT || 5001;

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/reports', reportsRoutes);
app.use('/api/checks', checksRoutes);
app.use('/api/news', newsRoutes);
app.use('/api/map', mapRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/admin', adminRoutes);

app.get('/api/health', async (req, res) => {
    try {
        const result = await db.query('SELECT NOW()');
        res.json({ status: 'ok', timestamp: result.rows[0].now });
    } catch (error) {
        res.status(500).json({ status: 'error', message: 'Database connection failed' });
    }
});

app.listen(port, () => {
    console.log(`Server running on port ${port}`);
});
