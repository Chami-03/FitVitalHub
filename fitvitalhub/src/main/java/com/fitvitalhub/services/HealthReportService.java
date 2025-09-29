package com.fitvitalhub.services;

import com.fitvitalhub.entities.HealthReport;
import com.fitvitalhub.entities.User;
import com.fitvitalhub.repositories.HealthReportRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
public class HealthReportService {

    @Autowired
    private HealthReportRepository healthReportRepository;

    private final String uploadDir = "uploads/health-reports/";

    public HealthReportService() {
        // Create upload directory if it doesn't exist
        File directory = new File(uploadDir);
        if (!directory.exists()) {
            directory.mkdirs();
        }
    }

    public HealthReport uploadReport(HealthReport report, MultipartFile file) throws IOException {
        // Save the file to disk
        String fileName = UUID.randomUUID().toString() + "_" + file.getOriginalFilename();
        Path path = Paths.get(uploadDir + fileName);
        Files.write(path, file.getBytes());

        // Set file path in report
        report.setFilePath(uploadDir + fileName);

        // Save report to database
        return healthReportRepository.save(report);
    }

    public Optional<HealthReport> getReportById(Long id) {
        return healthReportRepository.findById(id);
    }

    public List<HealthReport> getReportsForPatient(User patient) {
        List<String> activeStatuses = Arrays.asList("ACTIVE");
        return healthReportRepository.findByPatientAndStatusInOrderByUploadDateDesc(patient, activeStatuses);
    }

    public List<HealthReport> getAllReportsForPatient(User patient) {
        List<String> statuses = Arrays.asList("ACTIVE", "ARCHIVED");
        return healthReportRepository.findByPatientAndStatusInOrderByUploadDateDesc(patient, statuses);
    }

    public List<HealthReport> getReportsByDoctor(User doctor) {
        return healthReportRepository.findByDoctorAndStatusOrderByUploadDateDesc(doctor, "ACTIVE");
    }

    public HealthReport updateReport(HealthReport report) {
        return healthReportRepository.save(report);
    }

    public boolean archiveReport(Long reportId) {
        Optional<HealthReport> reportOpt = healthReportRepository.findById(reportId);

        if (reportOpt.isPresent()) {
            HealthReport report = reportOpt.get();
            report.setStatus("ARCHIVED");
            healthReportRepository.save(report);
            return true;
        }

        return false;
    }

    public boolean deleteReport(Long reportId) {
        Optional<HealthReport> reportOpt = healthReportRepository.findById(reportId);

        if (reportOpt.isPresent()) {
            HealthReport report = reportOpt.get();
            report.setStatus("DELETED");
            healthReportRepository.save(report);

            // Consider deleting the actual file from disk too
            try {
                Path filePath = Paths.get(report.getFilePath());
                Files.deleteIfExists(filePath);
            } catch (IOException e) {
                // Log error but continue
                System.err.println("Could not delete file: " + e.getMessage());
            }

            return true;
        }

        return false;
    }

    public byte[] getReportFileContent(Long reportId) throws IOException {
        Optional<HealthReport> reportOpt = healthReportRepository.findById(reportId);

        if (reportOpt.isPresent()) {
            HealthReport report = reportOpt.get();
            Path path = Paths.get(report.getFilePath());
            return Files.readAllBytes(path);
        }

        throw new IOException("Report file not found");
    }
}
