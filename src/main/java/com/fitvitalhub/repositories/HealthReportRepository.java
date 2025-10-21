package com.fitvitalhub.repositories;

import com.fitvitalhub.entities.HealthReport;
import com.fitvitalhub.entities.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface HealthReportRepository extends JpaRepository<HealthReport, Long> {

    // Find all reports by patient
    List<HealthReport> findByPatient(User patient);

    // Find all reports by doctor
    List<HealthReport> findByDoctor(User doctor);

    // Find reports by patient and report type
    List<HealthReport> findByPatientAndReportType(User patient, String reportType);

    // Find reports by patient and upload date range
    List<HealthReport> findByPatientAndUploadDateBetween(User patient, LocalDateTime startDate, LocalDateTime endDate);

    // Find reports by patient, report type, and date range
    List<HealthReport> findByPatientAndReportTypeAndUploadDateBetween(User patient, String reportType,
                                                                  LocalDateTime startDate, LocalDateTime endDate);

    // Find reports by doctor and report type
    List<HealthReport> findByDoctorAndReportType(User doctor, String reportType);

    // Find reports by doctor and upload date range
    List<HealthReport> findByDoctorAndUploadDateBetween(User doctor, LocalDateTime startDate, LocalDateTime endDate);

    // Find reports by doctor, report type, and date range
    List<HealthReport> findByDoctorAndReportTypeAndUploadDateBetween(User doctor, String reportType,
                                                                 LocalDateTime startDate, LocalDateTime endDate);

    // Find reports by patient ordered by upload date descending
    List<HealthReport> findByPatientOrderByUploadDateDesc(User patient);
}
