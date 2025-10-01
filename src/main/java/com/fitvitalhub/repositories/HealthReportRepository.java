package com.fitvitalhub.repositories;

import com.fitvitalhub.entities.HealthReport;
import com.fitvitalhub.entities.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface HealthReportRepository extends JpaRepository<HealthReport, Long> {
    List<HealthReport> findByPatientAndStatusOrderByUploadDateDesc(User patient, String status);
    List<HealthReport> findByDoctorAndStatusOrderByUploadDateDesc(User doctor, String status);
    List<HealthReport> findByStatus(String status);
    List<HealthReport> findByPatientAndStatusInOrderByUploadDateDesc(User patient, List<String> statuses);
}
