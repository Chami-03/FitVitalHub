package com.fitvitalhub.controllers;

import com.fitvitalhub.entities.PatientDetails;
import com.fitvitalhub.entities.User;
import com.fitvitalhub.repositories.UserRepository;
import com.fitvitalhub.services.PatientDetailsService;
import com.fitvitalhub.services.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/patients")
public class PatientController {

    @Autowired
    private PatientDetailsService patientDetailsService;

    @Autowired
    private UserService userService;

    @Autowired
    private UserRepository userRepository;

    // Get all patients (for doctors, staff, admins)
    @GetMapping
    @PreAuthorize("hasAnyRole('DOCTOR', 'DIETITIAN', 'ADMIN', 'STAFF')")
    public ResponseEntity<?> getAllPatients() {
        try {
            // Fetch all users with PATIENT role
            List<User> patientUsers = userRepository.findByRole(User.Role.PATIENT);

            // Transform to list of patient data with relevant info
            List<Map<String, Object>> patientList = patientUsers.stream()
                .map(user -> {
                    Map<String, Object> patientData = new HashMap<>();
                    patientData.put("id", user.getId());
                    patientData.put("fullName", user.getFullName());

                    // Get patient details if available
                    PatientDetails details = patientDetailsService.getPatientDetailsByUserId(user.getId());
                    if (details != null) {
                        patientData.put("age", details.getAge());
                        patientData.put("gender", "Not specified"); // Add default gender
                        patientData.put("weight", details.getWeight());
                        patientData.put("height", details.getHeight());
                        patientData.put("bmi", details.getBmi());
                        patientData.put("medicalConditions", details.getMedicalConditions());
                        patientData.put("condition", details.getMedicalConditions());
                    } else {
                        patientData.put("age", "Unknown");
                        patientData.put("gender", "Not specified");
                    }

                    // Add placeholder for last visit until we have actual data
                    patientData.put("lastVisit", "No recent visits");

                    return patientData;
                })
                .collect(Collectors.toList());

            return ResponseEntity.ok(patientList);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500).body(Collections.singletonMap("error", "Failed to retrieve patients: " + e.getMessage()));
        }
    }

    // Get specific patient details by ID
    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('DOCTOR', 'DIETITIAN', 'ADMIN', 'STAFF') or #id == principal.id")
    public ResponseEntity<?> getPatientById(@PathVariable Long id) {
        try {
            Optional<User> userOpt = userRepository.findById(id);
            if (userOpt.isPresent() && userOpt.get().getRole() == User.Role.PATIENT) {
                User user = userOpt.get();

                // Create response with user data
                Map<String, Object> response = new HashMap<>();
                response.put("id", user.getId());
                response.put("fullName", user.getFullName());
                response.put("email", user.getEmail());
                response.put("role", user.getRole());
                response.put("gender", "Not specified"); // Add default gender

                // Get and add patient health details if available
                PatientDetails details = patientDetailsService.getPatientDetailsByUserId(id);
                if (details != null) {
                    response.put("age", details.getAge());
                    response.put("weight", details.getWeight());
                    response.put("height", details.getHeight());
                    response.put("bmi", details.getBmi());
                    response.put("medicalConditions", details.getMedicalConditions());
                    response.put("condition", details.getMedicalConditions());

                    // Calculate additional metrics
                    if (details.getBmi() != null) {
                        response.put("bmiCategory", calculateBmiCategory(details.getBmi()));
                    }
                } else {
                    response.put("age", "Unknown");
                }

                // Add placeholder for last visit until we have actual data
                response.put("lastVisit", "No recent visits");

                return ResponseEntity.ok(response);
            } else {
                return ResponseEntity.notFound().build();
            }
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500).body(Collections.singletonMap("error", "Failed to retrieve patient: " + e.getMessage()));
        }
    }

    @GetMapping("/health-details")
    @PreAuthorize("hasRole('PATIENT')")
    public ResponseEntity<?> getHealthDetails() {
        User currentUser = userService.getCurrentUser();
        if (currentUser == null) {
            return ResponseEntity.status(401).body("User not authenticated");
        }

        PatientDetails details = patientDetailsService.getPatientDetailsByUserId(currentUser.getId());

        Map<String, Object> response = new HashMap<>();
        if (details != null) {
            response.put("age", details.getAge());
            response.put("weight", details.getWeight());
            response.put("height", details.getHeight());
            response.put("bmi", details.getBmi());
            response.put("medicalConditions", details.getMedicalConditions());

            // Calculate BMI category
            String bmiCategory = calculateBmiCategory(details.getBmi());
            response.put("bmiCategory", bmiCategory);
        }

        return ResponseEntity.ok(response);
    }

    @PostMapping("/update-health-details")
    @PreAuthorize("hasRole('PATIENT')")
    public ResponseEntity<?> updateHealthDetails(@RequestBody Map<String, Object> healthDetails) {
        User currentUser = userService.getCurrentUser();
        if (currentUser == null) {
            return ResponseEntity.status(401).body("User not authenticated");
        }

        try {
            Integer age = parseIntegerValue(healthDetails.get("age"));
            Double weight = parseDoubleValue(healthDetails.get("weight"));
            Double height = parseDoubleValue(healthDetails.get("height"));
            String medicalConditions = (String) healthDetails.get("medicalConditions");

            patientDetailsService.updatePatientDetails(currentUser.getId(), age, weight, height, medicalConditions);

            Map<String, String> response = new HashMap<>();
            response.put("message", "Health details updated successfully");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> response = new HashMap<>();
            response.put("message", "Failed to update health details: " + e.getMessage());
            return ResponseEntity.badRequest().body(response);
        }
    }

    // Support endpoint for adding a new patient (used by doctors/admins)
    @PostMapping
    @PreAuthorize("hasAnyRole('DOCTOR', 'ADMIN', 'STAFF')")
    public ResponseEntity<?> addNewPatient(@RequestBody Map<String, Object> patientData) {
        try {
            // Create new user with PATIENT role
            User newUser = new User();
            newUser.setFullName((String) patientData.get("fullName"));
            newUser.setEmail((String) patientData.get("email"));
            // Generate a random temporary password
            newUser.setPassword("tempPassword123"); // Should be properly secured in production
            newUser.setRole(User.Role.PATIENT);

            // Save user first to get ID
            User savedUser = userService.registerUser(newUser);

            if (savedUser != null) {
                // Now add patient details
                Integer age = parseIntegerValue(patientData.get("age"));
                Double weight = parseDoubleValue(patientData.get("weight"));
                Double height = parseDoubleValue(patientData.get("height"));
                String medicalConditions = (String) patientData.get("medicalConditions") != null ?
                    (String) patientData.get("medicalConditions") : (String) patientData.get("condition");

                patientDetailsService.savePatientDetails(savedUser, age, weight, height, medicalConditions);

                // Return success with patient data
                Map<String, Object> response = new HashMap<>();
                response.put("message", "Patient added successfully");
                response.put("id", savedUser.getId());
                response.put("fullName", savedUser.getFullName());

                return ResponseEntity.ok(response);
            } else {
                return ResponseEntity.badRequest().body(Collections.singletonMap("error", "Failed to add patient - email might be already registered"));
            }
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500).body(Collections.singletonMap("error", "Failed to add patient: " + e.getMessage()));
        }
    }

    // Helper method to calculate BMI category
    private String calculateBmiCategory(Double bmi) {
        if (bmi == null) return "";

        if (bmi < 18.5) {
            return "Underweight";
        } else if (bmi < 25) {
            return "Normal weight";
        } else if (bmi < 30) {
            return "Overweight";
        } else {
            return "Obese";
        }
    }

    // Helper method to safely parse Integer values
    private Integer parseIntegerValue(Object value) {
        if (value == null) return null;
        if (value instanceof Integer) {
            return (Integer) value;
        } else if (value instanceof String) {
            try {
                return Integer.parseInt((String) value);
            } catch (NumberFormatException e) {
                return null;
            }
        } else if (value instanceof Double) {
            return ((Double) value).intValue();
        } else if (value instanceof Long) {
            return ((Long) value).intValue();
        }
        return null;
    }

    // Helper method to safely parse Double values
    private Double parseDoubleValue(Object value) {
        if (value == null) return null;
        if (value instanceof Double) {
            return (Double) value;
        } else if (value instanceof String) {
            try {
                return Double.parseDouble((String) value);
            } catch (NumberFormatException e) {
                return null;
            }
        } else if (value instanceof Integer) {
            return ((Integer) value).doubleValue();
        } else if (value instanceof Long) {
            return ((Long) value).doubleValue();
        }
        return null;
    }
}
