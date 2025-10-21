-- Maintenance Tasks table for system maintenance tracking
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[maintenance_tasks]') AND type in (N'U'))
BEGIN
    CREATE TABLE maintenance_tasks (
        id BIGINT IDENTITY(1,1) NOT NULL,
        name VARCHAR(255) NOT NULL,
        description TEXT,
        status VARCHAR(50) NOT NULL CHECK (status IN ('Planned', 'In Progress', 'Completed', 'Delayed')),
        assignee VARCHAR(255) NOT NULL,
        target_date DATE NOT NULL,
        progress INT NOT NULL DEFAULT 0 CHECK (progress >= 0 AND progress <= 100),
        created_date DATE DEFAULT GETDATE(),
        completed_date DATE,
        PRIMARY KEY (id)
    );
END
GO

-- Insert sample maintenance tasks (current date: October 19, 2025)
INSERT INTO maintenance_tasks (name, description, status, assignee, target_date, progress)
VALUES
    ('Database Performance Optimization', 'Optimize database queries and indexes for improved system performance', 'In Progress', 'System Admin', '2025-10-25', 60),
    ('Security Updates Installation', 'Apply latest security patches to server and application', 'In Progress', 'IT Security Team', '2025-10-22', 45),
    ('Data Backup System Upgrade', 'Implement new automated backup system with improved recovery capabilities', 'Planned', 'Database Team', '2025-11-05', 0),
    ('User Interface Improvements', 'Enhance dashboard UI components for better user experience', 'Planned', 'UI/UX Team', '2025-10-30', 15),
    ('API Gateway Implementation', 'Set up API gateway for better service management and security', 'Delayed', 'System Architecture Team', '2025-10-10', 35),
    ('Report Generation Optimization', 'Improve PDF report generation speed and formatting', 'Completed', 'Development Team', '2025-10-15', 100);
GO
