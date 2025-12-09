const express = require('express');
const pool = require('../db');
const router = express.Router();

// GET /api/report/menu - Show report menu (UC-6: View Reports)
router.get('/report/menu', (req, res) => {
    res.render('report-menu', { message: null });
});

// GET /api/report/revenue - Revenue report (UC-6)
router.get('/report/revenue', async (req, res) => {
    try {
        // UC-6 Pre-condition: Check if database is populated
        const [totalRevenue] = await pool.execute(`
            SELECT 
                COUNT(*) as Total_Bills,
                SUM(Final_Amount) as Total_Revenue,
                SUM(Discount_Amount) as Total_Discounts,
                SUM(Tax_Amount) as Total_Tax,
                AVG(Final_Amount) as Average_Bill
            FROM Bill
            WHERE Payment_Status = 'Paid'
        `);

        const [monthlyRevenue] = await pool.execute(`
            SELECT 
                DATE_FORMAT(Bill_Date, '%Y-%m') as Month,
                COUNT(*) as Bills_Count,
                SUM(Final_Amount) as Revenue
            FROM Bill
            WHERE Payment_Status = 'Paid'
            GROUP BY DATE_FORMAT(Bill_Date, '%Y-%m')
            ORDER BY Month DESC
            LIMIT 12
        `);

        const [paymentMethods] = await pool.execute(`
            SELECT 
                Payment_Method,
                COUNT(*) as Count,
                SUM(Final_Amount) as Total
            FROM Bill
            WHERE Payment_Status = 'Paid'
            GROUP BY Payment_Method
        `);

        // UC-6 Exception: No data available
        if (totalRevenue[0].Total_Bills === 0) {
            return res.render('report-revenue', {
                totalRevenue: null,
                monthlyRevenue: [],
                paymentMethods: [],
                message: 'No revenue data available'
            });
        }

        res.render('report-revenue', {
            totalRevenue: totalRevenue[0],
            monthlyRevenue,
            paymentMethods,
            message: null
        });
    } catch (error) {
        console.error('Database error:', error);
        res.render('report-revenue', {
            totalRevenue: null,
            monthlyRevenue: [],
            paymentMethods: [],
            message: 'Error generating report: ' + error.message
        });
    }
});

// GET /api/report/appointments - Appointments report (UC-6)
router.get('/report/appointments', async (req, res) => {
    try {
        const [statusSummary] = await pool.execute(`
            SELECT 
                Status,
                COUNT(*) as Count
            FROM Appointment
            GROUP BY Status
        `);

        const [staffPerformance] = await pool.execute(`
            SELECT 
                s.Name as Staff_Name,
                s.Category,
                COUNT(a.Appointment_ID) as Total_Appointments,
                SUM(CASE WHEN a.Status = 'Completed' THEN 1 ELSE 0 END) as Completed,
                SUM(CASE WHEN a.Status = 'Cancelled' THEN 1 ELSE 0 END) as Cancelled
            FROM Staff s
            LEFT JOIN Appointment a ON s.Staff_ID = a.Staff_ID
            GROUP BY s.Staff_ID, s.Name, s.Category
            ORDER BY Total_Appointments DESC
        `);

        const [popularServices] = await pool.execute(`
            SELECT 
                sv.Name as Service_Name,
                sv.Price,
                COUNT(a.Appointment_ID) as Bookings,
                SUM(CASE WHEN a.Status = 'Completed' THEN 1 ELSE 0 END) as Completed
            FROM Service sv
            LEFT JOIN Appointment a ON sv.Service_ID = a.Service_ID
            GROUP BY sv.Service_ID, sv.Name, sv.Price
            ORDER BY Bookings DESC
        `);

        const [upcomingAppointments] = await pool.execute(`
            SELECT 
                a.Appointment_ID,
                a.Date_Time,
                c.Name as Client_Name,
                s.Name as Staff_Name,
                sv.Name as Service_Name
            FROM Appointment a
            JOIN Client c ON a.Client_ID = c.Client_ID
            JOIN Staff s ON a.Staff_ID = s.Staff_ID
            JOIN Service sv ON a.Service_ID = sv.Service_ID
            WHERE a.Status = 'Scheduled' AND a.Date_Time >= NOW()
            ORDER BY a.Date_Time
            LIMIT 10
        `);

        res.render('report-appointments', {
            statusSummary,
            staffPerformance,
            popularServices,
            upcomingAppointments,
            message: null
        });
    } catch (error) {
        console.error('Database error:', error);
        res.render('report-appointments', {
            statusSummary: [],
            staffPerformance: [],
            popularServices: [],
            upcomingAppointments: [],
            message: 'Error generating report: ' + error.message
        });
    }
});

// GET /api/report/clients - Clients report (UC-6)
router.get('/report/clients', async (req, res) => {
    try {
        const [clientStats] = await pool.execute(`
            SELECT 
                COUNT(DISTINCT c.Client_ID) as Total_Clients,
                AVG(c.Age) as Average_Age,
                COUNT(DISTINCT a.Client_ID) as Clients_With_Appointments
            FROM Client c
            LEFT JOIN Appointment a ON c.Client_ID = a.Client_ID
        `);

        const [topClients] = await pool.execute(`
            SELECT 
                c.Name,
                c.Phone_Number,
                COUNT(a.Appointment_ID) as Total_Appointments,
                SUM(CASE WHEN a.Status = 'Completed' THEN 1 ELSE 0 END) as Completed_Appointments,
                COALESCE(SUM(b.Final_Amount), 0) as Total_Spent
            FROM Client c
            LEFT JOIN Appointment a ON c.Client_ID = a.Client_ID
            LEFT JOIN Bill b ON a.Appointment_ID = b.Appointment_ID AND b.Payment_Status = 'Paid'
            GROUP BY c.Client_ID, c.Name, c.Phone_Number
            HAVING Total_Appointments > 0
            ORDER BY Total_Spent DESC
            LIMIT 10
        `);

        const [ageDistribution] = await pool.execute(`
            SELECT 
                CASE 
                    WHEN Age < 18 THEN 'Under 18'
                    WHEN Age BETWEEN 18 AND 30 THEN '18-30'
                    WHEN Age BETWEEN 31 AND 45 THEN '31-45'
                    WHEN Age BETWEEN 46 AND 60 THEN '46-60'
                    ELSE 'Above 60'
                END as Age_Group,
                COUNT(*) as Count
            FROM Client
            GROUP BY Age_Group
            ORDER BY Age_Group
        `);

        res.render('report-clients', {
            clientStats: clientStats[0],
            topClients,
            ageDistribution,
            message: null
        });
    } catch (error) {
        console.error('Database error:', error);
        res.render('report-clients', {
            clientStats: null,
            topClients: [],
            ageDistribution: [],
            message: 'Error generating report: ' + error.message
        });
    }
});

module.exports = router;
