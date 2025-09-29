package com.fitvitalhub.services;

import com.fitvitalhub.entities.HealthReport;
import com.fitvitalhub.entities.User;
import com.fitvitalhub.repositories.HealthReportRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Arrays;

@Service
public class ReportService {
    @Autowired
    private HealthReportRepository repository;

    public HealthReport uploadReport(HealthReport report) {
        return repository.save(report);
    }

    public List<HealthReport> getReportsByPatient(User patient) {
        return repository.findByPatientAndStatusOrderByUploadDateDesc(patient, "ACTIVE");
    }

    // Additional method to get reports with multiple statuses if needed
    public List<HealthReport> getReportsByPatientWithStatuses(User patient, String... statuses) {
        return repository.findByPatientAndStatusInOrderByUploadDateDesc(patient, Arrays.asList(statuses));
    }
}