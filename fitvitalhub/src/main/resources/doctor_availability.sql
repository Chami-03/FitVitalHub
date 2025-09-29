-- Doctor Availability Table for SQL Server
-- This table stores both single (specific date) and recurring weekly availability for Doctors.
-- Integrates with 'users' table where doctors are users with role 'DOCTOR'
CREATE TABLE doctor_availability (
    id BIGINT IDENTITY(1,1) NOT NULL,
    doctor_id BIGINT NOT NULL,  -- FK to users(id), doctors are users with DOCTOR role
    type VARCHAR(10) NOT NULL CHECK (type IN ('SINGLE', 'RECURRING')),  -- Distinguishes single slots vs. recurring weekly
    day_of_week VARCHAR(10) NULL CHECK (day_of_week IS NULL OR day_of_week IN ('MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY')),  -- For recurring only
    start_date DATE NULL,  -- For single slots (required if type='SINGLE')
    end_date DATE NULL,    -- For single slots (optional; defaults to start_date if same-day)
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    notes VARCHAR(500) NULL,  -- Optional notes field from UI
    is_available BIT DEFAULT 1,  -- Flag to temporarily disable slots without deleting
    created_at DATETIME DEFAULT GETDATE(),
    updated_at DATETIME DEFAULT GETDATE(),
    PRIMARY KEY (id),
    FOREIGN KEY (doctor_id) REFERENCES users(id) ON DELETE CASCADE,  -- Cascade delete if user is removed
    CONSTRAINT check_time CHECK (start_time < end_time),  -- Ensure start time before end time
    CONSTRAINT check_single_type CHECK (
        (type = 'SINGLE' AND start_date IS NOT NULL AND day_of_week IS NULL) OR  -- Single requires dates, no day_of_week
        (type = 'RECURRING' AND day_of_week IS NOT NULL AND start_date IS NULL AND end_date IS NULL)  -- Recurring requires day_of_week, no dates
        ),
    CONSTRAINT check_end_date CHECK (end_date IS NULL OR end_date >= start_date)  -- End date must be after or equal to start date for multi-day single slots
);
GO  -- End batch for CREATE TABLE

-- Create index for faster lookups (e.g., querying availability by doctor and date/day)
CREATE INDEX idx_doctor_availability ON doctor_availability (doctor_id, type, day_of_week, start_date);
GO  -- End batch for CREATE INDEX

-- Add a trigger to update the updated_at timestamp when a record is modified
CREATE TRIGGER trg_doctor_availability_update
    ON doctor_availability
    AFTER UPDATE
    AS
BEGIN
    UPDATE doctor_availability
    SET updated_at = GETDATE()
    FROM doctor_availability d
    INNER JOIN inserted i ON d.id = i.id;
END;
GO  -- End batch for CREATE TRIGGER

-- Comments/Notes:
-- - type: 'SINGLE' for one-off slots on specific dates (e.g., UI's "Add Single Availability Slot").
-- - type: 'RECURRING' for weekly repeating slots (e.g., UI's "Add Recurring Weekly Availability").
-- - day_of_week: The day of the week for recurring availability.
-- - start_date, end_date: Specific dates for single slots (end_date optional for single-day; can span multiple days if needed).
-- - start_time, end_time: The time range for availability.
-- - notes: For any additional details (e.g., "Special service offered").
-- - is_available: Flag to temporarily disable availability slots without deleting them.
-- This design matches the UI screenshot, allowing both single date-based slots and weekly recurring ones.
-- Integrate with your backend (e.g., Java Spring Boot) to query this table when assigning guides to trips or browsing availability.
GO

-- Sample Insert Queries for Testing (run this in a separate execution if needed)
-- Example: Add a single availability slot for a doctor (ID 1) on a specific date
INSERT INTO doctor_availability (doctor_id, type, start_date, end_date, start_time, end_time, notes, is_available)
VALUES (1, 'SINGLE', '2023-10-02', '2023-10-02', '12:00:00', '18:00:00', 'Available for consultations', 1);

-- Example: Add a recurring weekly slot for a doctor (ID 1) on Mondays
INSERT INTO doctor_availability (doctor_id, type, day_of_week, start_time, end_time, notes, is_available)
VALUES (1, 'RECURRING', 'MONDAY', '09:00:00', '17:00:00', 'Regular weekly shift', 1);

-- Example Query: Check availability for a doctor on a specific date (for single) or day (for recurring)
SELECT * FROM doctor_availability
WHERE doctor_id = 1
  AND is_available = 1
  AND (
    (type = 'SINGLE' AND '2023-10-02' BETWEEN start_date AND ISNULL(end_date, start_date))  -- Handles single-day or multi-day
        OR (type = 'RECURRING' AND day_of_week = DATENAME(WEEKDAY, '2023-10-02'))  -- Maps date to day_of_week for recurring
    )
  AND '14:00:00' BETWEEN start_time AND end_time;  -- Check if a specific time falls within the slot
GO