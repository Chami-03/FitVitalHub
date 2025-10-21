package com.fitvitalhub.controllers;

import com.fitvitalhub.entities.Appointment;
import com.fitvitalhub.entities.User;
import com.fitvitalhub.services.AppointmentService;
import com.fitvitalhub.services.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/appointments")
public class AppointmentController {

    @Autowired
    private AppointmentService appointmentService;

    @Autowired
    private UserService userService;

    @PostMapping
    public ResponseEntity<?> bookAppointment(@RequestBody Appointment appointment) {
        try {
            Appointment booked = appointmentService.bookAppointment(appointment);
            return ResponseEntity.status(HttpStatus.CREATED).body(booked);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    // Add the new PUT endpoint for updating appointments
    @PutMapping("/{id}")
    public ResponseEntity<?> updateAppointment(@PathVariable Long id, @RequestBody Map<String, Object> appointmentData) {
        try {
            // First check if the appointment exists
            Optional<Appointment> existingAppointmentOpt = appointmentService.getAppointmentById(id);
            if (existingAppointmentOpt.isEmpty()) {
                return ResponseEntity.notFound().build();
            }

            Appointment existingAppointment = existingAppointmentOpt.get();

            // Update the appointment fields
            if (appointmentData.containsKey("doctorId")) {
                Integer doctorId = (Integer) appointmentData.get("doctorId");
                if (doctorId != null) {
                    Optional<User> doctor = userService.getUserById(doctorId.longValue());
                    if (doctor.isPresent()) {
                        existingAppointment.setDoctor(doctor.get());
                    }
                }
            }

            if (appointmentData.containsKey("appointmentType")) {
                String appointmentType = (String) appointmentData.get("appointmentType");
                if (appointmentType != null) {
                    existingAppointment.setAppointmentType(appointmentType);
                }
            }

            if (appointmentData.containsKey("appointmentDate")) {
                String appointmentDateStr = (String) appointmentData.get("appointmentDate");
                if (appointmentDateStr != null) {
                    existingAppointment.setAppointmentDate(LocalDateTime.parse(appointmentDateStr));
                }
            }

            if (appointmentData.containsKey("notes")) {
                String notes = (String) appointmentData.get("notes");
                existingAppointment.setNotes(notes);
            }

            if (appointmentData.containsKey("status")) {
                String status = (String) appointmentData.get("status");
                if (status != null) {
                    existingAppointment.setStatus(status);
                }
            }

            // Save the updated appointment
            Appointment updated = appointmentService.updateAppointment(existingAppointment);
            return ResponseEntity.ok(updated);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getAppointment(@PathVariable Long id) {
        Optional<Appointment> appointment = Optional.ofNullable(appointmentService.getAppointmentsForPatient(null)
                .stream()
                .filter(a -> a.getId().equals(id))
                .findFirst()
                .orElse(null));

        if (appointment.isPresent()) {
            return ResponseEntity.ok(appointment.get());
        } else {
            return ResponseEntity.notFound().build();
        }
    }

    @GetMapping("/patient/{patientId}")
    public ResponseEntity<List<Appointment>> getPatientAppointments(@PathVariable Long patientId) {
        Optional<User> patient = userService.getUserById(patientId);
        if (patient.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        List<Appointment> appointments = appointmentService.getAppointmentsForPatient(patient.get());
        return ResponseEntity.ok(appointments);
    }

    @GetMapping("/patient/{patientId}/upcoming")
    public ResponseEntity<?> getUpcomingPatientAppointments(@PathVariable Long patientId) {
        try {
            List<Appointment> appointments = appointmentService.getUpcomingAppointmentsForPatient(patientId);
            return ResponseEntity.ok(appointments);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/doctor/{doctorId}")
    public ResponseEntity<List<Appointment>> getDoctorAppointments(@PathVariable Long doctorId) {
        Optional<User> doctor = userService.getUserById(doctorId);
        if (doctor.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        List<Appointment> appointments = appointmentService.getAppointmentsForDoctor(doctor.get());
        return ResponseEntity.ok(appointments);
    }

    @GetMapping("/doctor/{doctorId}/upcoming")
    public ResponseEntity<?> getUpcomingDoctorAppointments(@PathVariable Long doctorId) {
        try {
            List<Appointment> appointments = appointmentService.getUpcomingAppointmentsForDoctor(doctorId);
            return ResponseEntity.ok(appointments);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/status/{status}")
    public ResponseEntity<List<Appointment>> getAppointmentsByStatus(@PathVariable String status) {
        List<Appointment> appointments = appointmentService.getAppointmentsByStatus(status);
        return ResponseEntity.ok(appointments);
    }

    @PostMapping("/{id}/reschedule")
    public ResponseEntity<?> rescheduleAppointment(
            @PathVariable Long id,
            @RequestBody Map<String, String> request) {

        try {
            String dateTimeStr = request.get("newDateTime");
            if (dateTimeStr == null) {
                return ResponseEntity.badRequest().body(Map.of("error", "New date/time is required"));
            }

            LocalDateTime newDateTime = LocalDateTime.parse(dateTimeStr);
            Appointment rescheduled = appointmentService.rescheduleAppointment(id, newDateTime);
            return ResponseEntity.ok(rescheduled);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PutMapping("/{id}/cancel")
    public ResponseEntity<?> cancelAppointment(@PathVariable Long id) {
        boolean cancelled = appointmentService.cancelAppointment(id);
        if (cancelled) {
            return ResponseEntity.ok(Map.of("message", "Appointment cancelled successfully"));
        } else {
            return ResponseEntity.notFound().build();
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteAppointment(@PathVariable Long id) {
        appointmentService.softDeleteAppointment(id);
        return ResponseEntity.ok(Map.of("message", "Appointment deleted successfully"));
    }

    @PostMapping("/send-reminders")
    public ResponseEntity<?> sendAppointmentReminders() {
        appointmentService.sendAppointmentReminders();
        return ResponseEntity.ok(Map.of("message", "Reminders sent for upcoming appointments"));
    }

    // New endpoint for handling appointment conflicts
    @PostMapping("/{id}/conflict")
    public ResponseEntity<?> submitConflict(@PathVariable Long id, @RequestBody Map<String, String> request) {
        try {
            String conflictDescription = request.get("description");
            if (conflictDescription == null || conflictDescription.trim().isEmpty()) {
                return ResponseEntity.badRequest().body(Map.of("error", "Conflict description is required"));
            }

            Appointment updated = appointmentService.submitConflict(id, conflictDescription);
            return ResponseEntity.ok(updated);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    // Admin endpoint to resolve conflicts
    @PostMapping("/{id}/resolve-conflict")
    public ResponseEntity<?> resolveConflict(@PathVariable Long id, @RequestBody Map<String, String> request) {
        try {
            String resolution = request.get("resolution");
            if (resolution == null || resolution.trim().isEmpty()) {
                return ResponseEntity.badRequest().body(Map.of("error", "Resolution description is required"));
            }

            Appointment updated = appointmentService.resolveConflict(id, resolution);
            return ResponseEntity.ok(updated);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    // Admin endpoint to get all appointments with pending conflicts
    @GetMapping("/conflicts/pending")
    public ResponseEntity<?> getPendingConflicts() {
        try {
            List<Appointment> conflictAppointments = appointmentService.getPendingConflictAppointments();
            return ResponseEntity.ok(conflictAppointments);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/book")
    public ResponseEntity<?> bookAppointmentSimplified(@RequestBody Map<String, Object> appointmentData) {
        try {
            // Extract data from the simplified request
            Integer patientId = (Integer) appointmentData.get("patientId");
            Integer doctorId = (Integer) appointmentData.get("doctorId");
            String appointmentDateStr = (String) appointmentData.get("appointmentDate");
            String appointmentType = (String) appointmentData.get("appointmentType");
            String notes = (String) appointmentData.get("notes");
            String status = (String) appointmentData.get("status");

            // Create User objects for patient and doctor
            User patient = new User();
            patient.setId(patientId.longValue());

            User doctor = new User();
            doctor.setId(doctorId.longValue());

            // Create and populate appointment object
            Appointment appointment = new Appointment();
            appointment.setPatient(patient);
            appointment.setDoctor(doctor);
            appointment.setAppointmentDate(LocalDateTime.parse(appointmentDateStr));
            appointment.setAppointmentType(appointmentType);
            appointment.setNotes(notes);
            appointment.setStatus(status != null ? status : "CONFIRMED");
            appointment.setHasConflict(false);
            appointment.setReminderSent(false);
            appointment.setDeleted(false);

            // Book the appointment using the service
            Appointment booked = appointmentService.bookAppointment(appointment);

            return ResponseEntity.status(HttpStatus.CREATED).body(booked);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    /**
     * Get all staff members (filtered by role)
     */
    @GetMapping("/staff/members")
    public ResponseEntity<?> getAllStaffMembers() {
        try {
            List<User> staffMembers = userService.getUsersByRole("STAFF");
            List<Map<String, Object>> staffData = staffMembers.stream().map(staff -> {
                Map<String, Object> data = new HashMap<>();
                data.put("id", staff.getId());
                data.put("fullName", staff.getFullName());
                data.put("email", staff.getEmail());
                data.put("role", staff.getRole());
                return data;
            }).collect(java.util.stream.Collectors.toList());

            return ResponseEntity.ok(staffData);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    /**
     * Get all appointments with staff assignment information
     */
    @GetMapping("/staff-assignments")
    public ResponseEntity<?> getAllAppointmentsWithStaffInfo() {
        try {
            List<Map<String, Object>> appointments = appointmentService.getAllAppointmentsWithStaffInfo();
            return ResponseEntity.ok(appointments);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    /**
     * Assign staff to an appointment
     */
    @PostMapping("/{id}/assign-staff")
    public ResponseEntity<?> assignStaffToAppointment(
            @PathVariable Long id,
            @RequestBody Map<String, Object> request) {

        try {
            Integer staffId = (Integer) request.get("staffId");
            String notes = (String) request.get("notes");

            if (staffId == null) {
                return ResponseEntity.badRequest().body(Map.of("error", "Staff ID is required"));
            }

            Appointment updated = appointmentService.assignStaffToAppointment(id, staffId.longValue(), notes);

            Map<String, Object> response = new HashMap<>();
            response.put("id", updated.getId());
            response.put("assignedStaffId", updated.getAssignedStaff().getId());
            response.put("assignedStaffName", updated.getAssignedStaff().getFullName());
            response.put("assignmentNotes", updated.getAssignmentNotes());
            response.put("message", "Staff assigned successfully");

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    /**
     * Update staff assignment for an appointment
     */
    @PutMapping("/{id}/update-staff-assignment")
    public ResponseEntity<?> updateStaffAssignment(
            @PathVariable Long id,
            @RequestBody Map<String, Object> request) {

        try {
            Integer staffId = (Integer) request.get("staffId");
            String notes = (String) request.get("notes");

            if (staffId == null) {
                return ResponseEntity.badRequest().body(Map.of("error", "Staff ID is required"));
            }

            Appointment updated = appointmentService.assignStaffToAppointment(id, staffId.longValue(), notes);

            Map<String, Object> response = new HashMap<>();
            response.put("id", updated.getId());
            response.put("assignedStaffId", updated.getAssignedStaff().getId());
            response.put("assignedStaffName", updated.getAssignedStaff().getFullName());
            response.put("assignmentNotes", updated.getAssignmentNotes());
            response.put("message", "Staff assignment updated successfully");

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    /**
     * Remove staff assignment from an appointment
     */
    @DeleteMapping("/{id}/remove-staff-assignment")
    public ResponseEntity<?> removeStaffAssignment(@PathVariable Long id) {
        try {
            Appointment updated = appointmentService.removeStaffAssignment(id);
            return ResponseEntity.ok(Map.of("message", "Staff assignment removed successfully"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    /**
     * Get all appointments for scheduling view
     */
    @GetMapping("/all")
    public ResponseEntity<?> getAllAppointments() {
        try {
            List<Appointment> appointments = appointmentService.getAllAppointments();

            List<Map<String, Object>> formattedAppointments = appointments.stream()
                .filter(appointment -> !appointment.isDeleted()) // Exclude deleted appointments
                .map(appointment -> {
                    Map<String, Object> apptData = new HashMap<>();
                    apptData.put("id", appointment.getId());

                    // Patient information
                    if (appointment.getPatient() != null) {
                        apptData.put("patientId", appointment.getPatient().getId());
                        apptData.put("patientName", appointment.getPatient().getFullName());
                    }

                    // Doctor information
                    if (appointment.getDoctor() != null) {
                        apptData.put("doctorId", appointment.getDoctor().getId());
                        apptData.put("doctorName", appointment.getDoctor().getFullName());
                    }

                    // Staff assignment information
                    if (appointment.getAssignedStaff() != null) {
                        apptData.put("assignedStaffId", appointment.getAssignedStaff().getId());
                        apptData.put("assignedStaffName", appointment.getAssignedStaff().getFullName());
                        apptData.put("assignmentNotes", appointment.getAssignmentNotes());
                    }

                    apptData.put("appointmentDate", appointment.getAppointmentDate());
                    apptData.put("status", appointment.getStatus());
                    apptData.put("appointmentType", appointment.getAppointmentType());

                    return apptData;
                })
                .collect(java.util.stream.Collectors.toList());

            return ResponseEntity.ok(formattedAppointments);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    // Direct patient appointment booking endpoint (no authentication required)
    @PostMapping("/public/book")
    public ResponseEntity<?> publicAppointmentBooking(@RequestBody Map<String, Object> appointmentData) {
        try {
            // Extract data from the simplified request
            Integer patientId = (Integer) appointmentData.get("patientId");
            Integer doctorId = (Integer) appointmentData.get("doctorId");
            String appointmentDateStr = (String) appointmentData.get("appointmentDate");
            String appointmentType = (String) appointmentData.get("appointmentType");
            String notes = (String) appointmentData.get("notes");
            String status = (String) appointmentData.get("status");

            // Create User objects for patient and doctor
            User patient = new User();
            patient.setId(patientId.longValue());

            User doctor = new User();
            doctor.setId(doctorId.longValue());

            // Create and populate appointment object
            Appointment appointment = new Appointment();
            appointment.setPatient(patient);
            appointment.setDoctor(doctor);
            appointment.setAppointmentDate(LocalDateTime.parse(appointmentDateStr));
            appointment.setAppointmentType(appointmentType);
            appointment.setNotes(notes);
            appointment.setStatus(status != null ? status : "CONFIRMED");
            appointment.setHasConflict(false);
            appointment.setReminderSent(false);
            appointment.setDeleted(false);

            // Book the appointment using the service
            Appointment booked = appointmentService.bookAppointment(appointment);

            return ResponseEntity.status(HttpStatus.CREATED).body(booked);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
}
