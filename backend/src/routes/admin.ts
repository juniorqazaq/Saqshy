import { Router } from 'express';
import { db } from '../db';
import { authenticateToken, AuthRequest } from '../middleware/auth';

const router = Router();

const enforceAdmin = (req: AuthRequest, res: any, next: any) => {
    if (req.user?.role !== 'ADMIN') {
        return res.status(403).json({ error: 'Require Admin Role' });
    }
    next();
};

router.use(authenticateToken);
router.use(enforceAdmin);

router.patch('/reports/:id/status', async (req, res) => {
    try {
        const { status } = req.body;
        const { id } = req.params;

        if (!['PENDING', 'ACCEPTED', 'REJECTED'].includes(status)) {
            return res.status(400).json({ error: 'Invalid status' });
        }

        const result = await db.query(
            'UPDATE reports SET status = $1 WHERE id = $2 RETURNING *',
            [status, id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Report not found' });
        }

        // If accepted, we could also update 'checks' table status to 'SCAM' for the target_value
        if (status === 'ACCEPTED') {
            const report = result.rows[0];
            await db.query(`
        UPDATE checks SET status = 'SCAM' WHERE target_value = $1
      `, [report.target_value]);
        }

        res.json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: 'Failed to update report status' });
    }
});

router.post('/news', async (req: AuthRequest, res) => {
    try {
        const { title_kk, title_ru, content_kk, content_ru, category } = req.body;
        const author_id = req.user?.id;

        const result = await db.query(
            'INSERT INTO news (title_kk, title_ru, content_kk, content_ru, category, author_id) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
            [title_kk, title_ru, content_kk, content_ru, category, author_id]
        );
        res.status(201).json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: 'Failed to create news' });
    }
});

export default router;
