package com.fitvitalhub.controllers;

import com.fitvitalhub.entities.GuideAvailability;
import com.fitvitalhub.entities.User;
import com.fitvitalhub.services.GuideAvailabilityService;
import com.fitvitalhub.services.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/availability")
public class GuideAvailabilityController {

    @Autowired
    private GuideAvailabilityService availabilityService;

    @Autowired
    private UserService userService;

    @PostMapping
    public ResponseEntity<?> addAvailability(@RequestBody GuideAvailability availability) {
        try {
            GuideAvailability added = availabilityService.addAvailability(availability);
            return ResponseEntity.status(HttpStatus.CREATED).body(added);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getAvailabilityById(@PathVariable Long id) {
        Optional<GuideAvailability> availability = availabilityService.getAvailabilityById(id);
        if (availability.isPresent()) {
            return ResponseEntity.ok(availability.get());
        } else {
            return ResponseEntity.notFound().build();
        }
    }

    @GetMapping("/guide/{guideId}")
    public ResponseEntity<List<GuideAvailability>> getAvailabilityByGuide(@PathVariable Long guideId) {
        Optional<User> guide = userService.getUserById(guideId);
        if (guide.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        List<GuideAvailability> availabilities = availabilityService.getAvailabilityByGuide(guide.get());
        return ResponseEntity.ok(availabilities);
    }

    @GetMapping("/professional/{professionalId}")
    public ResponseEntity<List<GuideAvailability>> getAvailabilityByProfessional(@PathVariable Long professionalId) {
        Optional<User> professional = userService.getUserById(professionalId);
        if (professional.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        List<GuideAvailability> availabilities = availabilityService.getAvailabilityByProfessional(professional.get());
        return ResponseEntity.ok(availabilities);
    }

    @GetMapping("/date")
    public ResponseEntity<List<GuideAvailability>> getAvailabilityForDate(
            @RequestParam Long guideId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {

        List<GuideAvailability> availabilities = availabilityService.getAvailabilityForDate(guideId, date);
        return ResponseEntity.ok(availabilities);
    }

    @GetMapping("/available")
    public ResponseEntity<List<GuideAvailability>> findAvailableProfessionals(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.TIME) LocalTime time) {

        List<GuideAvailability> availabilities = availabilityService.findAvailableProfessionals(date, time);
        return ResponseEntity.ok(availabilities);
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateAvailability(@PathVariable Long id, @RequestBody GuideAvailability availability) {
        if (!id.equals(availability.getId())) {
            return ResponseEntity.badRequest().body(Map.of("error", "ID in path must match ID in body"));
        }

        GuideAvailability updated = availabilityService.updateAvailability(availability);
        return ResponseEntity.ok(updated);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> removeAvailability(@PathVariable Long id) {
        boolean removed = availabilityService.removeAvailability(id);
        if (removed) {
            return ResponseEntity.ok(Map.of("message", "Availability slot removed successfully"));
        } else {
            return ResponseEntity.notFound().build();
        }
    }

    @PostMapping("/send-reminders")
    public ResponseEntity<?> sendAvailabilityReminders() {
        availabilityService.sendAvailabilityReminders();
        return ResponseEntity.ok(Map.of("message", "Reminders sent for scheduled availability"));
    }
}
