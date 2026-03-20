import { Router } from 'express';
import { db } from '../db';
import { authenticateToken, AuthRequest } from '../middleware/auth';

const router = Router();

// GET all reports (for admin or public aggregation) with filtering
router.get('/', async (req, res) => {
    try {
        const { status, type } = req.query;
        const values: any[] = [];
        let query = `
      SELECT r.id, r.type, r.target_value, r.description, r.status, r.created_at, c.name_kk as city_name_kk, c.name_ru as city_name_ru
      FROM reports r
      LEFT JOIN cities c ON r.city_id = c.id
      WHERE 1=1
    `;

        if (status && typeof status === 'string') {
            values.push(status);
            query += ` AND r.status = $${values.length}`;
        }

        if (type && typeof type === 'string') {
            values.push(type);
            query += ` AND r.type = $${values.length}`;
        }

        query += ' ORDER BY r.created_at DESC LIMIT 100';

        const result = await db.query(query, values);
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch reports' });
    }
});

// POST a new report
router.post('/', authenticateToken, async (req: AuthRequest, res) => {
    try {
        const { type, target_value, description, city_id, screenshot_url } = req.body;
        const user_id = req.user?.id;

        if (!type || !target_value || !description) {
            return res.status(400).json({ error: 'Missing required fields' });
        }

        const result = await db.query(
            'INSERT INTO reports (user_id, type, target_value, description, city_id, screenshot_url) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
            [user_id, type, target_value, description, city_id, screenshot_url]
        );

        // Also consider adding it to checks automatically or increasing report count
        await db.query(`
      INSERT INTO checks (target_value, status, report_count) 
      VALUES ($1, 'SUSPICIOUS', 1) 
      ON CONFLICT (target_value) DO UPDATE 
      SET report_count = checks.report_count + 1, updated_at = CURRENT_TIMESTAMP
    `, [target_value]);

        res.status(201).json(result.rows[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to create report' });
    }
});

// GET reports by current logged in user
router.get('/me', authenticateToken, async (req: AuthRequest, res) => {
    try {
        const user_id = req.user?.id;
        const result = await db.query(`
      SELECT r.*, c.name_kk as city_name_kk, c.name_ru as city_name_ru
      FROM reports r
      LEFT JOIN cities c ON r.city_id = c.id
      WHERE r.user_id = $1
      ORDER BY r.created_at DESC
    `, [user_id]);
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch user reports' });
    }
});

export default router;
