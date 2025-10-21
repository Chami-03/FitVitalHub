package com.fitvitalhub.controllers;

import com.fitvitalhub.entities.Appointment;
import com.fitvitalhub.entities.HealthReport;
import com.fitvitalhub.entities.User;
import com.fitvitalhub.services.AppointmentService;
import com.fitvitalhub.services.HealthReportService;
import com.fitvitalhub.services.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/reports")
public class HealthReportController {

    @Autowired
    private HealthReportService healthReportService;

    @Autowired
    private UserService userService;

    @Autowired
    private AppointmentService appointmentService;

    @PostMapping("/upload")
    public ResponseEntity<Map<String, Object>> uploadReport(
            @RequestParam("doctorId") Long doctorId,
            @RequestParam("patientId") Long patientId,
            @RequestParam("appointmentId") Long appointmentId,
            @RequestParam("reportType") String reportType,
            @RequestParam("file") MultipartFile file) {

        Map<String, Object> response = new HashMap<>();

        try {
            HealthReport savedReport = healthReportService.saveReport(
                    doctorId, patientId, appointmentId, reportType, file);

            response.put("success", true);
            response.put("message", "Report uploaded successfully");
            response.put("reportId", savedReport.getId());

            return ResponseEntity.ok(response);
        } catch (IOException e) {
            response.put("success", false);
            response.put("message", "Failed to upload report: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Error: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
        }
    }

    @GetMapping("/patient/{patientId}")
    public ResponseEntity<?> getPatientReports(
            @PathVariable Long patientId,
            @RequestParam(required = false) String reportType,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {

        try {
            List<HealthReport> reports = healthReportService.getReportsByPatientAndFilters(
                    patientId, reportType, startDate, endDate);

            List<Map<String, Object>> reportDTOs = reports.stream().map(report -> {
                Map<String, Object> dto = new HashMap<>();
                dto.put("id", report.getId());
                dto.put("doctorId", report.getDoctor().getId());
                dto.put("doctorName", report.getDoctor().getFullName());
                dto.put("patientId", report.getPatient().getId());
                dto.put("patientName", report.getPatient().getFullName());
                dto.put("appointmentId", report.getAppointment().getId());
                dto.put("reportType", report.getReportType());
                dto.put("filePath", report.getFilePath());
                dto.put("uploadDate", report.getUploadDate());
                dto.put("visitDate", report.getAppointment().getAppointmentDate());
                dto.put("status", report.getAppointment().getStatus());
                return dto;
            }).collect(Collectors.toList());

            return ResponseEntity.ok(reportDTOs);
        } catch (Exception e) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", "Error: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
        }
    }

    @GetMapping("/{reportId}")
    public ResponseEntity<?> getReportById(@PathVariable Long reportId) {
        try {
            HealthReport report = healthReportService.getReportById(reportId);

            Map<String, Object> dto = new HashMap<>();
            dto.put("id", report.getId());
            dto.put("doctorId", report.getDoctor().getId());
            dto.put("doctorName", report.getDoctor().getFullName());
            dto.put("patientId", report.getPatient().getId());
            dto.put("patientName", report.getPatient().getFullName());
            dto.put("appointmentId", report.getAppointment().getId());
            dto.put("reportType", report.getReportType());
            dto.put("filePath", report.getFilePath());
            dto.put("uploadDate", report.getUploadDate());
            dto.put("visitDate", report.getAppointment().getAppointmentDate());
            dto.put("status", report.getAppointment().getStatus());

            return ResponseEntity.ok(dto);
        } catch (Exception e) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", "Error: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
        }
    }

    @GetMapping("/download/{reportId}")
    public ResponseEntity<?> downloadReport(@PathVariable Long reportId) {
        try {
            System.out.println("Attempting to download report with ID: " + reportId);

            // Try to get the report by ID
            HealthReport report = healthReportService.getReportById(reportId);
            System.out.println("Found report: " + report);

            // Get the file path from the report
            String storedPath = report.getFilePath();
            System.out.println("Stored file path: " + storedPath);

            // Try multiple path resolution strategies
            Path path = null;
            File file = null;

            // Strategy 1: Try the path as stored directly
            path = Paths.get(storedPath);
            file = path.toFile();
            System.out.println("Strategy 1 - Attempting path: " + path.toString() + ", exists: " + file.exists());

            // Strategy 2: If path doesn't exist, try resolving from current directory
            if (!file.exists()) {
                path = Paths.get(System.getProperty("user.dir"), storedPath);
                file = path.toFile();
                System.out.println("Strategy 2 - Attempting path: " + path.toString() + ", exists: " + file.exists());
            }

            // Strategy 3: Check if the path contains absolute path and try to extract relative path
            if (!file.exists() && storedPath.contains("uploads")) {
                String relativePath = storedPath.substring(storedPath.indexOf("uploads"));
                path = Paths.get(System.getProperty("user.dir"), relativePath);
                file = path.toFile();
                System.out.println("Strategy 3 - Attempting path: " + path.toString() + ", exists: " + file.exists());
            }

            // Strategy 4: Try a completely different path format with upload directory
            if (!file.exists()) {
                String uploadDir = "uploads/health-reports";
                String filename = storedPath.substring(storedPath.lastIndexOf(File.separator) + 1);
                path = Paths.get(System.getProperty("user.dir"), uploadDir, filename);
                file = path.toFile();
                System.out.println("Strategy 4 - Attempting path: " + path.toString() + ", exists: " + file.exists());
            }

            // Check if file exists after all strategies
            if (!file.exists()) {
                System.out.println("File not found after trying multiple path resolution strategies");
                Map<String, Object> response = new HashMap<>();
                response.put("success", false);
                response.put("message", "File not found on server. Please contact support.");
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
            }

            // Get file content
            byte[] fileContent = Files.readAllBytes(path);
            System.out.println("Successfully read file content, size: " + fileContent.length + " bytes");

            // Determine media type
            String filename = path.getFileName().toString();
            String contentType = "application/octet-stream"; // default

            if (filename.endsWith(".pdf")) {
                contentType = "application/pdf";
            } else if (filename.endsWith(".jpg") || filename.endsWith(".jpeg")) {
                contentType = "image/jpeg";
            } else if (filename.endsWith(".png")) {
                contentType = "image/png";
            } else if (filename.endsWith(".docx")) {
                contentType = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
            }

            System.out.println("Sending file with content type: " + contentType);

            return ResponseEntity.ok()
                    .contentType(MediaType.parseMediaType(contentType))
                    .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + filename + "\"")
                    .body(fileContent);
        } catch (Exception e) {
            System.err.println("Error in downloadReport: " + e.getMessage());
            e.printStackTrace();
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", "Error: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
        }
    }

    @DeleteMapping("/{reportId}")
    public ResponseEntity<Map<String, Object>> deleteReport(@PathVariable Long reportId) {
        Map<String, Object> response = new HashMap<>();

        try {
            healthReportService.deleteReport(reportId);

            response.put("success", true);
            response.put("message", "Report deleted successfully");
            return ResponseEntity.ok(response);
        } catch (IOException e) {
            response.put("success", false);
            response.put("message", "Failed to delete report: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Error: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
        }
    }

    @GetMapping("/doctor/{doctorId}")
    public ResponseEntity<?> getDoctorReports(
            @PathVariable Long doctorId,
            @RequestParam(required = false) String reportType,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {

        try {
            List<HealthReport> reports = healthReportService.getReportsByDoctor(doctorId, reportType, startDate, endDate);

            List<Map<String, Object>> reportDTOs = reports.stream().map(report -> {
                Map<String, Object> dto = new HashMap<>();
                dto.put("id", report.getId());
                dto.put("doctorId", report.getDoctor().getId());
                dto.put("doctorName", report.getDoctor().getFullName());
                dto.put("patientId", report.getPatient().getId());
                dto.put("patientName", report.getPatient().getFullName());
                dto.put("appointmentId", report.getAppointment().getId());
                dto.put("reportType", report.getReportType());
                dto.put("filePath", report.getFilePath());
                dto.put("uploadDate", report.getUploadDate());
                dto.put("visitDate", report.getAppointment().getAppointmentDate());
                dto.put("status", report.getAppointment().getStatus());
                return dto;
            }).collect(Collectors.toList());

            return ResponseEntity.ok(reportDTOs);
        } catch (Exception e) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", "Error: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
        }
    }
}
