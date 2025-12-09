const express = require('express');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Import routes
const clientRoutes = require('./routes/client');
const staffRoutes = require('./routes/staff');
const serviceRoutes = require('./routes/service');
const appointmentRoutes = require('./routes/appointment');
const inventoryRoutes = require('./routes/inventory');
const billRoutes = require('./routes/bill');
const feedbackRoutes = require('./routes/feedback');
const reportRoutes = require('./routes/report');


// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static('public'));
app.set('view engine', 'ejs');

// Form Routes (render HTML forms)
app.get('/', (req, res) => {
    res.render('index', { title: 'Salon Management' });
});

app.get('/client', (req, res) => {
    res.redirect('/api/client/list');
});

app.get('/staff', (req, res) => {
    res.redirect('/api/staff/list');
});

app.get('/service', (req, res) => {
    res.redirect('/api/service/list');
});

app.get('/appointment', (req, res) => {
    res.redirect('/api/appointment/list');
});

app.get('/inventory', (req, res) => {
    res.redirect('/api/inventory/list');
});

app.get('/bills', (req, res) => {
    res.redirect('/api/bill/list');
});

app.get('/feedback', (req, res) => {
    res.redirect('/api/feedback/list');
});

app.get('/reports', (req, res) => {
    res.redirect('/api/report/menu');
});

// API Routes (handle form submissions)
app.use('/api', clientRoutes);
app.use('/api', staffRoutes);
app.use('/api', serviceRoutes);
app.use('/api', appointmentRoutes);
app.use('/api', inventoryRoutes);
app.use('/api', billRoutes);
app.use('/api', feedbackRoutes);
app.use('/api', reportRoutes);

// Success page
app.get('/success', (req, res) => {
    res.render('success', { 
        message: req.query.message || 'Success!',
        returnUrl: req.query.returnUrl || '/'
    });
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});

