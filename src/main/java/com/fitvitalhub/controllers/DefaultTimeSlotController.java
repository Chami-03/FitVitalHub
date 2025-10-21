package com.fitvitalhub.controllers;

import com.fitvitalhub.entities.DefaultTimeSlot;
import com.fitvitalhub.services.DefaultTimeSlotService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/time-slots")
public class DefaultTimeSlotController {

    @Autowired
    private DefaultTimeSlotService timeSlotService;

    @GetMapping
    public ResponseEntity<List<DefaultTimeSlot>> getAllDefaultTimeSlots() {
        return ResponseEntity.ok(timeSlotService.getAllActiveTimeSlots());
    }

    @GetMapping("/available/{doctorId}")
    public ResponseEntity<List<LocalDateTime>> getAvailableSlotsForDoctor(
            @PathVariable Long doctorId,
            @RequestParam(defaultValue = "7") int days) {
        List<LocalDateTime> availableSlots = timeSlotService.getAvailableSlotsForNextDays(doctorId, days);
        return ResponseEntity.ok(availableSlots);
    }

    @GetMapping("/available/{doctorId}/date")
    public ResponseEntity<List<LocalDateTime>> getAvailableSlotsForDoctorOnDate(
            @PathVariable Long doctorId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        List<LocalDateTime> availableSlots = timeSlotService.getAvailableSlotsForDate(doctorId, date);
        return ResponseEntity.ok(availableSlots);
    }

    @PostMapping("/initialize")
    public ResponseEntity<?> initializeDefaultTimeSlots() {
        timeSlotService.initializeDefaultTimeSlots();
        return ResponseEntity.ok().build();
    }
}
