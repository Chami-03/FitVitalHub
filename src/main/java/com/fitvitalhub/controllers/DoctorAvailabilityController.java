package com.fitvitalhub.controllers;

import com.fitvitalhub.entities.DoctorAvailability;
import com.fitvitalhub.services.DoctorAvailabilityService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/doctor-availability")
public class DoctorAvailabilityController {

    private final DoctorAvailabilityService availabilityService;

    @Autowired
    public DoctorAvailabilityController(DoctorAvailabilityService availabilityService) {
        this.availabilityService = availabilityService;
    }

    /**
     * Get all availability slots for a doctor
     */
    @GetMapping("/doctor/{doctorId}")
    public ResponseEntity<List<DoctorAvailability>> getDoctorAvailability(@PathVariable Long doctorId) {
        return ResponseEntity.ok(availabilityService.getDoctorAvailability(doctorId));
    }

    /**
     * Add a new single date availability slot
     */
    @PostMapping("/single")
    public ResponseEntity<DoctorAvailability> addSingleAvailability(
            @RequestBody Map<String, Object> request) {

        Long doctorId = Long.parseLong(request.get("doctorId").toString());
        LocalDate startDate = LocalDate.parse(request.get("startDate").toString());
        LocalDate endDate = request.get("endDate") != null ?
                LocalDate.parse(request.get("endDate").toString()) : null;
        LocalTime startTime = LocalTime.parse(request.get("startTime").toString());
        LocalTime endTime = LocalTime.parse(request.get("endTime").toString());
        String notes = request.get("notes") != null ? request.get("notes").toString() : null;

        DoctorAvailability availability = availabilityService.addSingleAvailability(
                doctorId, startDate, endDate, startTime, endTime, notes);

        return new ResponseEntity<>(availability, HttpStatus.CREATED);
    }

    /**
     * Add a new recurring weekly availability slot
     */
    @PostMapping("/recurring")
    public ResponseEntity<DoctorAvailability> addRecurringAvailability(
            @RequestBody Map<String, Object> request) {

        Long doctorId = Long.parseLong(request.get("doctorId").toString());
        String dayOfWeek = request.get("dayOfWeek").toString();
        LocalTime startTime = LocalTime.parse(request.get("startTime").toString());
        LocalTime endTime = LocalTime.parse(request.get("endTime").toString());
        String notes = request.get("notes") != null ? request.get("notes").toString() : null;

        DoctorAvailability availability = availabilityService.addRecurringAvailability(
                doctorId, dayOfWeek, startTime, endTime, notes);

        return new ResponseEntity<>(availability, HttpStatus.CREATED);
    }

    /**
     * Update an existing availability slot
     */
    @PutMapping("/{availabilityId}")
    public ResponseEntity<DoctorAvailability> updateAvailability(
            @PathVariable Long availabilityId,
            @RequestBody DoctorAvailability updatedAvailability) {

        DoctorAvailability availability = availabilityService.updateAvailability(
                availabilityId, updatedAvailability);

        return ResponseEntity.ok(availability);
    }

    /**
     * Toggle availability status (enable/disable)
     */
    @PatchMapping("/{availabilityId}/toggle")
    public ResponseEntity<DoctorAvailability> toggleAvailability(
            @PathVariable Long availabilityId,
            @RequestBody Map<String, Boolean> request) {

        DoctorAvailability updatedAvailability = new DoctorAvailability();
        updatedAvailability.setIsAvailable(request.get("isAvailable"));

        DoctorAvailability availability = availabilityService.updateAvailability(
                availabilityId, updatedAvailability);

        return ResponseEntity.ok(availability);
    }

    /**
     * Delete an availability slot
     */
    @DeleteMapping("/{availabilityId}")
    public ResponseEntity<Void> deleteAvailability(@PathVariable Long availabilityId) {
        availabilityService.deleteAvailability(availabilityId);
        return new ResponseEntity<>(HttpStatus.NO_CONTENT);
    }

    /**
     * Check if a doctor is available at a specific date and time
     */
    @GetMapping("/check/{doctorId}")
    public ResponseEntity<Map<String, Boolean>> checkDoctorAvailability(
            @PathVariable Long doctorId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.TIME) LocalTime time) {

        boolean isAvailable = availabilityService.isDoctorAvailableAt(doctorId, date, time);

        return ResponseEntity.ok(Map.of("available", isAvailable));
    }

    /**
     * Get all available slots for a doctor on a specific date
     */
    @GetMapping("/date/{doctorId}")
    public ResponseEntity<List<DoctorAvailability>> getAvailabilityForDate(
            @PathVariable Long doctorId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {

        List<DoctorAvailability> slots = availabilityService.getAvailabilityForDate(doctorId, date);

        return ResponseEntity.ok(slots);
    }
}
