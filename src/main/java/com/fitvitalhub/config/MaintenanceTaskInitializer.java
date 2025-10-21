package com.fitvitalhub.config;

import com.fitvitalhub.entities.MaintenanceTask;
import com.fitvitalhub.repositories.MaintenanceTaskRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;

/**
 * Initializes sample maintenance tasks data on application startup
 */
@Component
public class MaintenanceTaskInitializer implements CommandLineRunner {

    @Autowired
    private MaintenanceTaskRepository maintenanceTaskRepository;

    @Override
    public void run(String... args) {
        // Get all existing task names to check for duplicates
        List<String> existingTaskNames = maintenanceTaskRepository.findAll().stream()
                .map(MaintenanceTask::getName)
                .collect(Collectors.toList());

        // Check if our sample task exists to prevent duplicates
        if (!existingTaskNames.contains("Database Performance Optimization")) {
            // Current date: October 19, 2025
            LocalDate currentDate = LocalDate.now();

            // Create sample maintenance tasks
            List<MaintenanceTask> tasks = Arrays.asList(
                createTask("Database Performance Optimization",
                        "Optimize database queries and indexes for improved system performance",
                        "In Progress", "System Admin",
                        currentDate.plusDays(6), 60),

                createTask("Security Updates Installation",
                        "Apply latest security patches to server and application",
                        "In Progress", "IT Security Team",
                        currentDate.plusDays(3), 45),

                createTask("Data Backup System Upgrade",
                        "Implement new automated backup system with improved recovery capabilities",
                        "Planned", "Database Team",
                        currentDate.plusDays(17), 0),

                createTask("User Interface Improvements",
                        "Enhance dashboard UI components for better user experience",
                        "Planned", "UI/UX Team",
                        currentDate.plusDays(11), 15),

                createTask("API Gateway Implementation",
                        "Set up API gateway for better service management and security",
                        "Delayed", "System Architecture Team",
                        currentDate.minusDays(9), 35),

                createTask("Report Generation Optimization",
                        "Improve PDF report generation speed and formatting",
                        "Completed", "Development Team",
                        currentDate.minusDays(4), 100)
            );

            // Save all tasks to the database
            maintenanceTaskRepository.saveAll(tasks);
        }
    }

    private MaintenanceTask createTask(String name, String description, String status,
                                      String assignee, LocalDate targetDate, int progress) {
        MaintenanceTask task = new MaintenanceTask();
        task.setName(name);
        task.setDescription(description);
        task.setStatus(status);
        task.setAssignee(assignee);
        task.setTargetDate(targetDate);
        task.setProgress(progress);

        // Set completed date if task is completed
        if ("Completed".equals(status)) {
            task.setCompletedDate(LocalDate.now().minusDays(1));
        }

        return task;
    }
}
