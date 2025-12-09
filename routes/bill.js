const express = require('express');
const { body, validationResult } = require('express-validator');
const pool = require('../db');
const router = express.Router();

// GET /api/bill/list - View all bills
router.get('/bill/list', async (req, res) => {
    try {
        const [bills] = await pool.execute(`
            SELECT 
                b.Bill_ID, b.Total_Amount, b.Discount_Amount, b.Tax_Amount, 
                b.Final_Amount, b.Payment_Method, b.Payment_Status, b.Bill_Date,
                c.Name as Client_Name, c.Phone_Number,
                a.Appointment_ID, a.Date_Time
            FROM Bill b
            JOIN Client c ON b.Client_ID = c.Client_ID
            JOIN Appointment a ON b.Appointment_ID = a.Appointment_ID
            ORDER BY b.Bill_Date DESC
        `);
        res.render('bill-list', { bills, message: null });
    } catch (error) {
        console.error('Database error:', error);
        res.render('bill-list', { 
            bills: [], 
            message: 'Error loading bills: ' + error.message 
        });
    }
});

// GET /api/bill/form - Show billing form (UC-4: Generate Bill)
router.get('/bill/form', async (req, res) => {
    try {
        // Get completed appointments without bills
        const [appointments] = await pool.execute(`
            SELECT 
                a.Appointment_ID, a.Date_Time,
                c.Client_ID, c.Name as Client_Name,
                sv.Service_ID, sv.Name as Service_Name, sv.Price
            FROM Appointment a
            JOIN Client c ON a.Client_ID = c.Client_ID
            JOIN Service sv ON a.Service_ID = sv.Service_ID
            LEFT JOIN Bill b ON a.Appointment_ID = b.Appointment_ID
            WHERE a.Status = 'Completed' AND b.Bill_ID IS NULL
            ORDER BY a.Date_Time DESC
        `);
        
        res.render('bill-form', { 
            errors: [], 
            formData: {}, 
            appointments, 
            message: null,
            isEdit: false
        });
    } catch (error) {
        res.render('bill-form', { 
            errors: [{ msg: 'Error loading data: ' + error.message }], 
            formData: {}, 
            appointments: [], 
            message: null,
            isEdit: false
        });
    }
});

// GET /api/bill/appointment/:id - Get appointment details for billing
router.get('/bill/appointment/:id', async (req, res) => {
    try {
        const [appointments] = await pool.execute(`
            SELECT 
                a.Appointment_ID, a.Date_Time,
                c.Client_ID, c.Name as Client_Name,
                sv.Price as Service_Price
            FROM Appointment a
            JOIN Client c ON a.Client_ID = c.Client_ID
            JOIN Service sv ON a.Service_ID = sv.Service_ID
            WHERE a.Appointment_ID = ? AND a.Status = 'Completed'
        `, [req.params.id]);

        if (appointments.length === 0) {
            return res.status(404).json({ error: 'Appointment not found or not completed' });
        }

        res.json(appointments[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// POST /api/bill - Generate bill (UC-4: Generate Bill)
router.post('/bill',
    [
        body('appointment_id').isInt({ min: 1 }).withMessage('Select a valid appointment'),
        body('payment_method').isIn(['Cash', 'Card', 'Online', 'Other']).withMessage('Select a valid payment method'),
        body('discount_amount').optional().isFloat({ min: 0 }).withMessage('Discount must be 0 or greater'),
        body('tax_amount').optional().isFloat({ min: 0 }).withMessage('Tax must be 0 or greater')
    ],
    async (req, res) => {
        const errors = validationResult(req);
        
        if (!errors.isEmpty()) {
            const [appointments] = await pool.execute(`
                SELECT 
                    a.Appointment_ID, a.Date_Time,
                    c.Client_ID, c.Name as Client_Name,
                    sv.Name as Service_Name, sv.Price
                FROM Appointment a
                JOIN Client c ON a.Client_ID = c.Client_ID
                JOIN Service sv ON a.Service_ID = sv.Service_ID
                LEFT JOIN Bill b ON a.Appointment_ID = b.Appointment_ID
                WHERE a.Status = 'Completed' AND b.Bill_ID IS NULL
            `);
            
            return res.render('bill-form', { 
                errors: errors.array(), 
                formData: req.body, 
                appointments, 
                message: null,
                isEdit: false
            });
        }

        const connection = await pool.getConnection();
        
        try {
            await connection.beginTransaction();

            // UC-4 Pre-condition: Check if appointment is completed
            const [appointments] = await connection.execute(
                `SELECT a.*, c.Client_ID, sv.Price 
                 FROM Appointment a
                 JOIN Client c ON a.Client_ID = c.Client_ID
                 JOIN Service sv ON a.Service_ID = sv.Service_ID
                 WHERE a.Appointment_ID = ? AND a.Status = 'Completed'`,
                [req.body.appointment_id]
            );

            if (appointments.length === 0) {
                await connection.rollback();
                const [allAppointments] = await pool.execute(`
                    SELECT a.Appointment_ID, a.Date_Time, c.Name as Client_Name, sv.Name as Service_Name
                    FROM Appointment a
                    JOIN Client c ON a.Client_ID = c.Client_ID
                    JOIN Service sv ON a.Service_ID = sv.Service_ID
                    WHERE a.Status = 'Completed'
                `);
                
                return res.render('bill-form', {
                    errors: [{ msg: 'Appointment not found or not completed' }],
                    formData: req.body,
                    appointments: allAppointments,
                    message: null,
                    isEdit: false
                });
            }

            const appointment = appointments[0];
            const discount = parseFloat(req.body.discount_amount) || 0;
            const tax = parseFloat(req.body.tax_amount) || 0;
            const totalAmount = appointment.Price;
            const finalAmount = totalAmount - discount + tax;

            // UC-4: System calculates charges and saves bill
            await connection.execute(
                `INSERT INTO Bill (Appointment_ID, Client_ID, Total_Amount, Payment_Method, 
                                   Payment_Status, Discount_Amount, Tax_Amount, Final_Amount) 
                 VALUES (?, ?, ?, ?, 'Paid', ?, ?, ?)`,
                [
                    req.body.appointment_id,
                    appointment.Client_ID,
                    totalAmount,
                    req.body.payment_method,
                    discount,
                    tax,
                    finalAmount
                ]
            );

            await connection.commit();
            res.redirect('/success?message=Bill generated and payment recorded successfully!&returnUrl=/api/bill/list');

        } catch (error) {
            await connection.rollback();
            console.error('Database error:', error);
            
            const [appointments] = await pool.execute(`
                SELECT a.Appointment_ID, a.Date_Time, c.Name as Client_Name, sv.Name as Service_Name
                FROM Appointment a
                JOIN Client c ON a.Client_ID = c.Client_ID
                JOIN Service sv ON a.Service_ID = sv.Service_ID
                WHERE a.Status = 'Completed'
            `);
            
            // UC-4 Exception: Payment not processed
            res.render('bill-form', { 
                errors: [{ msg: 'Payment processing error: ' + error.message }], 
                formData: req.body, 
                appointments,
                message: null,
                isEdit: false
            });
        } finally {
            connection.release();
        }
    }
);

// GET /api/bill/view/:id - View bill details
router.get('/bill/view/:id', async (req, res) => {
    try {
        const [bills] = await pool.execute(`
            SELECT 
                b.*, 
                c.Name as Client_Name, c.Phone_Number, c.Age,
                a.Date_Time, a.Status as Appointment_Status,
                s.Name as Service_Name,
                st.Name as Staff_Name
            FROM Bill b
            JOIN Client c ON b.Client_ID = c.Client_ID
            JOIN Appointment a ON b.Appointment_ID = a.Appointment_ID
            JOIN Service s ON a.Service_ID = s.Service_ID
            JOIN Staff st ON a.Staff_ID = st.Staff_ID
            WHERE b.Bill_ID = ?
        `, [req.params.id]);

        if (bills.length === 0) {
            return res.redirect('/api/bill/list');
        }

        res.render('bill-view', { bill: bills[0] });
    } catch (error) {
        console.error('Database error:', error);
        res.redirect('/api/bill/list');
    }
});

// GET /api/bill/delete/:id - Delete bill
router.get('/bill/delete/:id', async (req, res) => {
    try {
        await pool.execute('DELETE FROM Bill WHERE Bill_ID = ?', [req.params.id]);
        res.redirect('/success?message=Bill deleted successfully!&returnUrl=/api/bill/list');
    } catch (error) {
        console.error('Database error:', error);
        res.redirect(`/api/bill/list?error=${encodeURIComponent(error.message)}`);
    }
});

module.exports = router;
