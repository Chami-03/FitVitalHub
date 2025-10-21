package com.fitvitalhub.services;

import com.fitvitalhub.entities.HealthReport;
import com.fitvitalhub.entities.User;
import com.fitvitalhub.repositories.HealthReportRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class ReportService {
    @Autowired
    private HealthReportRepository repository;

    public HealthReport uploadReport(HealthReport report) {
        return repository.save(report);
    }

    public List<HealthReport> getReportsByPatient(User patient) {
        // Use the revised repository method that doesn't filter by status
        List<HealthReport> reports = repository.findByPatientOrderByUploadDateDesc(patient);
        // Filter by "ACTIVE" status in memory since status is now a transient field
        return reports.stream()
                .filter(report -> "ACTIVE".equals(report.getStatus()))
                .collect(Collectors.toList());
    }

    // Additional method to get reports with multiple statuses if needed
    public List<HealthReport> getReportsByPatientWithStatuses(User patient, String... statuses) {
        // Get all reports for patient
        List<HealthReport> reports = repository.findByPatientOrderByUploadDateDesc(patient);

        // Convert statuses to a list for easier comparison
        List<String> statusList = java.util.Arrays.asList(statuses);

        // Filter by status in memory
        return reports.stream()
                .filter(report -> statusList.contains(report.getStatus()))
                .collect(Collectors.toList());
    }
}