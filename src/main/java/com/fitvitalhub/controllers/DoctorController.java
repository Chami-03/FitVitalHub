package com.fitvitalhub.controllers;

import com.fitvitalhub.entities.User;
import com.fitvitalhub.services.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/doctors")
public class DoctorController {

    @Autowired
    private UserService userService;

    @GetMapping("/{role}")
    public ResponseEntity<?> getDoctorsByRole(@PathVariable String role) {
        try {
            List<User> doctors = userService.getUsersByRole(role);
            return ResponseEntity.ok(doctors);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", "Invalid role or error fetching doctors: " + e.getMessage()));
        }
    }

    @GetMapping
    public ResponseEntity<List<User>> getAllDoctors() {
        List<User> doctors = userService.getUsersByRole("DOCTOR");
        return ResponseEntity.ok(doctors);
    }
}
