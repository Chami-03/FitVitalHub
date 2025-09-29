package com.fitvitalhub.services;

import com.fitvitalhub.entities.ProgressLog;
import com.fitvitalhub.entities.User;
import com.fitvitalhub.repositories.ProgressLogRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Service
public class ProgressLogService {

    @Autowired
    private ProgressLogRepository progressLogRepository;

    public ProgressLog addProgressLog(ProgressLog progressLog) {
        return progressLogRepository.save(progressLog);
    }

    public Optional<ProgressLog> getProgressLogById(Long id) {
        return progressLogRepository.findById(id);
    }

    public List<ProgressLog> getProgressLogsForPatient(User patient) {
        return progressLogRepository.findByPatientAndIsDeletedFalseOrderByLogDateDesc(patient);
    }

    public List<ProgressLog> getProgressLogsForDateRange(User patient, LocalDate startDate, LocalDate endDate) {
        return progressLogRepository.findByPatientAndDateRangeAndNotDeleted(patient, startDate, endDate);
    }

    public Double getAverageWeightForPeriod(User patient, LocalDate startDate, LocalDate endDate) {
        return progressLogRepository.getAverageWeightForPeriod(patient, startDate, endDate);
    }

    public ProgressLog updateProgressLog(ProgressLog progressLog) {
        return progressLogRepository.save(progressLog);
    }

    public boolean softDeleteProgressLog(Long logId) {
        Optional<ProgressLog> logOpt = progressLogRepository.findById(logId);

        if (logOpt.isPresent()) {
            ProgressLog log = logOpt.get();
            log.setDeleted(true);
            progressLogRepository.save(log);
            return true;
        }

        return false;
    }

    public boolean hardDeleteProgressLog(Long logId) {
        Optional<ProgressLog> logOpt = progressLogRepository.findById(logId);

        if (logOpt.isPresent()) {
            progressLogRepository.deleteById(logId);
            return true;
        }

        return false;
    }
}
