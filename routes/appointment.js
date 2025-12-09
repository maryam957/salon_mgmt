const express = require('express');
const { body, validationResult } = require('express-validator');
const pool = require('../db');
const router = express.Router();

// GET /api/appointment/list - View all appointments
router.get('/appointment/list', async (req, res) => {
    try {
        const [appointments] = await pool.execute(`
            SELECT 
                a.Appointment_ID, a.Date_Time, a.Status,
                c.Name as Client_Name, c.Phone_Number,
                s.Name as Staff_Name,
                sv.Name as Service_Name, sv.Price
            FROM Appointment a
            JOIN Client c ON a.Client_ID = c.Client_ID
            JOIN Staff s ON a.Staff_ID = s.Staff_ID
            JOIN Service sv ON a.Service_ID = sv.Service_ID
            ORDER BY a.Date_Time DESC
        `);
        res.render('appointment-list', { appointments, message: null });
    } catch (error) {
        console.error('Database error:', error);
        res.render('appointment-list', { 
            appointments: [], 
            message: 'Error loading appointments: ' + error.message 
        });
    }
});

// GET /api/appointment/form - Show appointment form (UC-2: Book Appointment)
router.get('/appointment/form', async (req, res) => {
    try {
        const [clients] = await pool.execute('SELECT Client_ID, Name, Phone_Number FROM Client ORDER BY Name');
        const [staff] = await pool.execute('SELECT Staff_ID, Name, Category FROM Staff ORDER BY Name');
        const [services] = await pool.execute('SELECT Service_ID, Name, Price FROM Service ORDER BY Name');
        
        res.render('appointment', { 
            errors: [], 
            formData: {}, 
            clients, 
            staff, 
            services, 
            message: null,
            isEdit: false
        });
    } catch (error) {
        res.render('appointment', { 
            errors: [{ msg: 'Error loading data: ' + error.message }], 
            formData: {}, 
            clients: [], 
            staff: [], 
            services: [], 
            message: null,
            isEdit: false
        });
    }
});

// GET /api/appointment/edit/:id - Show edit form
router.get('/appointment/edit/:id', async (req, res) => {
    try {
        const [appointments] = await pool.execute(
            'SELECT * FROM Appointment WHERE Appointment_ID = ?',
            [req.params.id]
        );
        
        if (appointments.length === 0) {
            return res.redirect('/api/appointment/list');
        }
        
        const [clients] = await pool.execute('SELECT Client_ID, Name FROM Client');
        const [staff] = await pool.execute('SELECT Staff_ID, Name FROM Staff');
        const [services] = await pool.execute('SELECT Service_ID, Name FROM Service');
        
        // Format date for datetime-local input
        const apt = appointments[0];
        apt.Date_Time = new Date(apt.Date_Time).toISOString().slice(0, 16);
        
        res.render('appointment', {
            errors: [],
            formData: apt,
            clients,
            staff,
            services,
            message: null,
            isEdit: true
        });
    } catch (error) {
        res.redirect('/api/appointment/list');
    }
});

// POST /api/appointment - Create appointment (UC-2: Book Appointment)
router.post('/appointment',
    [
        body('client_id').isInt({ min: 1 }).withMessage('Select a valid client'),
        body('staff_id').isInt({ min: 1 }).withMessage('Select a valid staff member'),
        body('service_id').isInt({ min: 1 }).withMessage('Select a valid service'),
        body('date_time').notEmpty().withMessage('Select appointment date and time')
    ],
    async (req, res) => {
        const errors = validationResult(req);
        
        if (!errors.isEmpty()) {
            const [clients] = await pool.execute('SELECT Client_ID, Name FROM Client');
            const [staff] = await pool.execute('SELECT Staff_ID, Name FROM Staff');
            const [services] = await pool.execute('SELECT Service_ID, Name FROM Service');
            return res.render('appointment', { 
                errors: errors.array(), 
                formData: req.body, 
                clients, 
                staff, 
                services, 
                message: null,
                isEdit: false
            });
        }

        try {
            // UC-2 Exception: Check if time slot is available for the staff
            const [existingAppointments] = await pool.execute(
                `SELECT * FROM Appointment 
                 WHERE Staff_ID = ? 
                 AND Date_Time = ? 
                 AND Status != 'Cancelled'`,
                [req.body.staff_id, req.body.date_time]
            );

            if (existingAppointments.length > 0) {
                const [clients] = await pool.execute('SELECT Client_ID, Name FROM Client');
                const [staff] = await pool.execute('SELECT Staff_ID, Name FROM Staff');
                const [services] = await pool.execute('SELECT Service_ID, Name FROM Service');
                
                return res.render('appointment', {
                    errors: [{ msg: 'Time slot unavailable! This staff member already has an appointment at this time.' }],
                    formData: req.body,
                    clients,
                    staff,
                    services,
                    message: null,
                    isEdit: false
                });
            }

            // Create the appointment
            await pool.execute(
                `INSERT INTO Appointment (Client_ID, Staff_ID, Service_ID, Date_Time, Status) 
                 VALUES (?, ?, ?, ?, 'Ongoing')`,
                [
                    req.body.client_id, 
                    req.body.staff_id, 
                    req.body.service_id, 
                    req.body.date_time
                ]
            );
            
            res.redirect('/success?message=Appointment booked successfully!&returnUrl=/api/appointment/list');
        } catch (error) {
            console.error('Database error:', error);
            const [clients] = await pool.execute('SELECT Client_ID, Name FROM Client');
            const [staff] = await pool.execute('SELECT Staff_ID, Name FROM Staff');
            const [services] = await pool.execute('SELECT Service_ID, Name FROM Service');
            
            res.render('appointment', { 
                errors: [{ msg: 'Database error: ' + error.message }], 
                formData: req.body, 
                clients, 
                staff, 
                services,
                message: null,
                isEdit: false
            });
        }
    }
);

// POST /api/appointment/:id - Update appointment
router.post('/appointment/:id',
    [
        body('client_id').isInt({ min: 1 }).withMessage('Select a valid client'),
        body('staff_id').isInt({ min: 1 }).withMessage('Select a valid staff member'),
        body('service_id').isInt({ min: 1 }).withMessage('Select a valid service'),
        body('date_time').notEmpty().withMessage('Select appointment date and time'),
        body('status').isIn(['Ongoing', 'Completed', 'Cancelled']).withMessage('Invalid status')
    ],
    async (req, res) => {
        const errors = validationResult(req);
        
        if (!errors.isEmpty()) {
            const [clients] = await pool.execute('SELECT Client_ID, Name FROM Client');
            const [staff] = await pool.execute('SELECT Staff_ID, Name FROM Staff');
            const [services] = await pool.execute('SELECT Service_ID, Name FROM Service');
            return res.render('appointment', { 
                errors: errors.array(), 
                formData: req.body, 
                clients, 
                staff, 
                services, 
                message: null,
                isEdit: true
            });
        }

        try {
            await pool.execute(
                `UPDATE Appointment 
                 SET Client_ID = ?, Staff_ID = ?, Service_ID = ?, Date_Time = ?, Status = ?
                 WHERE Appointment_ID = ?`,
                [
                    req.body.client_id,
                    req.body.staff_id,
                    req.body.service_id,
                    req.body.date_time,
                    req.body.status,
                    req.params.id
                ]
            );

            res.redirect('/success?message=Appointment updated successfully!&returnUrl=/api/appointment/list');
        } catch (error) {
            console.error('Database error:', error);
            const [clients] = await pool.execute('SELECT Client_ID, Name FROM Client');
            const [staff] = await pool.execute('SELECT Staff_ID, Name FROM Staff');
            const [services] = await pool.execute('SELECT Service_ID, Name FROM Service');
            
            res.render('appointment', { 
                errors: [{ msg: 'Database error: ' + error.message }], 
                formData: req.body, 
                clients, 
                staff, 
                services,
                message: null,
                isEdit: true
            });
        }
    }
);

// GET /api/appointment/cancel/:id - Cancel appointment (UC-3: Cancel Appointment)
router.get('/appointment/cancel/:id', async (req, res) => {
    try {
        // UC-3: Check if appointment exists
        const [appointments] = await pool.execute(
            'SELECT * FROM Appointment WHERE Appointment_ID = ?',
            [req.params.id]
        );

        if (appointments.length === 0) {
            // UC-3 Exception: Invalid ID
            return res.redirect('/api/appointment/list?error=Appointment not found');
        }

        // UC-3: Cancel appointment and free the slot
        await pool.execute(
            'UPDATE Appointment SET Status = "Cancelled" WHERE Appointment_ID = ?',
            [req.params.id]
        );
        
        res.redirect('/success?message=Appointment cancelled successfully! Time slot has been freed.&returnUrl=/api/appointment/list');
    } catch (error) {
        console.error('Database error:', error);
        res.redirect(`/api/appointment/list?error=${encodeURIComponent(error.message)}`);
    }
});

// GET /api/appointment/delete/:id - Delete appointment
router.get('/appointment/delete/:id', async (req, res) => {
    try {
        await pool.execute('DELETE FROM Appointment WHERE Appointment_ID = ?', [req.params.id]);
        res.redirect('/success?message=Appointment deleted successfully!&returnUrl=/api/appointment/list');
    } catch (error) {
        console.error('Database error:', error);
        res.redirect(`/api/appointment/list?error=${encodeURIComponent(error.message)}`);
    }
});

module.exports = router;
