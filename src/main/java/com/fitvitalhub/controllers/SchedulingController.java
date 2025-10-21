package com.fitvitalhub.controllers;

import com.fitvitalhub.entities.Appointment;
import com.fitvitalhub.services.SchedulingService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/scheduling")
public class SchedulingController {
    @Autowired
    private SchedulingService schedulingService;

    @GetMapping("/daily")
    @PreAuthorize("hasRole('STAFF') or hasRole('ADMIN')")
    public ResponseEntity<List<Appointment>> getDailySchedule(@RequestParam String date) {
        return ResponseEntity.ok(schedulingService.getDailySchedule(date));
    }

    @GetMapping("/appointments")
    @PreAuthorize("hasRole('STAFF') or hasRole('ADMIN')")
    public ResponseEntity<List<Appointment>> getAllAppointments() {
        return ResponseEntity.ok(schedulingService.getAllAppointments());
    }

    @PutMapping("/update/{id}")
    @PreAuthorize("hasRole('STAFF') or hasRole('ADMIN')")
    public ResponseEntity<Appointment> updateAppointment(@PathVariable Long id, @RequestBody Appointment updated) {
        return ResponseEntity.ok(schedulingService.updateAppointment(id, updated));
    }
}