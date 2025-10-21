package com.fitvitalhub.controllers;

import com.fitvitalhub.entities.ProgressLog;
import com.fitvitalhub.entities.User;
import com.fitvitalhub.services.ProgressLogService;
import com.fitvitalhub.services.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/progress")
public class ProgressLogController {

    @Autowired
    private ProgressLogService progressLogService;

    @Autowired
    private UserService userService;

    @PostMapping
    public ResponseEntity<?> addProgressLog(@RequestBody ProgressLog progressLog) {
        try {
            ProgressLog added = progressLogService.addProgressLog(progressLog);
            return ResponseEntity.status(HttpStatus.CREATED).body(added);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getProgressLogById(@PathVariable Long id) {
        Optional<ProgressLog> progressLog = progressLogService.getProgressLogById(id);
        if (progressLog.isPresent()) {
            return ResponseEntity.ok(progressLog.get());
        } else {
            return ResponseEntity.notFound().build();
        }
    }

    @GetMapping("/patient/{patientId}")
    public ResponseEntity<List<ProgressLog>> getProgressLogsForPatient(@PathVariable Long patientId) {
        Optional<User> patient = userService.getUserById(patientId);
        if (patient.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        List<ProgressLog> progressLogs = progressLogService.getProgressLogsForPatient(patient.get());
        return ResponseEntity.ok(progressLogs);
    }

    @GetMapping("/patient/{patientId}/range")
    public ResponseEntity<?> getProgressLogsForDateRange(
            @PathVariable Long patientId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {

        Optional<User> patient = userService.getUserById(patientId);
        if (patient.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        List<ProgressLog> progressLogs = progressLogService.getProgressLogsForDateRange(
                patient.get(), startDate, endDate);

        Double averageWeight = progressLogService.getAverageWeightForPeriod(
                patient.get(), startDate, endDate);

        Map<String, Object> response = new HashMap<>();
        response.put("progressLogs", progressLogs);
        response.put("averageWeight", averageWeight);

        return ResponseEntity.ok(response);
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateProgressLog(@PathVariable Long id, @RequestBody ProgressLog progressLog) {
        if (!id.equals(progressLog.getId())) {
            return ResponseEntity.badRequest().body(Map.of("error", "ID in path must match ID in body"));
        }

        ProgressLog updated = progressLogService.updateProgressLog(progressLog);
        return ResponseEntity.ok(updated);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteProgressLog(@PathVariable Long id) {
        boolean deleted = progressLogService.softDeleteProgressLog(id);
        if (deleted) {
            return ResponseEntity.ok(Map.of("message", "Progress log deleted successfully"));
        } else {
            return ResponseEntity.notFound().build();
        }
    }

    @DeleteMapping("/{id}/permanent")
    public ResponseEntity<?> permanentlyDeleteProgressLog(@PathVariable Long id) {
        boolean deleted = progressLogService.hardDeleteProgressLog(id);
        if (deleted) {
            return ResponseEntity.ok(Map.of("message", "Progress log permanently deleted"));
        } else {
            return ResponseEntity.notFound().build();
        }
    }
}
