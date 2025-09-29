-- SQL Server schema definition
-- Check if database exists and create if it doesn't
IF NOT EXISTS (SELECT * FROM sys.databases WHERE name = 'FITPAL')
BEGIN
    CREATE DATABASE FITPAL;
END
GO

USE FITPAL;
GO

-- Users table
CREATE TABLE users (
    id BIGINT IDENTITY(1,1) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL CHECK (role IN ('PATIENT', 'DOCTOR', 'DIETITIAN', 'ADMIN', 'STAFF')),
    full_name VARCHAR(255),
    created_at DATETIME DEFAULT GETDATE(),
    updated_at DATETIME,
    verification_token VARCHAR(255),
    is_verified BIT DEFAULT 0,
    PRIMARY KEY (id)
);
GO

-- (Add all other CREATE TABLE statements as needed)
