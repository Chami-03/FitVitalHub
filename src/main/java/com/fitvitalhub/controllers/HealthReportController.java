package com.fitvitalhub.controllers;

import com.fitvitalhub.entities.HealthReport;
import com.fitvitalhub.entities.User;
import com.fitvitalhub.services.HealthReportService;
import com.fitvitalhub.services.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/health-reports")
public class HealthReportController {

    @Autowired
    private HealthReportService healthReportService;

    @Autowired
    private UserService userService;

    @PostMapping
    public ResponseEntity<?> uploadReport(
            @RequestParam("file") MultipartFile file,
            @RequestParam("doctorId") Long doctorId,
            @RequestParam("patientId") Long patientId,
            @RequestParam("appointmentId") Long appointmentId,
            @RequestParam("reportType") String reportType,
            @RequestParam(value = "visitDate", required = false) LocalDate visitDate) {

        try {
            Optional<User> doctor = userService.getUserById(doctorId);
            Optional<User> patient = userService.getUserById(patientId);

            if (doctor.isEmpty() || patient.isEmpty()) {
                return ResponseEntity.badRequest().body(Map.of("error", "Doctor or patient not found"));
            }

            HealthReport report = new HealthReport();
            report.setDoctor(doctor.get());
            report.setPatient(patient.get());
            report.setReportType(reportType);
            report.setVisitDate(visitDate != null ? visitDate : LocalDate.now());

            // Appointment would be set here, but for simplicity we're skipping that validation

            HealthReport uploadedReport = healthReportService.uploadReport(report, file);
            return ResponseEntity.status(HttpStatus.CREATED).body(uploadedReport);
        } catch (IOException e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Failed to upload file: " + e.getMessage()));
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getReportById(@PathVariable Long id) {
        Optional<HealthReport> report = healthReportService.getReportById(id);
        if (report.isPresent()) {
            return ResponseEntity.ok(report.get());
        } else {
            return ResponseEntity.notFound().build();
        }
    }

    @GetMapping("/patient/{patientId}")
    public ResponseEntity<List<HealthReport>> getReportsForPatient(@PathVariable Long patientId) {
        Optional<User> patient = userService.getUserById(patientId);
        if (patient.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        List<HealthReport> reports = healthReportService.getReportsForPatient(patient.get());
        return ResponseEntity.ok(reports);
    }

    @GetMapping("/doctor/{doctorId}")
    public ResponseEntity<List<HealthReport>> getReportsByDoctor(@PathVariable Long doctorId) {
        Optional<User> doctor = userService.getUserById(doctorId);
        if (doctor.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        List<HealthReport> reports = healthReportService.getReportsByDoctor(doctor.get());
        return ResponseEntity.ok(reports);
    }

    @GetMapping("/{id}/download")
    public ResponseEntity<?> downloadReport(@PathVariable Long id) {
        try {
            Optional<HealthReport> reportOpt = healthReportService.getReportById(id);
            if (reportOpt.isEmpty()) {
                return ResponseEntity.notFound().build();
            }

            HealthReport report = reportOpt.get();
            byte[] fileContent = healthReportService.getReportFileContent(id);

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_OCTET_STREAM);
            headers.setContentDispositionFormData("attachment",
                    report.getReportType() + "_" + report.getPatient().getFullName() + ".pdf");

            return new ResponseEntity<>(fileContent, headers, HttpStatus.OK);
        } catch (IOException e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Failed to retrieve file: " + e.getMessage()));
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateReport(@PathVariable Long id, @RequestBody HealthReport report) {
        if (!id.equals(report.getId())) {
            return ResponseEntity.badRequest().body(Map.of("error", "ID in path must match ID in body"));
        }

        HealthReport updatedReport = healthReportService.updateReport(report);
        return ResponseEntity.ok(updatedReport);
    }

    @PutMapping("/{id}/archive")
    public ResponseEntity<?> archiveReport(@PathVariable Long id) {
        boolean archived = healthReportService.archiveReport(id);
        if (archived) {
            return ResponseEntity.ok(Map.of("message", "Report archived successfully"));
        } else {
            return ResponseEntity.notFound().build();
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteReport(@PathVariable Long id) {
        boolean deleted = healthReportService.deleteReport(id);
        if (deleted) {
            return ResponseEntity.ok(Map.of("message", "Report deleted successfully"));
        } else {
            return ResponseEntity.notFound().build();
        }
    }
}
