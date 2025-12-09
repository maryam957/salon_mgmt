-- Salon Management System Database Schema

CREATE DATABASE IF NOT EXISTS salon_db;
USE salon_db;

-- Client Table (UC-1: Register Customer)
CREATE TABLE IF NOT EXISTS Client (
    Client_ID INT AUTO_INCREMENT PRIMARY KEY,
    Name VARCHAR(100) NOT NULL,
    Phone_Number VARCHAR(15) NOT NULL UNIQUE,
    Birthday DATE,
    Preferred_Service VARCHAR(100),
    Age INT CHECK (Age > 0),
    Created_At TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Staff Table
CREATE TABLE IF NOT EXISTS Staff (
    Staff_ID INT AUTO_INCREMENT PRIMARY KEY,
    Manager_ID INT,
    Name VARCHAR(100) NOT NULL,
    CNIC VARCHAR(20) NOT NULL UNIQUE,
    Address TEXT NOT NULL,
    Age INT CHECK (Age >= 18),
    Guardian_CNIC VARCHAR(20),
    Utility_Bill VARCHAR(100),
    Category VARCHAR(50) NOT NULL,
    Employment_Type ENUM('Full-Time', 'Part-Time', 'Contract') NOT NULL,
    Notice_Period INT,
    Created_At TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Service Table
CREATE TABLE IF NOT EXISTS Service (
    Service_ID INT AUTO_INCREMENT PRIMARY KEY,
    Name VARCHAR(100) NOT NULL,
    Price DECIMAL(10, 2) NOT NULL CHECK (Price >= 0),
    Duration_Minutes INT DEFAULT 60,
    Created_At TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Appointment Table (UC-2: Book Appointment, UC-3: Cancel Appointment)
CREATE TABLE IF NOT EXISTS Appointment (
    Appointment_ID INT AUTO_INCREMENT PRIMARY KEY,
    Client_ID INT NOT NULL,
    Staff_ID INT NOT NULL,
    Service_ID INT NOT NULL,
    Date_Time DATETIME NOT NULL,
    Status ENUM('Scheduled', 'Ongoing', 'Completed', 'Cancelled') DEFAULT 'Scheduled',
    Staff_Changed BOOLEAN DEFAULT FALSE,
    Notes TEXT,
    Created_At TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    Updated_At TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (Client_ID) REFERENCES Client(Client_ID) ON DELETE CASCADE,
    FOREIGN KEY (Staff_ID) REFERENCES Staff(Staff_ID) ON DELETE CASCADE,
    FOREIGN KEY (Service_ID) REFERENCES Service(Service_ID) ON DELETE CASCADE
);

-- Bill Table (UC-4: Generate Bill)
CREATE TABLE IF NOT EXISTS Bill (
    Bill_ID INT AUTO_INCREMENT PRIMARY KEY,
    Appointment_ID INT NOT NULL,
    Client_ID INT NOT NULL,
    Total_Amount DECIMAL(10, 2) NOT NULL CHECK (Total_Amount >= 0),
    Payment_Method ENUM('Cash', 'Card', 'Online', 'Other') NOT NULL,
    Payment_Status ENUM('Pending', 'Paid', 'Refunded') DEFAULT 'Pending',
    Discount_Amount DECIMAL(10, 2) DEFAULT 0,
    Tax_Amount DECIMAL(10, 2) DEFAULT 0,
    Final_Amount DECIMAL(10, 2) NOT NULL,
    Bill_Date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (Appointment_ID) REFERENCES Appointment(Appointment_ID) ON DELETE CASCADE,
    FOREIGN KEY (Client_ID) REFERENCES Client(Client_ID) ON DELETE CASCADE
);

-- Inventory Table (UC-5: Update Inventory)
CREATE TABLE IF NOT EXISTS Inventory (
    Product_ID INT AUTO_INCREMENT PRIMARY KEY,
    Name VARCHAR(100) NOT NULL,
    Quantity INT NOT NULL CHECK (Quantity >= 0),
    Min_Quantity INT DEFAULT 10,
    Unit_Price DECIMAL(10, 2) DEFAULT 0,
    Last_Updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    Created_At TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Feedback Table (UC-7: Provide Feedback)
CREATE TABLE IF NOT EXISTS Feedback (
    Feedback_ID INT AUTO_INCREMENT PRIMARY KEY,
    Client_ID INT NOT NULL,
    Appointment_ID INT,
    Service_ID INT,
    Rating INT CHECK (Rating BETWEEN 1 AND 5),
    Comments TEXT,
    Feedback_Date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (Client_ID) REFERENCES Client(Client_ID) ON DELETE CASCADE,
    FOREIGN KEY (Appointment_ID) REFERENCES Appointment(Appointment_ID) ON DELETE SET NULL,
    FOREIGN KEY (Service_ID) REFERENCES Service(Service_ID) ON DELETE SET NULL
);

-- Indexes for better query performance
CREATE INDEX idx_appointment_date ON Appointment(Date_Time);
CREATE INDEX idx_appointment_status ON Appointment(Status);
CREATE INDEX idx_client_phone ON Client(Phone_Number);
CREATE INDEX idx_bill_date ON Bill(Bill_Date);
CREATE INDEX idx_feedback_rating ON Feedback(Rating);

-- Sample Data for Testing
INSERT INTO Client (Name, Phone_Number, Birthday, Preferred_Service, Age) VALUES
('John Doe', '1234567890', '1990-05-15', 'Haircut', 33),
('Jane Smith', '9876543210', '1985-08-22', 'Facial', 38),
('Alice Johnson', '5551234567', '1995-12-10', 'Manicure', 28);

INSERT INTO Staff (Manager_ID, Name, CNIC, Address, Age, Category, Employment_Type) VALUES
(1, 'Sarah Manager', '12345-6789012-3', '123 Main St', 35, 'Manager', 'Full-Time'),
(1, 'Mike Stylist', '23456-7890123-4', '456 Oak Ave', 28, 'Stylist', 'Full-Time'),
(1, 'Emma Beautician', '34567-8901234-5', '789 Pine Rd', 26, 'Beautician', 'Part-Time');

INSERT INTO Service (Name, Price, Duration_Minutes) VALUES
('Haircut', 500.00, 30),
('Hair Coloring', 2000.00, 90),
('Facial', 1500.00, 60),
('Manicure', 800.00, 45),
('Pedicure', 900.00, 50),
('Massage', 2500.00, 60);

INSERT INTO Inventory (Name, Quantity, Min_Quantity, Unit_Price) VALUES
('Shampoo', 50, 10, 150.00),
('Conditioner', 40, 10, 180.00),
('Hair Color', 30, 5, 500.00),
('Nail Polish', 100, 20, 50.00),
('Towels', 80, 15, 200.00);
