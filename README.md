# Salon Management System

A beautiful and functional web-based salon management system built with Node.js, Express.js, and MySQL. This application provides an intuitive interface for managing clients, staff, services, appointments, and inventory.

## ✨ Features

- **Client Management** - Add and manage client information including contact details, birthday, age, and preferred services
- **Staff Management** - Track staff members with CNIC, address, employment details, and hierarchical management structure
- **Service Catalog** - Define and manage salon services with pricing information
- **Appointment Booking** - Create appointments by selecting clients, staff, and services with real-time availability
- **Inventory Tracking** - Monitor inventory items, quantities, suppliers, and purchase history
- **Responsive Design** - Modern, aesthetic pink and purple gradient theme optimized for all devices
- **Data Validation** - Server-side validation ensures data integrity and security
- **User Feedback** - Animated success/error messages provide clear feedback to users

## 🛠️ Tech Stack

- **Backend**: Node.js, Express.js
- **Database**: MySQL
- **Template Engine**: EJS (Embedded JavaScript)
- **Validation**: Express-validator
- **Database Driver**: mysql2 (with connection pooling)
- **Environment Config**: dotenv
- **Styling**: Custom CSS with animations and gradients

## 📁 Project Structure

```
salon/
├── app.js                  # Main application entry point
├── db.js                   # Database connection configuration
├── package.json            # Project dependencies
├── .env                    # Environment variables (not in repo)
├── .env.example            # Example environment configuration
├── public/
│   └── style.css          # Application styling
├── routes/
│   ├── client.js          # Client management routes
│   ├── staff.js           # Staff management routes
│   ├── service.js         # Service management routes
│   ├── appointment.js     # Appointment booking routes
│   └── inventory.js       # Inventory management routes
└── views/
    ├── index.ejs          # Main menu/homepage
    ├── client-form.ejs    # Client entry form
    ├── staff-form.ejs     # Staff entry form
    ├── service-form.ejs   # Service entry form
    ├── appointment.ejs    # Appointment booking form
    ├── inventory-form.ejs # Inventory entry form
    └── success.ejs        # Success confirmation page
```

## 🚀 Installation & Setup

### Prerequisites

- Node.js (v14 or higher)
- MySQL Server (v8.0 or higher)
- npm (Node Package Manager)

### Step 1: Clone or Download the Project

```bash
cd salon
```

### Step 2: Install Dependencies

```bash
npm install
```

### Step 3: Configure Environment Variables

Create a `.env` file in the root directory:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=salon
PORT=3000
```

### Step 4: Set Up Database

**Option A: Using MySQL Workbench (Recommended)**

1. Open MySQL Workbench and connect to your MySQL server
2. Create a new database:
   - Click on "Create a new schema" icon or go to `Database` → `Create Schema`
   - Name it `salon` and click `Apply`
3. Open and execute the schema file:
   - Go to `File` → `Open SQL Script`
   - Navigate to and open `01_schema.sql`
   - Click the lightning bolt icon (⚡) or press `Ctrl+Shift+Enter` to execute
4. Insert seed data:
   - Go to `File` → `Open SQL Script`
   - Navigate to and open `02_seed.sql`
   - Click the lightning bolt icon (⚡) to execute

**Option B: Using MySQL Command Line**

1. **Connect to MySQL:**
```bash
mysql -u root -p
```

2. **Create the Database:**
```sql
CREATE DATABASE salon;
USE salon;
```

3. **Run the Schema and Insert data:**
mysql workbench

### Step 5: Run the Application

```bash
npm start
```

The application will be available at `http://localhost:3000`

## 📊 Database Schema

### Tables

1. **Client**
   - Client_ID (PK, Auto Increment)
   - Name
   - Phone_Number
   - Birthday
   - Preferred_Service
   - Age

2. **Staff**
   - Staff_ID (PK, Auto Increment)
   - Manager_ID (FK to Staff)
   - Name
   - CNIC
   - Address
   - Age
   - Guardian_CNIC
   - Utility_Bill
   - Category (ENUM: All-rounder, Makeup, Hair, Spa, Helper)
   - Employment_Type (ENUM: Permanent, Helper)
   - Notice_Period

3. **Service**
   - Service_ID (PK, Auto Increment)
   - Name
   - Category
   - Price

4. **Appointment**
   - Appointment_ID (PK, Auto Increment)
   - Client_ID (FK to Client)
   - Staff_ID (FK to Staff)
   - Service_ID (FK to Service)
   - Date_Time
   - Status
   - Staff_Changed

5. **Inventory**
   - Item_ID (PK, Auto Increment)
   - Name
   - Category
   - Quantity
   - Minimum_Required
   - Supplier_Name
   - Last_Purchase_Date
   - Cost
   - Payment_Status

## 🔐 Security Features

- **Prepared Statements** - All database queries use parameterized statements to prevent SQL injection
- **Input Validation** - Server-side validation using express-validator
- **Environment Variables** - Sensitive configuration stored in .env file
- **Connection Pooling** - Efficient and secure database connection management

## 🎨 UI/UX Features

- **Modern Aesthetic Design** - Pink and purple gradient theme with glass-morphism effects
- **Smooth Animations** - Slide-in, bounce, and hover animations for enhanced user experience
- **Form Validation Feedback** - Real-time error messages with visual indicators
- **Responsive Layout** - Mobile-friendly design that adapts to all screen sizes
- **Success Confirmations** - Animated success page with confetti effects

## 📝 Usage Guide

### Adding a Client
1. Navigate to the homepage
2. Click "Add Client"
3. Fill in the required information (name, phone number, age)
4. Optionally add birthday and preferred service
5. Click "Add Client" button

### Adding Staff
1. Click "Add Staff" from the main menu
2. Enter Manager ID, name, CNIC, and address
3. Select category (All-rounder, Makeup, Hair, Spa, Helper)
4. Choose employment type (Permanent or Helper)
5. Submit the form

### Creating an Appointment
1. Select "Create Appointment"
2. Choose a client from the dropdown
3. Select available staff member
4. Pick the desired service
5. Confirm the booking

### Managing Services
1. Click "Add Service"
2. Enter service name and price
3. Submit to add to the service catalog

### Tracking Inventory
1. Select "Add Inventory"
2. Enter item name and quantity
3. Save to update inventory records

## 🐛 Troubleshooting

### Port Already in Use
```bash
# Kill the process on port 3000
Get-Process -Name node | Stop-Process -Force
npm start
```

### Database Connection Error
- Verify MySQL is running
- Check credentials in .env file
- Ensure database 'salon' exists

### Module Not Found
```bash
npm install
```

## 📦 Dependencies

```json
{
  "express": "^4.18.2",
  "ejs": "^3.1.9",
  "mysql2": "^3.6.5",
  "express-validator": "^7.0.1",
  "dotenv": "^16.3.1"
}
```

## 🚀 Deployment

For production deployment:
1. Set NODE_ENV to 'production'
2. Use environment-specific database credentials
3. Enable HTTPS
4. Implement rate limiting
5. Add logging middleware
6. Set up regular database backups

## 👨‍💻 Development

To run in development mode with auto-restart:
```bash
npm run dev
```

## 📄 License

This project is created for educational purposes as part of a database management coursework.

## 🤝 Contributing

This is an academic project. For suggestions or improvements, please contact the project maintainer.

## 📧 Support

For issues or questions, please refer to the project documentation or contact the development team.

---

