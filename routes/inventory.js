const express = require('express');
const { body, validationResult } = require('express-validator');
const pool = require('../db');
const router = express.Router();

// GET /api/inventory/list - View all inventory items (UC-5: Read)
router.get('/inventory/list', async (req, res) => {
    try {
        const [inventory] = await pool.execute(
            'SELECT Item_ID, Name, Category, Quantity, Minimum_Required, Cost FROM Inventory ORDER BY Name'
        );
        res.render('inventory-list', { inventory, message: null });
    } catch (error) {
        console.error('Database error:', error);
        res.render('inventory-list', { 
            inventory: [], 
            message: 'Error loading inventory: ' + error.message 
        });
    }
});

// GET /api/inventory/form - Show inventory form (UC-5: Create)
router.get('/inventory/form', (req, res) => {
    res.render('inventory-form', { 
        errors: [], 
        formData: {}, 
        message: null,
        isEdit: false
    });
});

// GET /api/inventory/edit/:id - Show edit form (UC-5: Update Inventory)
router.get('/inventory/edit/:id', async (req, res) => {
    try {
        const [items] = await pool.execute(
            'SELECT * FROM Inventory WHERE Item_ID = ?',
            [req.params.id]
        );
        
        if (items.length === 0) {
            return res.redirect('/api/inventory/list');
        }
        
        res.render('inventory-form', {
            errors: [],
            formData: items[0],
            message: null,
            isEdit: true
        });
    } catch (error) {
        res.redirect('/api/inventory/list');
    }
});

// POST /api/inventory - Add new inventory item (UC-5: Create)
router.post('/inventory',
    [
        body('name').notEmpty().withMessage('Item name is required'),
        body('quantity').isInt({ min: 0 }).withMessage('Quantity must be 0 or greater'),
        body('min_quantity').optional().isInt({ min: 0 }).withMessage('Minimum quantity must be 0 or greater'),
        body('unit_price').optional().isFloat({ min: 0 }).withMessage('Unit price must be 0 or greater')
    ],
    async (req, res) => {
        const errors = validationResult(req);
        
        if (!errors.isEmpty()) {
            return res.render('inventory-form', { 
                errors: errors.array(), 
                formData: req.body,
                message: null,
                isEdit: false
            });
        }

        try {
            // UC-5 Pre-condition: Product validation
            await pool.execute(
                'INSERT INTO Inventory (Name, Quantity, Minimum_Required, Cost) VALUES (?, ?, ?, ?)',
                [
                    req.body.name, 
                    req.body.quantity,
                    req.body.minimum_required || 10,
                    req.body.cost || 0
                ]
            );
            
            res.redirect(`/success?message=Inventory item "${req.body.name}" added successfully!&returnUrl=/api/inventory/list`);
        } catch (error) {
            res.render('inventory-form', { 
                errors: [{ msg: 'Database error: ' + error.message }], 
                formData: req.body,
                message: null,
                isEdit: false
            });
        }
    }
);

// POST /api/inventory/:id - Update inventory (UC-5: Update Inventory)
router.post('/inventory/:id',
    [
        body('name').notEmpty().withMessage('Item name is required'),
        body('quantity').isInt({ min: 0 }).withMessage('Quantity must be 0 or greater'),
        body('minimum_required').optional().isInt({ min: 0 }).withMessage('Minimum quantity must be 0 or greater'),
        body('cost').optional().isFloat({ min: 0 }).withMessage('Cost must be 0 or greater')
    ],
    async (req, res) => {
        const errors = validationResult(req);
        
        if (!errors.isEmpty()) {
            return res.render('inventory-form', { 
                errors: errors.array(), 
                formData: req.body,
                message: null,
                isEdit: true
            });
        }

        try {
            // UC-5 Pre-condition: Check if product exists
            const [existing] = await pool.execute(
                'SELECT * FROM Inventory WHERE Item_ID = ?',
                [req.params.id]
            );

            if (existing.length === 0) {
                // UC-5 Exception: Invalid product
                return res.render('inventory-form', {
                    errors: [{ msg: 'Product not found' }],
                    formData: req.body,
                    message: null,
                    isEdit: true
                });
            }

            // UC-5: Manager updates stock levels & system records transaction
            await pool.execute(
                'UPDATE Inventory SET Name = ?, Quantity = ?, Minimum_Required = ?, Cost = ? WHERE Item_ID = ?',
                [
                    req.body.name,
                    req.body.quantity,
                    req.body.minimum_required || 10,
                    req.body.cost || 0,
                    req.params.id
                ]
            );

            res.redirect(`/success?message=Inventory updated successfully! Stock levels recorded.&returnUrl=/api/inventory/list`);

        } catch (error) {
            console.error('Database error:', error);
            res.render('inventory-form', {
                errors: [{ msg: 'Database error: ' + error.message }],
                formData: req.body,
                message: null,
                isEdit: true
            });
        }
    }
);

// GET /api/inventory/delete/:id - Delete inventory item (UC-5: Delete)
router.get('/inventory/delete/:id', async (req, res) => {
    try {
        await pool.execute('DELETE FROM Inventory WHERE Item_ID = ?', [req.params.id]);
        res.redirect('/success?message=Inventory item deleted successfully!&returnUrl=/api/inventory/list');
    } catch (error) {
        console.error('Database error:', error);
        res.redirect(`/api/inventory/list?error=${encodeURIComponent(error.message)}`);
    }
});

// GET /api/inventory/low-stock - View low stock items
router.get('/inventory/low-stock', async (req, res) => {
    try {
        const [inventory] = await pool.execute(
            'SELECT Item_ID, Name, Category, Quantity, Minimum_Required, Cost FROM Inventory WHERE Quantity <= Minimum_Required ORDER BY Quantity'
        );
        res.render('inventory-list', { 
            inventory, 
            message: inventory.length === 0 ? 'All items are well stocked!' : 'Showing low stock items' 
        });
    } catch (error) {
        console.error('Database error:', error);
        res.render('inventory-list', { 
            inventory: [], 
            message: 'Error loading inventory: ' + error.message 
        });
    }
});

module.exports = router;
