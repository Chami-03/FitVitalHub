package com.fitvitalhub.services;

import com.fitvitalhub.entities.Appointment;
import com.fitvitalhub.entities.User;
import com.fitvitalhub.repositories.AppointmentRepository;
import com.fitvitalhub.repositories.UserRepository;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

/**
 * Service for generating system reports and analytics
 */
@Service
public class SystemReportService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private AppointmentRepository appointmentRepository;

    /**
     * Get historical user data for the requested period
     * @param period Time period (today, week, month, quarter, year)
     * @return Map containing labels and user count data series
     */
    public Map<String, Object> getUserHistoricalData(String period) {
        Map<String, Object> result = new HashMap<>();

        // Generate date labels based on the period
        List<String> labels = generateDateLabels(period);
        result.put("labels", labels);

        // In a real implementation, we would query the database for historical user counts
        // For this implementation, we're generating simulated data

        // Generate data for patients
        List<Integer> patientData = generateGrowingDataSeries(40, 52, labels.size());
        result.put("patients", patientData);

        // Generate data for doctors
        List<Integer> doctorData = generateGrowingDataSeries(8, 8, labels.size());
        result.put("doctors", doctorData);

        // Generate data for staff
        List<Integer> staffData = generateGrowingDataSeries(16, 18, labels.size());
        result.put("staff", staffData);

        return result;
    }

    /**
     * Get historical appointment data for the requested period
     * @param period Time period (today, week, month, quarter, year)
     * @return Map containing labels and appointment count data series
     */
    public Map<String, Object> getAppointmentHistoricalData(String period) {
        Map<String, Object> result = new HashMap<>();

        // Generate date labels based on the period
        List<String> labels = generateDateLabels(period);
        result.put("labels", labels);

        // Generate data for scheduled appointments
        List<Integer> scheduledData = generateRandomDataSeries(20, 30, labels.size());
        result.put("scheduled", scheduledData);

        // Generate data for completed appointments
        List<Integer> completedData = new ArrayList<>();
        for (int i = 0; i < scheduledData.size(); i++) {
            // Completion rate is 70-90% of scheduled
            int completed = (int) (scheduledData.get(i) * (0.7 + Math.random() * 0.2));
            completedData.add(completed);
        }
        result.put("completed", completedData);

        // Generate data for canceled appointments
        List<Integer> canceledData = new ArrayList<>();
        for (int i = 0; i < scheduledData.size(); i++) {
            // Cancellation rate is 5-15% of scheduled
            int canceled = (int) (scheduledData.get(i) * (0.05 + Math.random() * 0.1));
            canceledData.add(canceled);
        }
        result.put("canceled", canceledData);

        return result;
    }

    /**
     * Get hourly system usage data
     * @return Map containing labels and usage count data series
     */
    public Map<String, Object> getHourlyUsageData() {
        Map<String, Object> result = new HashMap<>();

        // Generate hourly labels (8AM to 5PM)
        List<String> labels = Arrays.asList("8AM", "9AM", "10AM", "11AM", "12PM", "1PM", "2PM", "3PM", "4PM", "5PM");
        result.put("labels", labels);

        // In a real implementation, we would query the database for actual usage data
        // For this implementation, we're generating simulated data with a peak at mid-morning
        List<Integer> values = Arrays.asList(12, 18, 37, 32, 26, 21, 28, 29, 31, 15);
        result.put("values", values);

        return result;
    }

    /**
     * Get count of active users today
     * @return Number of active users
     */
    public int getActiveUsersToday() {
        // In a real implementation, this would query a session or login tracking table
        // For this implementation, we're returning a simulated count

        // Calculate a realistic number based on total users (roughly 30-50% of total users)
        long totalUsers = userRepository.count();
        return (int) (totalUsers * (0.3 + Math.random() * 0.2));
    }

    /**
     * Get the peak usage time of the system
     * @return Peak usage time range
     */
    public String getPeakUsageTime() {
        // In a real implementation, this would analyze actual usage data
        // For this implementation, we're returning a fixed value matching the hourly usage data
        return "10-11 AM";
    }

    /**
     * Calculate growth rate for users compared to previous period
     * @param period Time period (today, week, month, quarter, year)
     * @param role User role (ALL, PATIENT, DOCTOR, STAFF)
     * @return Growth rate percentage
     */
    public double calculateGrowthRate(String period, String role) {
        // In a real implementation, this would compare current counts with previous period
        // For this implementation, we're generating realistic growth rates

        double baseRate;
        if ("ALL".equals(role)) {
            baseRate = 5.2; // Overall growth around 5.2%
        } else if ("PATIENT".equals(role)) {
            baseRate = 7.8; // Patient growth around 7.8%
        } else if ("DOCTOR".equals(role)) {
            baseRate = 0.0; // No doctor growth
        } else if ("STAFF".equals(role)) {
            baseRate = 2.5; // Staff growth around 2.5%
        } else {
            baseRate = 3.0; // Default growth rate
        }

        // Add some randomness to make it more realistic
        double randomFactor = -1.0 + Math.random() * 2.0; // Random value between -1.0 and 1.0
        return Math.round((baseRate + randomFactor) * 10) / 10.0; // Round to 1 decimal place
    }

    /**
     * Generate date labels based on period
     * @param period Time period (today, week, month, quarter, year)
     * @return List of formatted date labels
     */
    private List<String> generateDateLabels(String period) {
        List<String> labels = new ArrayList<>();
        LocalDate today = LocalDate.now();
        DateTimeFormatter formatter;
        int numberOfLabels;

        switch (period) {
            case "today":
                // For today, use hourly labels
                return Arrays.asList("8AM", "10AM", "12PM", "2PM", "4PM", "Now");
            case "month":
                formatter = DateTimeFormatter.ofPattern("MMM d");
                numberOfLabels = 30;
                break;
            case "quarter":
                formatter = DateTimeFormatter.ofPattern("MMM d");
                numberOfLabels = 12;
                break;
            case "year":
                formatter = DateTimeFormatter.ofPattern("MMM yyyy");
                numberOfLabels = 12;

                // For year, we'll do months instead of days
                for (int i = 11; i >= 0; i--) {
                    LocalDate date = today.minusMonths(i);
                    labels.add(date.format(formatter));
                }
                return labels;
            default: // week
                formatter = DateTimeFormatter.ofPattern("EEE, MMM d");
                numberOfLabels = 7;
                break;
        }

        // Generate labels for days
        if (!"year".equals(period)) {
            for (int i = numberOfLabels - 1; i >= 0; i--) {
                LocalDate date = today.minusDays(i);
                labels.add(date.format(formatter));
            }
        }

        return labels;
    }

    /**
     * Generate a random data series within a range
     * @param min Minimum value
     * @param max Maximum value
     * @param count Number of data points
     * @return List of random integers
     */
    private List<Integer> generateRandomDataSeries(int min, int max, int count) {
        List<Integer> data = new ArrayList<>(count);

        for (int i = 0; i < count; i++) {
            int value = min + (int) (Math.random() * (max - min + 1));
            data.add(value);
        }

        return data;
    }

    /**
     * Generate a data series that shows growth from startValue to endValue
     * @param startValue Starting value
     * @param endValue Ending value
     * @param count Number of data points
     * @return List of integers showing growth
     */
    private List<Integer> generateGrowingDataSeries(int startValue, int endValue, int count) {
        List<Integer> data = new ArrayList<>(count);

        for (int i = 0; i < count; i++) {
            // Calculate position along the growth curve (0.0 to 1.0)
            double position = (double) i / (count - 1);

            // Apply some randomness to the linear growth
            double randomFactor = 0.9 + Math.random() * 0.2; // Random value between 0.9 and 1.1

            // Calculate value with slight randomness
            int value = startValue + (int) (position * (endValue - startValue) * randomFactor);

            // Ensure we don't exceed the intended range
            value = Math.max(startValue, Math.min(endValue, value));

            data.add(value);
        }

        return data;
    }
}
