package com.fitvitalhub.repositories;

import com.fitvitalhub.entities.ProgressLog;
import com.fitvitalhub.entities.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface ProgressLogRepository extends JpaRepository<ProgressLog, Long> {
    List<ProgressLog> findByPatientAndIsDeletedFalseOrderByLogDateDesc(User patient);

    @Query("SELECT pl FROM ProgressLog pl WHERE pl.patient = :patient AND pl.logDate BETWEEN :startDate AND :endDate AND pl.isDeleted = false ORDER BY pl.logDate")
    List<ProgressLog> findByPatientAndDateRangeAndNotDeleted(User patient, LocalDate startDate, LocalDate endDate);

    @Query("SELECT AVG(pl.weight) FROM ProgressLog pl WHERE pl.patient = :patient AND pl.logDate BETWEEN :startDate AND :endDate AND pl.isDeleted = false")
    Double getAverageWeightForPeriod(User patient, LocalDate startDate, LocalDate endDate);
}
