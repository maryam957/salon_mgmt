const express = require('express');
const { body, validationResult } = require('express-validator');
const pool = require('../db');
const router = express.Router();

// GET /api/client/list - View all clients (UC-1: Read)
router.get('/client/list', async (req, res) => {
    try {
        const [clients] = await pool.execute(
            'SELECT * FROM Client ORDER BY Client_ID DESC'
        );
        res.render('client-list', { clients, message: null });
    } catch (error) {
        console.error('Database error:', error);
        res.render('client-list', { 
            clients: [], 
            message: 'Error loading clients: ' + error.message 
        });
    }
});

// GET /api/client/form - Show client form (UC-1: Create)
router.get('/client/form', (req, res) => {
    res.render('client-form', { 
        errors: [], 
        formData: {},
        message: null,
        isEdit: false
    });
});

// GET /api/client/edit/:id - Show edit form
router.get('/client/edit/:id', async (req, res) => {
    try {
        const [clients] = await pool.execute(
            'SELECT * FROM Client WHERE Client_ID = ?',
            [req.params.id]
        );
        
        if (clients.length === 0) {
            return res.redirect('/api/client/list');
        }
        
        res.render('client-form', {
            errors: [],
            formData: clients[0],
            message: null,
            isEdit: true
        });
    } catch (error) {
        res.redirect('/api/client/list');
    }
});

// POST /api/client - Handle form submission (UC-1: Create Customer)
router.post('/client', 
    [
        body('name').notEmpty().trim().withMessage('Name is required'),
        body('phone_number').isMobilePhone().withMessage('Valid phone number is required'),
        body('birthday').optional({ checkFalsy: true }).isDate().withMessage('Valid birthday is required'),
        body('age').isInt({ min: 1, max: 120 }).withMessage('Age must be between 1 and 120')
    ],
    async (req, res) => {
        const errors = validationResult(req);
        
        if (!errors.isEmpty()) {
            return res.render('client-form', {
                errors: errors.array(),
                formData: req.body,
                message: null,
                isEdit: false
            });
        }

        try {
            const [result] = await pool.execute(
                'INSERT INTO Client (Name, Phone_Number, Birthday, Preferred_Service, Age) VALUES (?, ?, ?, ?, ?)',
                [
                    req.body.name,
                    req.body.phone_number,
                    req.body.birthday || null,
                    req.body.preferred_service || null,
                    req.body.age
                ]
            );

            res.redirect(`/success?message=Client "${req.body.name}" registered successfully!&returnUrl=/api/client/list`);

        } catch (error) {
            console.error('Database error:', error);
            res.render('client-form', {
                errors: [{ msg: 'Database error: ' + error.message }],
                formData: req.body,
                message: null,
                isEdit: false
            });
        }
    }
);

// PUT /api/client/:id - Update client (UC-1: Update)
router.post('/client/:id',
    [
        body('name').notEmpty().trim().withMessage('Name is required'),
        body('phone_number').isMobilePhone().withMessage('Valid phone number is required'),
        body('birthday').optional({ checkFalsy: true }).isDate().withMessage('Valid birthday is required'),
        body('age').isInt({ min: 1, max: 120 }).withMessage('Age must be between 1 and 120')
    ],
    async (req, res) => {
        const errors = validationResult(req);
        
        if (!errors.isEmpty()) {
            return res.render('client-form', {
                errors: errors.array(),
                formData: req.body,
                message: null,
                isEdit: true
            });
        }

        try {
            await pool.execute(
                'UPDATE Client SET Name = ?, Phone_Number = ?, Birthday = ?, Preferred_Service = ?, Age = ? WHERE Client_ID = ?',
                [
                    req.body.name,
                    req.body.phone_number,
                    req.body.birthday || null,
                    req.body.preferred_service || null,
                    req.body.age,
                    req.params.id
                ]
            );

            res.redirect(`/success?message=Client updated successfully!&returnUrl=/api/client/list`);

        } catch (error) {
            console.error('Database error:', error);
            res.render('client-form', {
                errors: [{ msg: 'Database error: ' + error.message }],
                formData: req.body,
                message: null,
                isEdit: true
            });
        }
    }
);

// DELETE /api/client/:id - Delete client (UC-1: Delete)
router.get('/client/delete/:id', async (req, res) => {
    try {
        await pool.execute('DELETE FROM Client WHERE Client_ID = ?', [req.params.id]);
        res.redirect(`/success?message=Client deleted successfully!&returnUrl=/api/client/list`);
    } catch (error) {
        console.error('Database error:', error);
        res.redirect(`/api/client/list?error=${encodeURIComponent(error.message)}`);
    }
});

module.exports = router;
