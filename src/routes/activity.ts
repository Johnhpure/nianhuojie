import express from 'express';
import { ActivityApplication } from '../models/ActivityApplication';
import { getDB } from '../db/database';

const router = express.Router();

// POST /api/activity/apply -> INSERT into SQLite
router.post('/apply', async (req, res) => {
    try {
        const application: ActivityApplication = {
            id: Date.now().toString(),
            submittedAt: new Date(),
            ...req.body,
            status: 'PENDING'
        };

        // Basic Validation
        if (!application.shopnInfo?.shopName || !application.productInfo?.productName) {
            return res.status(400).json({ error: 'Missing required fields' });
        }

        const db = await getDB();

        await db.run(
            `INSERT INTO applications (id, shop_name, contact_person, phone, product_json, price_json, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                application.id,
                application.shopnInfo.shopName,
                application.shopnInfo.contactPerson,
                application.shopnInfo.contactPhone,
                JSON.stringify(application.productInfo),
                JSON.stringify(application.priceInfo),
                'PENDING',
                new Date().toISOString()
            ]
        );

        console.log(`[New Application] ${application.shopnInfo.shopName} applied. saved to DB.`);

        const commission = application.priceInfo.activityPrice - application.priceInfo.supplyPrice;
        res.json({
            success: true,
            message: 'Application submitted successfully',
            applicationId: application.id,
            estimatedCommission: commission
        });
    } catch (error) {
        console.error('Error submitting application:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// GET /api/activity/list -> SELECT * FROM SQLite
router.get('/list', async (req, res) => {
    try {
        const db = await getDB();
        const rows = await db.all('SELECT * FROM applications ORDER BY created_at DESC');

        // Transform back to nested object structure for frontend consistency if needed, 
        // OR just return flat rows. For Admin Panel, flat rows + parsed JSON is better.
        const applications = rows.map(row => ({
            id: row.id,
            shopnInfo: {
                shopName: row.shop_name,
                contactPerson: row.contact_person,
                contactPhone: row.phone
            },
            productInfo: JSON.parse(row.product_json),
            priceInfo: JSON.parse(row.price_json),
            status: row.status,
            submittedAt: row.created_at
        }));

        res.json(applications);
    } catch (error) {
        console.error('Error listing applications:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// POST /api/activity/approve -> UPDATE status='APPROVED'
router.post('/approve', async (req, res) => {
    const { id } = req.body;
    try {
        const db = await getDB();
        await db.run("UPDATE applications SET status = 'APPROVED' WHERE id = ?", [id]);
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: 'DB Error' });
    }
});

// POST /api/activity/reject -> UPDATE status='REJECTED'
router.post('/reject', async (req, res) => {
    const { id } = req.body;
    try {
        const db = await getDB();
        await db.run("UPDATE applications SET status = 'REJECTED' WHERE id = ?", [id]);
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: 'DB Error' });
    }
});

export default router;
