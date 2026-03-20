import { Router } from 'express';
import { db } from '../db';

const router = Router();

router.get('/', async (req, res) => {
    try {
        const { category } = req.query;
        let query = 'SELECT * FROM news ORDER BY created_at DESC';
        let values: any[] = [];

        if (category) {
            query = 'SELECT * FROM news WHERE category = $1 ORDER BY created_at DESC';
            values = [category];
        }

        const result = await db.query(query, values);
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch news' });
    }
});

export default router;
