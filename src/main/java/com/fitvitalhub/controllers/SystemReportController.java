package com.fitvitalhub.controllers;

import com.fitvitalhub.entities.Appointment;
import com.fitvitalhub.entities.User;
import com.fitvitalhub.entities.MaintenanceTask;
import com.fitvitalhub.repositories.AppointmentRepository;
import com.fitvitalhub.repositories.UserRepository;
import com.fitvitalhub.repositories.MaintenanceTaskRepository;
import com.fitvitalhub.services.SystemReportService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;

/**
 * Controller for system reports and statistics
 * Provides endpoints for administrators to view various system metrics
 */
@RestController
@RequestMapping("/api/system-reports")
@PreAuthorize("hasRole('ADMIN')")
public class SystemReportController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private AppointmentRepository appointmentRepository;

    @Autowired
    private MaintenanceTaskRepository maintenanceTaskRepository;

    @Autowired
    private SystemReportService systemReportService;

    /**
     * Get user statistics
     * @param period Time period for the report (today, week, month, quarter, year)
     * @return User statistics including counts and growth rates
     */
    @GetMapping("/users")
    public ResponseEntity<Map<String, Object>> getUserStatistics(
            @RequestParam(defaultValue = "week") String period) {

        Map<String, Object> response = new HashMap<>();

        // Get user counts by role
        long totalUsers = userRepository.count();
        long patients = userRepository.countByRole(User.Role.PATIENT);
        long doctors = userRepository.countByRole(User.Role.DOCTOR);
        long staff = userRepository.countByRole(User.Role.STAFF);

        // Get historical data for the requested period
        Map<String, Object> historicalData = systemReportService.getUserHistoricalData(period);

        // Calculate growth rates compared to previous period
        double growthRate = systemReportService.calculateGrowthRate(period, "ALL");
        double patientGrowthRate = systemReportService.calculateGrowthRate(period, "PATIENT");
        double doctorGrowthRate = systemReportService.calculateGrowthRate(period, "DOCTOR");
        double staffGrowthRate = systemReportService.calculateGrowthRate(period, "STAFF");

        // Build response
        response.put("totalUsers", totalUsers);
        response.put("patients", patients);
        response.put("doctors", doctors);
        response.put("staff", staff);
        response.put("growthRate", growthRate);
        response.put("patientGrowthRate", patientGrowthRate);
        response.put("doctorGrowthRate", doctorGrowthRate);
        response.put("staffGrowthRate", staffGrowthRate);
        response.put("historicalData", historicalData);

        return ResponseEntity.ok(response);
    }

    /**
     * Get appointment statistics
     * @param period Time period for the report (today, week, month, quarter, year)
     * @return Appointment statistics including counts and completion rates
     */
    @GetMapping("/appointments")
    public ResponseEntity<Map<String, Object>> getAppointmentStatistics(
            @RequestParam(defaultValue = "week") String period) {

        Map<String, Object> response = new HashMap<>();

        // Get appointment counts by status
        long total = appointmentRepository.count();
        long completed = appointmentRepository.countByStatus("COMPLETED");
        long canceled = appointmentRepository.countByStatus("CANCELED");

        // Calculate completion rate
        double completionRate = (total > 0) ? (completed * 100.0 / total) : 0;
        completionRate = Math.round(completionRate * 10) / 10.0; // Round to 1 decimal place

        // Get historical data for the requested period
        Map<String, Object> historicalData = systemReportService.getAppointmentHistoricalData(period);

        // Build response
        response.put("total", total);
        response.put("completed", completed);
        response.put("canceled", canceled);
        response.put("completionRate", completionRate);
        response.put("historicalData", historicalData);

        return ResponseEntity.ok(response);
    }

    /**
     * Get system utilization statistics
     * @param period Time period for the report (today, week, month, quarter, year)
     * @return Utilization statistics including active users and peak usage
     */
    @GetMapping("/utilization")
    public ResponseEntity<Map<String, Object>> getSystemUtilization(
            @RequestParam(defaultValue = "week") String period) {

        Map<String, Object> response = new HashMap<>();

        // Get active users count for today
        int activeUsers = systemReportService.getActiveUsersToday();

        // Get peak usage time
        String peakTime = systemReportService.getPeakUsageTime();

        // Get hourly usage data
        Map<String, Object> hourlyUsage = systemReportService.getHourlyUsageData();

        // Build response
        response.put("activeUsers", activeUsers);
        response.put("peakTime", peakTime);
        response.put("hourlyUsage", hourlyUsage);

        return ResponseEntity.ok(response);
    }

    /**
     * Get maintenance task information
     * @return Maintenance tasks statistics and details
     */
    @GetMapping("/maintenance")
    public ResponseEntity<Map<String, Object>> getMaintenanceData() {

        Map<String, Object> response = new HashMap<>();

        // Get maintenance tasks
        List<MaintenanceTask> allTasks = maintenanceTaskRepository.findAll();

        // Count tasks by status
        long totalTasks = allTasks.size();
        long inProgress = allTasks.stream()
                .filter(task -> "In Progress".equals(task.getStatus()))
                .count();

        // Calculate system uptime (this would normally come from a monitoring system)
        String uptime = "99.8%"; // Placeholder

        // Format tasks for response
        List<Map<String, Object>> formattedTasks = new ArrayList<>();
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("MMM d, yyyy");

        for (MaintenanceTask task : allTasks) {
            Map<String, Object> taskMap = new HashMap<>();
            taskMap.put("name", task.getName());
            taskMap.put("status", task.getStatus());
            taskMap.put("assignee", task.getAssignee());
            taskMap.put("targetDate", task.getTargetDate().format(formatter));
            taskMap.put("progress", task.getProgress());

            formattedTasks.add(taskMap);
        }

        // Build response
        response.put("totalTasks", totalTasks);
        response.put("inProgress", inProgress);
        response.put("uptime", uptime);
        response.put("tasks", formattedTasks);

        return ResponseEntity.ok(response);
    }
}
