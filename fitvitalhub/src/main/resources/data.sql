CREATE DATABASE IF NOT EXISTS FITPAL;
USE FITPAL;

-- Users Table (with roles: Patient, Doctor, Dietitian, Admin, Staff)
CREATE TABLE users (
                       id BIGINT NOT NULL AUTO_INCREMENT,
                       email VARCHAR(255) NOT NULL UNIQUE,
                       password VARCHAR(255) NOT NULL,  -- Hashed
                       role ENUM('PATIENT', 'DOCTOR', 'DIETITIAN', 'ADMIN', 'STAFF') NOT NULL,
                       full_name VARCHAR(255),
                       created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                       PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Appointments Table
CREATE TABLE appointments (
                              id BIGINT NOT NULL AUTO_INCREMENT,
                              patient_id BIGINT NOT NULL,
                              doctor_id BIGINT NOT NULL,
                              appointment_date DATETIME NOT NULL,
                              status ENUM('PENDING', 'CONFIRMED', 'CANCELLED') DEFAULT 'PENDING',
                              PRIMARY KEY (id),
                              FOREIGN KEY (patient_id) REFERENCES users(id),
                              FOREIGN KEY (doctor_id) REFERENCES users(id),
                              INDEX idx_appointment_date (appointment_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Diet Plans Table
CREATE TABLE diet_plans (
                            id BIGINT NOT NULL AUTO_INCREMENT,
                            dietitian_id BIGINT NOT NULL,
                            patient_id BIGINT NOT NULL,
                            plan_details TEXT NOT NULL,
                            assigned_date DATE NOT NULL,
                            feedback TEXT,
                            PRIMARY KEY (id),
                            FOREIGN KEY (dietitian_id) REFERENCES users(id),
                            FOREIGN KEY (patient_id) REFERENCES users(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Health Reports Table
CREATE TABLE health_reports (
                                id BIGINT NOT NULL AUTO_INCREMENT,
                                doctor_id BIGINT NOT NULL,
                                patient_id BIGINT NOT NULL,
                                appointment_id BIGINT NOT NULL,
                                report_type VARCHAR(100),
                                file_path VARCHAR(255) NOT NULL,  -- e.g., path to PDF/image
                                upload_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                                PRIMARY KEY (id),
                                FOREIGN KEY (doctor_id) REFERENCES users(id),
                                FOREIGN KEY (patient_id) REFERENCES users(id),
                                FOREIGN KEY (appointment_id) REFERENCES appointments(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Feedback Table
CREATE TABLE feedback (
                          id BIGINT NOT NULL AUTO_INCREMENT,
                          user_id BIGINT NOT NULL,
                          rating INT CHECK (rating BETWEEN 1 AND 5),
                          comments TEXT,
                          submitted_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                          PRIMARY KEY (id),
                          FOREIGN KEY (user_id) REFERENCES users(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Progress Logs Table (for tracking weight/diet progress)
CREATE TABLE progress_logs (
                               id BIGINT NOT NULL AUTO_INCREMENT,
                               patient_id BIGINT NOT NULL,
                               log_date DATE NOT NULL,
                               weight DECIMAL(5,2),
                               notes TEXT,
                               PRIMARY KEY (id),
                               FOREIGN KEY (patient_id) REFERENCES users(id),
                               INDEX idx_log_date (log_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Exercises Table (as mentioned)
CREATE TABLE exercises (
                           id BIGINT NOT NULL AUTO_INCREMENT,
                           name VARCHAR(255) NOT NULL,
                           description TEXT,
                           PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Workouts Table (as mentioned)
CREATE TABLE workouts (
                          id BIGINT NOT NULL AUTO_INCREMENT,
                          patient_id BIGINT NOT NULL,
                          workout_date DATE NOT NULL,
                          details TEXT,
                          PRIMARY KEY (id),
                          FOREIGN KEY (patient_id) REFERENCES users(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Meals Table (as mentioned, for diet plans)
CREATE TABLE meals (
                       id BIGINT NOT NULL AUTO_INCREMENT,
                       diet_plan_id BIGINT NOT NULL,
                       meal_type ENUM('BREAKFAST', 'LUNCH', 'DINNER', 'SNACK'),
                       description TEXT,
                       PRIMARY KEY (id),
                       FOREIGN KEY (diet_plan_id) REFERENCES diet_plans(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Workout Exercises Junction Table (as mentioned)
CREATE TABLE workout_exercises (
                                   workout_id BIGINT NOT NULL,
                                   exercise_id BIGINT NOT NULL,
                                   sets INT,
                                   reps INT,
                                   PRIMARY KEY (workout_id, exercise_id),
                                   FOREIGN KEY (workout_id) REFERENCES workouts(id),
                                   FOREIGN KEY (exercise_id) REFERENCES exercises(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Insert test users with BCrypt-encoded passwords
-- Default password for all test accounts is 'password123'
INSERT INTO users (email, password, role, full_name, created_at) VALUES
('admin@fitvitalhub.com', '$2a$10$fJ3jTj4yh2Y3USYmSgQRy.59OBE8DmSlGx6LxD1.ou92jsMDTkMza', 'ADMIN', 'Admin User', CURRENT_TIMESTAMP),
('doctor@fitvitalhub.com', '$2a$10$fJ3jTj4yh2Y3USYmSgQRy.59OBE8DmSlGx6LxD1.ou92jsMDTkMza', 'DOCTOR', 'Dr. John Smith', CURRENT_TIMESTAMP),
('patient@fitvitalhub.com', '$2a$10$fJ3jTj4yh2Y3USYmSgQRy.59OBE8DmSlGx6LxD1.ou92jsMDTkMza', 'PATIENT', 'Jane Doe', CURRENT_TIMESTAMP),
('dietitian@fitvitalhub.com', '$2a$10$fJ3jTj4yh2Y3USYmSgQRy.59OBE8DmSlGx6LxD1.ou92jsMDTkMza', 'DIETITIAN', 'Mary Johnson', CURRENT_TIMESTAMP),
('staff@fitvitalhub.com', '$2a$10$fJ3jTj4yh2Y3USYmSgQRy.59OBE8DmSlGx6LxD1.ou92jsMDTkMza', 'STAFF', 'Staff Member', CURRENT_TIMESTAMP);
