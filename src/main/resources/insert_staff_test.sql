-- Insert Staff Members Script

USE FITPAL;

-- Insert test staff members if they don't exist
IF NOT EXISTS (SELECT * FROM users WHERE email = 'test_staff1@fitvitalhub.com')
BEGIN
    INSERT INTO users (email, password, role, full_name, is_verified)
    VALUES ('test_staff1@fitvitalhub.com',
            '$2a$10$9ypULAOGGBMR5XHmPLEA8uNGP8S82BEAdS7r2kZ0ARD4uO8qYUFSa',
            'STAFF',
            'Test Staff Member 1',
            1);
END
GO

IF NOT EXISTS (SELECT * FROM users WHERE email = 'test_staff2@fitvitalhub.com')
BEGIN
    INSERT INTO users (email, password, role, full_name, is_verified)
    VALUES ('test_staff2@fitvitalhub.com',
            '$2a$10$9ypULAOGGBMR5XHmPLEA8uNGP8S82BEAdS7r2kZ0ARD4uO8qYUFSa',
            'STAFF',
            'Test Staff Member 2',
            1);
END
GO
