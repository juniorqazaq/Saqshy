import { Router } from 'express';
import { db } from '../db';

const router = Router();

const normalizePhone = (phone: string) => phone.replace(/[\s\-\(\)]/g, '');

const normalizeUrl = (url: string) => {
    try {
        const formatted = url.startsWith('http') ? url : `https://${url}`;
        return new URL(formatted).hostname.replace(/^www\./, '').toLowerCase();
    } catch {
        return url.toLowerCase().trim();
    }
};

router.post('/', async (req, res) => {
    try {
        const { target_value } = req.body;

        if (!target_value || typeof target_value !== 'string') {
            return res.status(400).json({ error: 'Target value is required' });
        }

        const isPhone = /^[+\d\s\-\(\)]+$/.test(target_value);
        const normalizedTarget = isPhone ? normalizePhone(target_value) : normalizeUrl(target_value);

        const result = await db.query('SELECT * FROM checks WHERE target_value = $1 OR target_value = $2', [normalizedTarget, target_value]);

        if (result.rows.length > 0) {
            return res.json(result.rows[0]);
        }

        return res.json({
            target_value: normalizedTarget,
            status: 'SAFE',
            report_count: 0,
            comments: []
        });

    } catch (error) {
        res.status(500).json({ error: 'Server error during check' });
    }
});

export default router;
