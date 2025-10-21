package com.fitvitalhub.services;

import com.fitvitalhub.entities.Appointment;
import com.fitvitalhub.entities.HealthReport;
import com.fitvitalhub.entities.User;
import com.fitvitalhub.repositories.AppointmentRepository;
import com.fitvitalhub.repositories.HealthReportRepository;
import com.fitvitalhub.repositories.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
public class HealthReportService {

    @Autowired
    private HealthReportRepository healthReportRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private AppointmentRepository appointmentRepository;

    @Value("${file.upload-dir:uploads/health-reports}")
    private String uploadDir;

    public HealthReport saveReport(Long doctorId, Long patientId, Long appointmentId,
                                 String reportType, MultipartFile file) throws IOException {

        System.out.println("Starting report save process...");

        // Validate doctor exists and has DOCTOR role
        User doctor = userRepository.findById(doctorId)
                .orElseThrow(() -> new RuntimeException("Doctor not found"));

        if (!"DOCTOR".equals(doctor.getRole())) {
            throw new RuntimeException("User with ID " + doctorId + " is not a doctor");
        }

        // Validate patient exists
        User patient = userRepository.findById(patientId)
                .orElseThrow(() -> new RuntimeException("Patient not found"));

        // Validate appointment exists and belongs to this doctor and patient
        Appointment appointment = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new RuntimeException("Appointment not found"));

        if (!appointment.getDoctor().getId().equals(doctorId) ||
            !appointment.getPatient().getId().equals(patientId)) {
            throw new RuntimeException("Appointment does not match doctor and patient");
        }

        // Create absolute path for the upload directory
        String absoluteUploadDir = new File(System.getProperty("user.dir"), uploadDir).getAbsolutePath();
        Path uploadPath = Paths.get(absoluteUploadDir);

        System.out.println("Upload directory path: " + uploadPath);

        // Create directory if it doesn't exist
        if (!Files.exists(uploadPath)) {
            System.out.println("Creating upload directory: " + uploadPath);
            Files.createDirectories(uploadPath);
        }

        // Generate unique filename
        String originalFilename = file.getOriginalFilename();
        String fileExtension = "";
        if (originalFilename != null && originalFilename.contains(".")) {
            fileExtension = originalFilename.substring(originalFilename.lastIndexOf("."));
        }
        String newFilename = UUID.randomUUID().toString() + fileExtension;
        System.out.println("Generated filename: " + newFilename);

        // Save file to filesystem
        Path filePath = uploadPath.resolve(newFilename);
        Files.copy(file.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);
        System.out.println("File saved to: " + filePath);

        // Create and save health report
        HealthReport healthReport = new HealthReport();
        healthReport.setDoctor(doctor);
        healthReport.setPatient(patient);
        healthReport.setAppointment(appointment);
        healthReport.setReportType(reportType);
        healthReport.setFilePath(uploadPath + File.separator + newFilename);
        healthReport.setUploadDate(LocalDateTime.now());
        healthReport.setStatus("ACTIVE"); // Explicitly set status to ensure it's not null

        try {
            HealthReport savedReport = healthReportRepository.save(healthReport);
            System.out.println("Report saved successfully with ID: " + savedReport.getId());
            return savedReport;
        } catch (Exception e) {
            System.err.println("Error saving report to database: " + e.getMessage());
            e.printStackTrace();
            throw e;
        }
    }

    public List<HealthReport> getReportsByPatient(Long patientId) {
        User patient = userRepository.findById(patientId)
                .orElseThrow(() -> new RuntimeException("Patient not found"));
        return healthReportRepository.findByPatient(patient);
    }

    public List<HealthReport> getReportsByPatientAndFilters(Long patientId, String reportType,
                                                       LocalDate startDate, LocalDate endDate) {
        User patient = userRepository.findById(patientId)
                .orElseThrow(() -> new RuntimeException("Patient not found"));

        if (reportType != null && !reportType.isEmpty() && startDate != null && endDate != null) {
            LocalDateTime startDateTime = startDate.atStartOfDay();
            LocalDateTime endDateTime = endDate.atTime(LocalTime.MAX);
            return healthReportRepository.findByPatientAndReportTypeAndUploadDateBetween(
                    patient, reportType, startDateTime, endDateTime);
        } else if (reportType != null && !reportType.isEmpty()) {
            return healthReportRepository.findByPatientAndReportType(patient, reportType);
        } else if (startDate != null && endDate != null) {
            LocalDateTime startDateTime = startDate.atStartOfDay();
            LocalDateTime endDateTime = endDate.atTime(LocalTime.MAX);
            return healthReportRepository.findByPatientAndUploadDateBetween(
                    patient, startDateTime, endDateTime);
        } else {
            return healthReportRepository.findByPatient(patient);
        }
    }

    public HealthReport getReportById(Long reportId) {
        return healthReportRepository.findById(reportId)
                .orElseThrow(() -> new RuntimeException("Report not found with id: " + reportId));
    }

    public void deleteReport(Long reportId) throws IOException {
        HealthReport report = healthReportRepository.findById(reportId)
                .orElseThrow(() -> new RuntimeException("Report not found with id: " + reportId));

        // Delete file from filesystem
        Path filePath = Paths.get(report.getFilePath());
        if (Files.exists(filePath)) {
            Files.delete(filePath);
        }

        // Delete report from database
        healthReportRepository.delete(report);
    }

    public List<HealthReport> getReportsByDoctor(Long doctorId, String reportType,
                                             LocalDate startDate, LocalDate endDate) {
        User doctor = userRepository.findById(doctorId)
                .orElseThrow(() -> new RuntimeException("Doctor not found"));

        if (reportType != null && !reportType.isEmpty() && startDate != null && endDate != null) {
            LocalDateTime startDateTime = startDate.atStartOfDay();
            LocalDateTime endDateTime = endDate.atTime(LocalTime.MAX);
            return healthReportRepository.findByDoctorAndReportTypeAndUploadDateBetween(
                    doctor, reportType, startDateTime, endDateTime);
        } else if (reportType != null && !reportType.isEmpty()) {
            return healthReportRepository.findByDoctorAndReportType(doctor, reportType);
        } else if (startDate != null && endDate != null) {
            LocalDateTime startDateTime = startDate.atStartOfDay();
            LocalDateTime endDateTime = endDate.atTime(LocalTime.MAX);
            return healthReportRepository.findByDoctorAndUploadDateBetween(
                    doctor, startDateTime, endDateTime);
        } else {
            return healthReportRepository.findByDoctor(doctor);
        }
    }
}
