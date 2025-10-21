-- Staff Scheduling SQL Implementation

USE FITPAL;

-- Staff Tasks Table
CREATE TABLE staff_tasks (
    id BIGINT NOT NULL AUTO_INCREMENT,
    staff_id BIGINT NOT NULL,
    task_name VARCHAR(255) NOT NULL,
    task_description TEXT,
    start_date DATETIME NOT NULL,
    end_date DATETIME NOT NULL,
    status ENUM('PENDING', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED') DEFAULT 'PENDING',
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NULL ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    FOREIGN KEY (staff_id) REFERENCES users(id),
    INDEX idx_staff_id (staff_id),
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Insert sample staff members if they don't exist already
INSERT INTO users (email, password, role, full_name)
SELECT 'nurse1@fitvitalhub.com', '$2a$10$9ypULAOGGBMR5XHmPLEA8uNGP8S82BEAdS7r2kZ0ARD4uO8qYUFSa', 'STAFF', 'Jane Smith'
WHERE NOT EXISTS (SELECT * FROM users WHERE email = 'nurse1@fitvitalhub.com');

INSERT INTO users (email, password, role, full_name)
SELECT 'assistant1@fitvitalhub.com', '$2a$10$9ypULAOGGBMR5XHmPLEA8uNGP8S82BEAdS7r2kZ0ARD4uO8qYUFSa', 'STAFF', 'John Doe'
WHERE NOT EXISTS (SELECT * FROM users WHERE email = 'assistant1@fitvitalhub.com');

INSERT INTO users (email, password, role, full_name)
SELECT 'tech1@fitvitalhub.com', '$2a$10$9ypULAOGGBMR5XHmPLEA8uNGP8S82BEAdS7r2kZ0ARD4uO8qYUFSa', 'STAFF', 'Robert Johnson'
WHERE NOT EXISTS (SELECT * FROM users WHERE email = 'tech1@fitvitalhub.com');

INSERT INTO users (email, password, role, full_name)
SELECT 'reception1@fitvitalhub.com', '$2a$10$9ypULAOGGBMR5XHmPLEA8uNGP8S82BEAdS7r2kZ0ARD4uO8qYUFSa', 'STAFF', 'Emily Davis'
WHERE NOT EXISTS (SELECT * FROM users WHERE email = 'reception1@fitvitalhub.com');

-- Insert sample tasks
INSERT INTO staff_tasks (staff_id, task_name, task_description, start_date, end_date, status, notes)
VALUES
((SELECT id FROM users WHERE email = 'nurse1@fitvitalhub.com'),
'Patient Check-ups', 'Conduct routine check-ups for patients in Ward A',
'2025-10-20 09:00:00', '2025-10-20 13:00:00', 'PENDING', 'Priority for elderly patients');

INSERT INTO staff_tasks (staff_id, task_name, task_description, start_date, end_date, status, notes)
VALUES
((SELECT id FROM users WHERE email = 'assistant1@fitvitalhub.com'),
'Equipment Inventory', 'Complete inventory check of medical equipment',
'2025-10-19 14:00:00', '2025-10-19 17:00:00', 'IN_PROGRESS', 'Focus on respiratory devices');

INSERT INTO staff_tasks (staff_id, task_name, task_description, start_date, end_date, status, notes)
VALUES
((SELECT id FROM users WHERE email = 'tech1@fitvitalhub.com'),
'System Maintenance', 'Perform routine maintenance on database systems',
'2025-10-21 10:00:00', '2025-10-21 16:00:00', 'PENDING', 'Schedule downtime with administration');

INSERT INTO staff_tasks (staff_id, task_name, task_description, start_date, end_date, status, notes)
VALUES
((SELECT id FROM users WHERE email = 'reception1@fitvitalhub.com'),
'Update Patient Records', 'Update contact information for recent patients',
'2025-10-20 08:30:00', '2025-10-20 12:30:00', 'PENDING', 'Focus on patients from last month');

INSERT INTO staff_tasks (staff_id, task_name, task_description, start_date, end_date, status, notes)
VALUES
((SELECT id FROM users WHERE email = 'nurse1@fitvitalhub.com'),
'Training Session', 'Attend new protocol training session',
'2025-10-22 13:00:00', '2025-10-22 15:00:00', 'PENDING', 'Meeting Room B, bring documentation');
