-- ==========================================
-- 2. DATA INSERTION (ORDER CORRECTED)
-- ==========================================

-- 1. Owners must exist first
INSERT INTO Owner (Name) VALUES 
('Sarah Johnson'),
('Michael Chen');

-- 2. Managers must exist (linked to Owners)
INSERT INTO Manager (Owner_ID, Name, Role) VALUES 
(1, 'Emily Davis', 'Receptionist'),
(1, 'Robert Brown', 'Inventory Handler'),
(2, 'Lisa Wang', 'Receptionist');

-- 3. Staff must exist (linked to Managers)
-- Note: Duplicate Staff entry removed to prevent Unique CNIC violation
INSERT INTO Staff (Manager_ID, Name, CNIC, Address, Age, Guardian_CNIC, Utility_Bill, Category, Employment_Type, Notice_Period) VALUES 
(1, 'Maria Garcia', '12345-6789012-3', '123 Main St, Cityville', 25, '12345-6789012-0', 'electricity_bill_maria.pdf', 'Hair', 'Permanent', 30),
(1, 'James Wilson', '12345-6789012-4', '456 Oak Ave, Townsville', 22, '12345-6789012-1', 'water_bill_james.pdf', 'Makeup', 'Permanent', 30),
(2, 'Sarah Chen', '12345-6789012-5', '789 Pine Rd, Villageton', 28, '12345-6789012-2', 'gas_bill_sarah.pdf', 'All-rounder', 'Permanent', 45),
(1, 'Michael Brown', '12345-6789012-6', '321 Elm St, Cityville', 19, '12345-6789012-3', 'electricity_bill_michael.pdf', 'Helper', 'Helper', 30),
(2, 'Jennifer Lopez', '12345-6789012-7', '654 Maple Dr, Townsville', 26, '12345-6789012-4', 'water_bill_jennifer.pdf', 'Spa', 'Permanent', 30),
(1, 'Thomas Kim', '12345-6789012-8', '987 Cedar Ln, Villageton', 24, '12345-6789012-5', 'gas_bill_thomas.pdf', 'Hair', 'Permanent', 45),
(2, 'Patricia Smith', '12345-6789012-9', '147 Birch St, Cityville', 21, '12345-6789012-6', 'electricity_bill_patricia.pdf', 'Makeup', 'Permanent', 30),
(1, 'Richard Jones', '12345-6789013-0', '258 Walnut Ave, Townsville', 27, '12345-6789012-7', 'water_bill_richard.pdf', 'Spa', 'Permanent', 30),
(2, 'Nancy Davis', '12345-6789013-1', '369 Spruce Rd, Villageton', 23, '12345-6789012-8', 'gas_bill_nancy.pdf', 'All-rounder', 'Permanent', 45),
(1, 'Charles White', '12345-6789013-2', '741 Oakwood Dr, Cityville', 20, '12345-6789012-9', 'electricity_bill_charles.pdf', 'Helper', 'Helper', 30),
(2, 'Karen Taylor', '12345-6789013-3', '852 Pinecrest Ln, Townsville', 29, '12345-6789013-0', 'water_bill_karen.pdf', 'Hair', 'Permanent', 30),
(1, 'Steven Martin', '12345-6789013-4', '963 Elmwood St, Villageton', 26, '12345-6789013-1', 'gas_bill_steven.pdf', 'Makeup', 'Permanent', 45);

-- 4. Independent Tables (Client, Service, Inventory)
INSERT INTO Client (Name, Phone_Number, Birthday, Preferred_Service, Age) VALUES 
('Jessica Wilson', '555-0101', '1990-05-15', 'Hair Coloring', 33),
('David Miller', '555-0102', '1985-08-22', 'Haircut', 38),
('Amanda Garcia', '555-0103', '1992-12-10', 'Facial', 31),
('Christopher Lee', '555-0104', '1988-03-17', 'Beard Trim', 35),
('Sophia Martinez', '555-0105', '1995-07-08', 'Makeup', 28),
('Daniel Thompson', '555-0106', '1982-11-25', 'Hair Spa', 41),
('Olivia Anderson', '555-0107', '1993-09-14', 'Manicure', 30),
('James Rodriguez', '555-0108', '1987-01-30', 'Pedicure', 36),
('Emma Taylor', '555-0109', '1991-06-19', 'Hair Treatment', 32),
('Matthew Harris', '555-0110', '1984-04-05', 'Haircut', 39),
('Isabella Clark', '555-0111', '1994-02-28', 'Bridal Makeup', 29),
('Andrew Lewis', '555-0112', '1989-10-12', 'Hair Styling', 34),
('Mia Walker', '555-0113', '1996-08-07', 'Nail Art', 27),
('William Hall', '555-0114', '1983-07-23', 'Head Massage', 40),
('Charlotte Young', '555-0115', '1997-03-15', 'Eyebrow Shaping', 26);

INSERT INTO Service (Name, Category, Price) VALUES 
('Classic Haircut', 'Hair', 25.00),
('Premium Haircut', 'Hair', 40.00),
('Hair Coloring', 'Hair', 80.00),
('Hair Treatment', 'Hair', 60.00),
('Blow Dry', 'Hair', 30.00),
('Basic Facial', 'Spa', 50.00),
('Deluxe Facial', 'Spa', 85.00),
('Full Body Massage', 'Spa', 120.00),
('Head Massage', 'Spa', 35.00),
('Bridal Makeup', 'Makeup', 150.00),
('Evening Makeup', 'Makeup', 65.00),
('Basic Manicure', 'Nail', 25.00),
('Gel Manicure', 'Nail', 45.00),
('Pedicure', 'Nail', 35.00),
('Eyebrow Shaping', 'Beauty', 20.00);

INSERT INTO Inventory (Name, Category, Quantity, Minimum_Required, Supplier_Name, Last_Purchase_Date, Cost, Payment_Status) VALUES 
('Shampoo 500ml', 'Hair', 25, 10, 'Beauty Supplies Co.', '2024-01-15', 8.50, 'Paid'),
('Conditioner 500ml', 'Hair', 18, 8, 'Beauty Supplies Co.', '2024-01-15', 9.25, 'Paid'),
('Hair Color Dark Brown', 'Hair', 12, 5, 'Color Experts Ltd.', '2024-01-10', 12.75, 'Paid'),
('Hair Color Blonde', 'Hair', 8, 4, 'Color Experts Ltd.', '2024-01-10', 14.50, 'Paid'),
('Foundation Medium', 'Makeup', 15, 6, 'Makeup World Inc.', '2024-01-20', 18.00, 'Pending'),
('Lipstick Red', 'Makeup', 22, 8, 'Makeup World Inc.', '2024-01-20', 9.75, 'Pending'),
('Nail Polish Clear', 'Nail', 30, 12, 'Nail Beauty Corp.', '2024-01-18', 4.50, 'Paid'),
('Nail Polish Red', 'Nail', 25, 10, 'Nail Beauty Corp.', '2024-01-18', 4.50, 'Paid'),
('Facial Cream', 'Spa', 14, 6, 'Spa Essentials', '2024-01-12', 22.00, 'Paid'),
('Massage Oil', 'Spa', 20, 8, 'Spa Essentials', '2024-01-12', 15.50, 'Paid'),
('Hair Spray', 'Hair', 16, 7, 'Beauty Supplies Co.', '2024-01-15', 7.80, 'Paid'),
('Mascara Black', 'Makeup', 18, 8, 'Makeup World Inc.', '2024-01-20', 11.25, 'Pending'),
('Nail File Pack', 'Nail', 40, 15, 'Nail Beauty Corp.', '2024-01-18', 3.25, 'Paid'),
('Cotton Pads', 'Spa', 50, 20, 'Spa Essentials', '2024-01-12', 5.00, 'Paid'),
('Disposable Gloves', 'Spa', 100, 30, 'Medical Supplies Ltd.', '2024-01-25', 8.00, 'Pending');

-- 5. Junction Tables & Dependencies (Product, Restock, Service_Inv, Appointment, Leave, Payment)

INSERT INTO Restock_Inventory (Staff_ID, Item_ID) VALUES 
(1, 1), (1, 2), (2, 5), (2, 6), (3, 3), 
(3, 4), (4, 7), (4, 8), (5, 9), (5, 10),
(6, 11), (7, 12), (8, 13), (9, 14), (10, 15);

INSERT INTO Product (Inventory_ID, Name, Price, Stock_Quantity) VALUES 
(1, 'Professional Shampoo', 15.00, 50),
(2, 'Moisturizing Conditioner', 18.00, 45),
(3, 'Permanent Hair Color - Dark Brown', 25.00, 30),
(4, 'Permanent Hair Color - Blonde', 28.00, 25),
(5, 'Liquid Foundation - Medium', 35.00, 40),
(6, 'Matte Lipstick - Classic Red', 22.00, 35),
(7, 'Clear Top Coat', 12.00, 60),
(8, 'Nail Polish - Ruby Red', 12.00, 55),
(9, 'Anti-Aging Facial Cream', 45.00, 30),
(10, 'Aromatherapy Massage Oil', 28.00, 40),
(11, 'Strong Hold Hair Spray', 16.00, 35),
(12, 'Volume Mascara - Black', 20.00, 45);

INSERT INTO Service_Inventory (Service_ID, Item_ID, Quantity_Used) VALUES 
(1, 1, 2), (1, 2, 1), (2, 1, 3), (2, 2, 2), (2, 11, 1),
(3, 3, 1), (3, 1, 2), (4, 1, 2), (4, 2, 2), (4, 11, 1),
(5, 1, 1), (5, 2, 1), (6, 9, 1), (6, 14, 3), (7, 9, 2),
(7, 14, 5), (8, 10, 3), (8, 14, 2), (9, 10, 1), (10, 5, 1),
(10, 6, 1), (10, 12, 1), (11, 5, 1), (11, 6, 1), (12, 7, 1),
(12, 13, 1), (13, 7, 1), (13, 8, 1), (13, 13, 1), (14, 7, 1),
(14, 13, 1), (15, 14, 2);

INSERT INTO Appointment (Client_ID, Staff_ID, Service_ID, Date_Time, Status, Staff_Changed) VALUES 
(1, 1, 3, '2024-02-01 10:00:00', 'Completed', FALSE),
(2, 1, 1, '2024-02-01 11:30:00', 'Completed', FALSE),
(3, 5, 6, '2024-02-01 14:00:00', 'Completed', FALSE),
(4, 1, 1, '2024-02-02 09:00:00', 'Completed', TRUE),
(5, 2, 10, '2024-02-02 13:00:00', 'Completed', FALSE),
(6, 3, 4, '2024-02-02 15:30:00', 'Completed', FALSE),
(7, 8, 12, '2024-02-03 10:30:00', 'Completed', FALSE),
(8, 8, 14, '2024-02-03 12:00:00', 'Completed', FALSE),
(9, 1, 5, '2024-02-03 14:00:00', 'Completed', FALSE),
(10, 1, 2, '2024-02-04 11:00:00', 'Ongoing', FALSE),
(11, 2, 10, '2024-02-04 15:00:00', 'Ongoing', FALSE),
(12, 3, 3, '2024-02-05 10:00:00', 'Cancelled', FALSE),
(13, 7, 13, '2024-02-05 13:30:00', 'Completed', FALSE),
(14, 5, 8, '2024-02-05 16:00:00', 'Completed', FALSE),
(15, 9, 15, '2024-02-06 09:30:00', 'Completed', FALSE);

INSERT INTO Leave_Record (Staff_ID, Start_Date, End_Date, Reason) VALUES 
(1, '2024-01-15', '2024-01-17', 'Family emergency'),
(3, '2024-01-20', '2024-01-22', 'Medical appointment'),
(5, '2024-02-10', '2024-02-12', 'Vacation'),
(2, '2024-01-25', '2024-01-26', 'Personal reasons'),
(7, '2024-02-05', '2024-02-07', 'Sick leave'),
(4, '2024-01-30', '2024-01-30', 'Doctor appointment'),
(8, '2024-02-15', '2024-02-16', 'Family event'),
(6, '2024-02-20', '2024-02-21', 'Wedding ceremony');

INSERT INTO Payment (Manager_ID, Supplier_Name, Total_Amount, Paid_Amount, Pending_Amount, Payment_Date) VALUES 
(2, 'Beauty Supplies Co.', 350.00, 350.00, 0.00, '2024-01-16'),
(2, 'Color Experts Ltd.', 280.50, 200.00, 80.50, '2024-01-12'),
(2, 'Makeup World Inc.', 420.75, 300.00, 120.75, '2024-01-22'),
(2, 'Nail Beauty Corp.', 185.25, 185.25, 0.00, '2024-01-19'),
(2, 'Spa Essentials', 315.80, 315.80, 0.00, '2024-01-13'),
(3, 'Medical Supplies Ltd.', 120.00, 80.00, 40.00, '2024-01-26'),
(2, 'Beauty Supplies Co.', 275.40, 275.40, 0.00, '2024-02-01'),
(2, 'Color Experts Ltd.', 190.00, 100.00, 90.00, '2024-02-05'),
(3, 'Makeup World Inc.', 330.25, 200.00, 130.25, '2024-02-08'),
(2, 'Nail Beauty Corp.', 155.60, 155.60, 0.00, '2024-02-10');