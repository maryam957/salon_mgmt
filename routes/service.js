const express = require('express');
const { body, validationResult } = require('express-validator');
const pool = require('../db');
const router = express.Router();

// GET /api/service/list - View all services
router.get('/service/list', async (req, res) => {
    try {
        const [services] = await pool.execute('SELECT * FROM Service ORDER BY Service_ID DESC');
        res.render('service-list', { services, message: null });
    } catch (error) {
        console.error('Database error:', error);
        res.render('service-list', { 
            services: [], 
            message: 'Error loading services: ' + error.message 
        });
    }
});

router.get('/service/form', (req, res) => {
    res.render('service-form', { errors: [], formData: {}, message: null });
});

router.post('/service',
    [
        body('name').notEmpty().withMessage('Service name is required'),
        body('price').isFloat({ min: 0 }).withMessage('Price is required')
    ],
    async (req, res) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.render('service-form', { errors: errors.array(), formData: req.body });
        }

        try {
            await pool.execute(
                'INSERT INTO Service (Name, Price) VALUES (?, ?)',
                [req.body.name, req.body.price]
            );
            res.redirect(`/success?message=Service "${req.body.name}" added successfully!&returnUrl=/api/service/list`);
        } catch (error) {
            res.render('service-form', { 
                errors: [{ msg: 'Database error: ' + error.message }], 
                formData: req.body,
                message: null
            });
        }
    }
);

// GET /api/service/edit/:id - Show edit form
router.get('/service/edit/:id', async (req, res) => {
    try {
        const [services] = await pool.execute(
            'SELECT * FROM Service WHERE Service_ID = ?',
            [req.params.id]
        );
        
        if (services.length === 0) {
            return res.redirect('/api/service/list');
        }
        
        res.render('service-form', {
            errors: [],
            formData: services[0],
            message: null,
            isEdit: true
        });
    } catch (error) {
        res.redirect('/api/service/list');
    }
});

// POST /api/service/:id - Update service
router.post('/service/:id',
    [
        body('name').notEmpty().withMessage('Service name is required'),
        body('price').isFloat({ min: 0 }).withMessage('Price is required')
    ],
    async (req, res) => {
        const errors = validationResult(req);
        
        if (!errors.isEmpty()) {
            return res.render('service-form', {
                errors: errors.array(),
                formData: req.body,
                message: null,
                isEdit: true
            });
        }

        try {
            await pool.execute(
                'UPDATE Service SET Name = ?, Price = ? WHERE Service_ID = ?',
                [req.body.name, req.body.price, req.params.id]
            );
            
            res.redirect(`/success?message=Service updated successfully!&returnUrl=/api/service/list`);
        } catch (error) {
            console.error('Database error:', error);
            res.render('service-form', {
                errors: [{ msg: 'Database error: ' + error.message }],
                formData: req.body,
                message: null,
                isEdit: true
            });
        }
    }
);

// GET /api/service/delete/:id - Delete service
router.get('/service/delete/:id', async (req, res) => {
    try {
        await pool.execute('DELETE FROM Service WHERE Service_ID = ?', [req.params.id]);
        res.redirect(`/success?message=Service deleted successfully!&returnUrl=/api/service/list`);
    } catch (error) {
        console.error('Database error:', error);
        res.redirect(`/api/service/list?error=${encodeURIComponent(error.message)}`);
    }
});

module.exports = router;
