package com.fitvitalhub.controllers;

import com.fitvitalhub.entities.Appointment;
import com.fitvitalhub.entities.HealthReport;
import com.fitvitalhub.entities.User;
import com.fitvitalhub.repositories.AppointmentRepository;
import com.fitvitalhub.repositories.UserRepository;
import com.fitvitalhub.services.ReportService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/reports")
public class ReportController {
    @Autowired
    private ReportService reportService;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private AppointmentRepository appointmentRepository;

    @PostMapping("/upload-report")
    @PreAuthorize("hasRole('DOCTOR')")
    public ResponseEntity<HealthReport> uploadReport(@RequestParam Long patientId, @RequestParam Long appointmentId,
                                                     @RequestParam String reportType, @RequestParam MultipartFile file) {
        // In production, save file to disk/S3 and store path
        String filePath = "/path/to/saved/" + file.getOriginalFilename(); // Placeholder

        // Get current authenticated user as doctor
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        Optional<User> doctorOpt = userRepository.findByEmail(auth.getName());

        // Get patient
        Optional<User> patientOpt = userRepository.findById(patientId);

        // Get appointment
        Optional<Appointment> appointmentOpt = appointmentRepository.findById(appointmentId);

        if (doctorOpt.isPresent() && patientOpt.isPresent() && appointmentOpt.isPresent()) {
            HealthReport report = new HealthReport();
            report.setPatient(patientOpt.get());
            report.setDoctor(doctorOpt.get());
            report.setAppointment(appointmentOpt.get());
            report.setReportType(reportType);
            report.setFilePath(filePath);
            return ResponseEntity.ok(reportService.uploadReport(report));
        } else {
            return ResponseEntity.badRequest().build();
        }
    }

    @GetMapping("/patient-reports/{patientId}")
    @PreAuthorize("hasRole('PATIENT') or hasRole('DOCTOR') or hasRole('ADMIN')")
    public ResponseEntity<List<HealthReport>> getPatientReports(@PathVariable Long patientId) {
        Optional<User> patientOpt = userRepository.findById(patientId);
        if (patientOpt.isPresent()) {
            return ResponseEntity.ok(reportService.getReportsByPatient(patientOpt.get()));
        } else {
            return ResponseEntity.notFound().build();
        }
    }
}