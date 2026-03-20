import { Router } from 'express';
import { db } from '../db';

const router = Router();

router.get('/', async (req, res) => {
    try {
        // We want to return cities with the count of reports in each
        const result = await db.query(`
      SELECT 
        c.id, 
        c.name_kk, 
        c.name_ru, 
        c.lat, 
        c.lng,
        COUNT(r.id)::int as report_count,
        COALESCE(
          json_agg(
            json_build_object('type', r.type, 'status', r.status)
          ) FILTER (WHERE r.id IS NOT NULL), '[]'
        ) as reports
      FROM cities c
      LEFT JOIN reports r ON c.id = r.city_id
      GROUP BY c.id, c.name_kk, c.name_ru, c.lat, c.lng
    `);
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch map data' });
    }
});

export default router;
