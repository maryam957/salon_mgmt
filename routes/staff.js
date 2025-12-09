const express = require('express');
const { body, validationResult } = require('express-validator');
const pool = require('../db');
const router = express.Router();

// GET /api/staff/list - View all staff
router.get('/staff/list', async (req, res) => {
    try {
        const [staff] = await pool.execute('SELECT * FROM Staff ORDER BY Staff_ID DESC');
        res.render('staff-list', { staff, message: null });
    } catch (error) {
        console.error('Database error:', error);
        res.render('staff-list', { 
            staff: [], 
            message: 'Error loading staff: ' + error.message 
        });
    }
});

// GET /api/staff/form - Show staff form
router.get('/staff/form', (req, res) => {
    res.render('staff-form', { 
        errors: [], 
        formData: {},
        message: null
    });
});

// POST /api/staff - Handle form submission
router.post('/staff', 
    [
        body('name').notEmpty().trim().withMessage('Name is required'),
        body('manager_id').isInt({ min: 1 }).withMessage('Manager ID is required'),
        body('cnic').notEmpty().withMessage('CNIC is required'),
        body('address').notEmpty().withMessage('Address is required'),
        body('age').isInt({ min: 18, max: 120 }).withMessage('Age must be between 18 and 120'),
        body('category').notEmpty().withMessage('Category is required'),
        body('employment_type').notEmpty().withMessage('Employment type is required')
    ],
    async (req, res) => {
        const errors = validationResult(req);
        
        if (!errors.isEmpty()) {
            return res.render('staff-form', {
                errors: errors.array(),
                formData: req.body,
                message: null
            });
        }

        try {
            const [result] = await pool.execute(
                'INSERT INTO Staff (Manager_ID, Name, CNIC, Address, Age, Guardian_CNIC, Utility_Bill, Category, Employment_Type, Notice_Period) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
                [
                    req.body.manager_id,
                    req.body.name,
                    req.body.cnic,
                    req.body.address,
                    req.body.age,
                    req.body.guardian_cnic || null,
                    req.body.utility_bill || null,
                    req.body.category,
                    req.body.employment_type,
                    req.body.notice_period || null
                ]
            );

            res.redirect(`/success?message=Staff "${req.body.name}" added successfully!&returnUrl=/api/staff/list`);

        } catch (error) {
            console.error('Database error:', error);
            res.render('staff-form', {
                errors: [{ msg: 'Database error: ' + error.message }],
                formData: req.body,
                message: null
            });
        }
    }
);

// GET /api/staff/edit/:id - Show edit form
router.get('/staff/edit/:id', async (req, res) => {
    try {
        const [staff] = await pool.execute(
            'SELECT * FROM Staff WHERE Staff_ID = ?',
            [req.params.id]
        );
        
        if (staff.length === 0) {
            return res.redirect('/api/staff/list');
        }
        
        res.render('staff-form', {
            errors: [],
            formData: staff[0],
            message: null,
            isEdit: true
        });
    } catch (error) {
        res.redirect('/api/staff/list');
    }
});

// POST /api/staff/:id - Update staff
router.post('/staff/:id',
    [
        body('name').notEmpty().trim().withMessage('Name is required'),
        body('manager_id').isInt({ min: 1 }).withMessage('Manager ID is required'),
        body('cnic').notEmpty().withMessage('CNIC is required'),
        body('address').notEmpty().withMessage('Address is required'),
        body('age').isInt({ min: 18, max: 120 }).withMessage('Age must be between 18 and 120'),
        body('category').notEmpty().withMessage('Category is required'),
        body('employment_type').notEmpty().withMessage('Employment type is required')
    ],
    async (req, res) => {
        const errors = validationResult(req);
        
        if (!errors.isEmpty()) {
            return res.render('staff-form', {
                errors: errors.array(),
                formData: req.body,
                message: null,
                isEdit: true
            });
        }

        try {
            await pool.execute(
                'UPDATE Staff SET Manager_ID = ?, Name = ?, CNIC = ?, Address = ?, Age = ?, Guardian_CNIC = ?, Utility_Bill = ?, Category = ?, Employment_Type = ?, Notice_Period = ? WHERE Staff_ID = ?',
                [
                    req.body.manager_id,
                    req.body.name,
                    req.body.cnic,
                    req.body.address,
                    req.body.age,
                    req.body.guardian_cnic || null,
                    req.body.utility_bill || null,
                    req.body.category,
                    req.body.employment_type,
                    req.body.notice_period || null,
                    req.params.id
                ]
            );

            res.redirect(`/success?message=Staff updated successfully!&returnUrl=/api/staff/list`);

        } catch (error) {
            console.error('Database error:', error);
            res.render('staff-form', {
                errors: [{ msg: 'Database error: ' + error.message }],
                formData: req.body,
                message: null,
                isEdit: true
            });
        }
    }
);

// GET /api/staff/delete/:id - Delete staff
router.get('/staff/delete/:id', async (req, res) => {
    try {
        await pool.execute('DELETE FROM Staff WHERE Staff_ID = ?', [req.params.id]);
        res.redirect(`/success?message=Staff member deleted successfully!&returnUrl=/api/staff/list`);
    } catch (error) {
        console.error('Database error:', error);
        res.redirect(`/api/staff/list?error=${encodeURIComponent(error.message)}`);
    }
});

module.exports = router;
