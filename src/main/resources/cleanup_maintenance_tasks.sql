-- SQL script to clean up duplicate maintenance tasks

-- Create a temporary table to store unique tasks
IF OBJECT_ID('tempdb..#UniqueTasks') IS NOT NULL
    DROP TABLE #UniqueTasks;

SELECT MIN(id) as id, name, description, status, assignee, target_date, progress
INTO #UniqueTasks
FROM maintenance_tasks
GROUP BY name, description, status, assignee, target_date, progress;

-- Delete all tasks from the main table
DELETE FROM maintenance_tasks;

-- Reset the identity column
DBCC CHECKIDENT ('maintenance_tasks', RESEED, 0);

-- Re-insert the unique tasks
INSERT INTO maintenance_tasks (name, description, status, assignee, target_date, progress, created_date, completed_date)
SELECT t.name, t.description, t.status, t.assignee, t.target_date, t.progress,
       GETDATE() as created_date,
       CASE WHEN t.status = 'Completed' THEN GETDATE() ELSE NULL END as completed_date
FROM #UniqueTasks t;

-- Drop the temporary table
DROP TABLE #UniqueTasks;

-- Confirm the cleanup
SELECT COUNT(*) as TotalTasks FROM maintenance_tasks;
