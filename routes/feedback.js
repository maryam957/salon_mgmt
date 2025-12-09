const express = require('express');
const { body, validationResult } = require('express-validator');
const pool = require('../db');
const router = express.Router();

// GET /api/feedback/list - View all feedback
router.get('/feedback/list', async (req, res) => {
    try {
        const [feedbacks] = await pool.execute(`
            SELECT 
                f.Feedback_ID, f.Rating, f.Comments, f.Feedback_Date,
                c.Name as Client_Name, c.Phone_Number,
                s.Name as Service_Name,
                a.Appointment_ID, a.Date_Time
            FROM Feedback f
            JOIN Client c ON f.Client_ID = c.Client_ID
            LEFT JOIN Service s ON f.Service_ID = s.Service_ID
            LEFT JOIN Appointment a ON f.Appointment_ID = a.Appointment_ID
            ORDER BY f.Feedback_Date DESC
        `);
        res.render('feedback-list', { feedbacks, message: null });
    } catch (error) {
        console.error('Database error:', error);
        res.render('feedback-list', { 
            feedbacks: [], 
            message: 'Error loading feedback: ' + error.message 
        });
    }
});

// GET /api/feedback/form - Show feedback form (UC-7: Provide Feedback)
router.get('/feedback/form', async (req, res) => {
    try {
        // UC-7 Pre-condition: Get completed appointments
        const [appointments] = await pool.execute(`
            SELECT 
                a.Appointment_ID,
                a.Date_Time,
                c.Client_ID,
                c.Name as Client_Name,
                sv.Service_ID,
                sv.Name as Service_Name
            FROM Appointment a
            JOIN Client c ON a.Client_ID = c.Client_ID
            JOIN Service sv ON a.Service_ID = sv.Service_ID
            WHERE a.Status = 'Completed'
            ORDER BY a.Date_Time DESC
        `);
        
        const [clients] = await pool.execute('SELECT Client_ID, Name FROM Client ORDER BY Name');
        const [services] = await pool.execute('SELECT Service_ID, Name FROM Service ORDER BY Name');
        
        res.render('feedback-form', { 
            errors: [], 
            formData: {}, 
            appointments,
            clients,
            services,
            message: null,
            isEdit: false
        });
    } catch (error) {
        res.render('feedback-form', { 
            errors: [{ msg: 'Error loading data: ' + error.message }], 
            formData: {}, 
            appointments: [],
            clients: [],
            services: [],
            message: null,
            isEdit: false
        });
    }
});

// POST /api/feedback - Submit feedback (UC-7: Provide Feedback)
router.post('/feedback',
    [
        body('client_id').isInt({ min: 1 }).withMessage('Select a valid client'),
        body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
        body('comments').optional().trim()
    ],
    async (req, res) => {
        const errors = validationResult(req);
        
        if (!errors.isEmpty()) {
            const [appointments] = await pool.execute(`
                SELECT a.Appointment_ID, a.Date_Time, c.Name as Client_Name, sv.Name as Service_Name
                FROM Appointment a
                JOIN Client c ON a.Client_ID = c.Client_ID
                JOIN Service sv ON a.Service_ID = sv.Service_ID
                WHERE a.Status = 'Completed'
            `);
            const [clients] = await pool.execute('SELECT Client_ID, Name FROM Client');
            const [services] = await pool.execute('SELECT Service_ID, Name FROM Service');
            
            return res.render('feedback-form', { 
                errors: errors.array(), 
                formData: req.body, 
                appointments,
                clients,
                services,
                message: null,
                isEdit: false
            });
        }

        try {
            // UC-7 Exception: Check if feedback form is empty
            if (!req.body.rating && !req.body.comments) {
                const [appointments] = await pool.execute(`
                    SELECT a.Appointment_ID, a.Date_Time, c.Name as Client_Name, sv.Name as Service_Name
                    FROM Appointment a
                    JOIN Client c ON a.Client_ID = c.Client_ID
                    JOIN Service sv ON a.Service_ID = sv.Service_ID
                    WHERE a.Status = 'Completed'
                `);
                const [clients] = await pool.execute('SELECT Client_ID, Name FROM Client');
                const [services] = await pool.execute('SELECT Service_ID, Name FROM Service');
                
                return res.render('feedback-form', {
                    errors: [{ msg: 'Please provide at least a rating or comment' }],
                    formData: req.body,
                    appointments,
                    clients,
                    services,
                    message: null,
                    isEdit: false
                });
            }

            // UC-7: System saves feedback linked to customer & service
            await pool.execute(
                `INSERT INTO Feedback (Client_ID, Appointment_ID, Service_ID, Rating, Comments) 
                 VALUES (?, ?, ?, ?, ?)`,
                [
                    req.body.client_id,
                    req.body.appointment_id || null,
                    req.body.service_id || null,
                    req.body.rating,
                    req.body.comments || null
                ]
            );

            res.redirect('/success?message=Thank you for your feedback!&returnUrl=/api/feedback/list');

        } catch (error) {
            console.error('Database error:', error);
            const [appointments] = await pool.execute(`
                SELECT a.Appointment_ID, a.Date_Time, c.Name as Client_Name, sv.Name as Service_Name
                FROM Appointment a
                JOIN Client c ON a.Client_ID = c.Client_ID
                JOIN Service sv ON a.Service_ID = sv.Service_ID
                WHERE a.Status = 'Completed'
            `);
            const [clients] = await pool.execute('SELECT Client_ID, Name FROM Client');
            const [services] = await pool.execute('SELECT Service_ID, Name FROM Service');
            
            res.render('feedback-form', { 
                errors: [{ msg: 'Database error: ' + error.message }], 
                formData: req.body, 
                appointments,
                clients,
                services,
                message: null,
                isEdit: false
            });
        }
    }
);

// GET /api/feedback/delete/:id - Delete feedback
router.get('/feedback/delete/:id', async (req, res) => {
    try {
        await pool.execute('DELETE FROM Feedback WHERE Feedback_ID = ?', [req.params.id]);
        res.redirect('/success?message=Feedback deleted successfully!&returnUrl=/api/feedback/list');
    } catch (error) {
        console.error('Database error:', error);
        res.redirect(`/api/feedback/list?error=${encodeURIComponent(error.message)}`);
    }
});

// GET /api/feedback/view/:id - View feedback details
router.get('/feedback/view/:id', async (req, res) => {
    try {
        const [feedbacks] = await pool.execute(`
            SELECT 
                f.*,
                c.Name as Client_Name, c.Phone_Number,
                s.Name as Service_Name,
                a.Date_Time as Appointment_Date
            FROM Feedback f
            JOIN Client c ON f.Client_ID = c.Client_ID
            LEFT JOIN Service s ON f.Service_ID = s.Service_ID
            LEFT JOIN Appointment a ON f.Appointment_ID = a.Appointment_ID
            WHERE f.Feedback_ID = ?
        `, [req.params.id]);

        if (feedbacks.length === 0) {
            return res.redirect('/api/feedback/list');
        }

        res.render('feedback-view', { feedback: feedbacks[0] });
    } catch (error) {
        console.error('Database error:', error);
        res.redirect('/api/feedback/list');
    }
});

module.exports = router;
