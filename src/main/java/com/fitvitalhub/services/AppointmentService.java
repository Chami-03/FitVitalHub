package com.fitvitalhub.services;

import com.fitvitalhub.entities.Appointment;
import com.fitvitalhub.entities.GuideAvailability;
import com.fitvitalhub.entities.User;
import com.fitvitalhub.repositories.AppointmentRepository;
import com.fitvitalhub.repositories.GuideAvailabilityRepository;
import com.fitvitalhub.repositories.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.DayOfWeek;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class AppointmentService {

    @Autowired
    private AppointmentRepository appointmentRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private GuideAvailabilityRepository availabilityRepository;

    @Autowired
    private EmailService emailService;

    private static final DateTimeFormatter FORMATTER = DateTimeFormatter.ofPattern("MMMM d, yyyy 'at' h:mm a");

    public Appointment bookAppointment(Appointment appointment) {
        // Note: Doctor availability check removed as per requirements
        // Patients can directly book appointments, and doctors can submit conflicts if needed

        Appointment savedAppointment = appointmentRepository.save(appointment);

        // Send confirmation email to patient
        Optional<User> patientOpt = userRepository.findById(appointment.getPatient().getId());
        if (patientOpt.isPresent()) {
            User patient = patientOpt.get();
            String appointmentDetails = createAppointmentDetailsString(savedAppointment);
            emailService.sendAppointmentConfirmationEmail(patient.getEmail(), appointmentDetails);
        }

        return savedAppointment;
    }

    /**
     * Update an existing appointment
     *
     * @param appointment The appointment with updated fields
     * @return The updated appointment
     */
    public Appointment updateAppointment(Appointment appointment) {
        // Validate the appointment exists
        if (appointment.getId() == null || !appointmentRepository.existsById(appointment.getId())) {
            throw new RuntimeException("Cannot update non-existent appointment");
        }

        // Save the updated appointment
        Appointment updatedAppointment = appointmentRepository.save(appointment);

        // Send notification email to patient if available
        try {
            if (appointment.getPatient() != null && appointment.getPatient().getId() != null) {
                Optional<User> patientOpt = userRepository.findById(appointment.getPatient().getId());
                if (patientOpt.isPresent()) {
                    User patient = patientOpt.get();
                    String appointmentDetails = createAppointmentDetailsString(updatedAppointment);
                    emailService.sendAppointmentConfirmationEmail(patient.getEmail(),
                            "Your appointment has been updated.\n" + appointmentDetails);
                }
            }
        } catch (Exception e) {
            // Log error but don't prevent the update from completing
            System.err.println("Failed to send appointment update notification: " + e.getMessage());
        }

        return updatedAppointment;
    }

    public Appointment rescheduleAppointment(Long appointmentId, LocalDateTime newDateTime) {
        Optional<Appointment> appointmentOpt = appointmentRepository.findById(appointmentId);

        if (appointmentOpt.isEmpty()) {
            throw new RuntimeException("Appointment not found");
        }

        Appointment oldAppointment = appointmentOpt.get();

        // Check if new time is available
        boolean isAvailable = checkDoctorAvailability(
                oldAppointment.getDoctor().getId(),
                newDateTime
        );

        if (!isAvailable) {
            throw new RuntimeException("The selected time is not available");
        }

        // Create new appointment as a reschedule
        Appointment newAppointment = new Appointment();
        newAppointment.setPatient(oldAppointment.getPatient());
        newAppointment.setDoctor(oldAppointment.getDoctor());
        newAppointment.setAppointmentDate(newDateTime);
        newAppointment.setStatus("CONFIRMED");
        newAppointment.setRescheduledFrom(oldAppointment);

        // Mark old appointment as cancelled
        oldAppointment.setStatus("CANCELLED");
        appointmentRepository.save(oldAppointment);

        // Save new appointment
        Appointment savedAppointment = appointmentRepository.save(newAppointment);

        // Send notification email to patient
        Optional<User> patientOpt = userRepository.findById(oldAppointment.getPatient().getId());
        if (patientOpt.isPresent()) {
            User patient = patientOpt.get();
            String appointmentDetails = createAppointmentDetailsString(savedAppointment);
            emailService.sendAppointmentConfirmationEmail(patient.getEmail(),
                    "Your appointment has been rescheduled.\n" + appointmentDetails);
        }

        return savedAppointment;
    }

    // Filter available slots based on existing appointments
    public List<LocalDateTime> filterAvailableSlots(Long doctorId, List<LocalDateTime> timeSlots) {
        if (timeSlots.isEmpty()) {
            return timeSlots;
        }

        // Find start and end of the date range
        LocalDateTime startDate = timeSlots.stream().min(LocalDateTime::compareTo).orElse(timeSlots.get(0));
        LocalDateTime endDate = timeSlots.stream().max(LocalDateTime::compareTo).orElse(timeSlots.get(timeSlots.size() - 1));

        // Add 1 hour to the end date to include the last slot
        endDate = endDate.plusHours(1);

        // Find existing appointments in this date range
        List<Appointment> existingAppointments = appointmentRepository.findDoctorAppointmentsForDateRange(
                doctorId, startDate, endDate
        );

        // Filter out time slots that overlap with existing appointments
        return timeSlots.stream()
                .filter(slot -> existingAppointments.stream()
                        .noneMatch(appointment -> {
                            // Check if slot overlaps with appointment
                            LocalDateTime apptStart = appointment.getAppointmentDate();
                            LocalDateTime apptEnd = apptStart.plusHours(1); // Assuming 1 hour appointments
                            LocalDateTime slotEnd = slot.plusHours(1);

                            return !(slot.isEqual(apptEnd) || slotEnd.isEqual(apptStart) ||
                                    slot.isAfter(apptEnd) || slotEnd.isBefore(apptStart));
                        }))
                .collect(Collectors.toList());
    }

    public List<Appointment> getUpcomingAppointmentsForPatient(Long patientId) {
        User patient = new User();
        patient.setId(patientId);

        return appointmentRepository.findByPatientAndIsDeletedFalseOrderByAppointmentDateDesc(patient).stream()
                .filter(appointment -> appointment.getAppointmentDate().isAfter(LocalDateTime.now()))
                .collect(Collectors.toList());
    }

    public List<Appointment> getUpcomingAppointmentsForDoctor(Long doctorId) {
        User doctor = new User();
        doctor.setId(doctorId);

        return appointmentRepository.findByDoctorAndIsDeletedFalseOrderByAppointmentDateDesc(doctor).stream()
                .filter(appointment -> appointment.getAppointmentDate().isAfter(LocalDateTime.now()))
                .collect(Collectors.toList());
    }

    // Conflict management methods
    public Appointment submitConflict(Long appointmentId, String conflictDescription) {
        Optional<Appointment> appointmentOpt = appointmentRepository.findById(appointmentId);

        if (appointmentOpt.isEmpty()) {
            throw new RuntimeException("Appointment not found");
        }

        Appointment appointment = appointmentOpt.get();
        appointment.setHasConflict(true);
        appointment.setConflictDescription(conflictDescription);
        appointment.setConflictStatus("PENDING");

        return appointmentRepository.save(appointment);
    }

    public Appointment resolveConflict(Long appointmentId, String resolution) {
        Optional<Appointment> appointmentOpt = appointmentRepository.findById(appointmentId);

        if (appointmentOpt.isEmpty()) {
            throw new RuntimeException("Appointment not found");
        }

        Appointment appointment = appointmentOpt.get();
        appointment.setConflictStatus("RESOLVED");
        appointment.setConflictResolution(resolution);

        return appointmentRepository.save(appointment);
    }

    public List<Appointment> getPendingConflictAppointments() {
        return appointmentRepository.findByStatusAndNotDeleted("PENDING_CONFLICT");
    }

    private boolean checkDoctorAvailability(Long doctorId, LocalDateTime dateTime) {
        // Check if there's already an appointment at this time
        List<Appointment> existingAppointments = appointmentRepository.findDoctorAppointmentsForDateRange(
                doctorId,
                dateTime,
                dateTime.plusHours(1) // Assuming 1 hour appointments
        );

        if (!existingAppointments.isEmpty()) {
            return false;
        }

        // Check doctor's availability schedule
        DayOfWeek dayOfWeek = dateTime.getDayOfWeek();
        List<GuideAvailability> doctorAvailabilities = availabilityRepository.findByDoctorIdAndDayOfWeek(
                doctorId,
                dayOfWeek.toString()
        );

        if (doctorAvailabilities.isEmpty()) {
            // If no specific availability is defined, use default time slots
            // Default working hours: 9 AM to 5 PM, Monday to Friday
            if (dayOfWeek.getValue() >= 1 && dayOfWeek.getValue() <= 5) {
                int hour = dateTime.getHour();
                return hour >= 9 && hour < 17;
            }
            return false;
        }

        // Check if appointment time falls within any of the doctor's available slots
        for (GuideAvailability availability : doctorAvailabilities) {
            if (isTimeWithinRange(dateTime.toLocalTime(), availability.getStartTime(), availability.getEndTime())) {
                return true;
            }
        }

        return false;
    }

    private boolean isTimeWithinRange(java.time.LocalTime time, java.time.LocalTime start, java.time.LocalTime end) {
        return (!time.isBefore(start) && time.isBefore(end));
    }

    private String createAppointmentDetailsString(Appointment appointment) {
        return "Doctor: " + appointment.getDoctor().getFullName() + "\n" +
                "Date/Time: " + appointment.getAppointmentDate().format(FORMATTER) + "\n" +
                "Status: " + appointment.getStatus();
    }

    public List<Appointment> getAppointmentsForPatient(User patient) {
        if (patient == null) {
            return new ArrayList<>();
        }
        return appointmentRepository.findByPatientAndIsDeletedFalseOrderByAppointmentDateDesc(patient);
    }

    public List<Appointment> getAppointmentsForDoctor(User doctor) {
        if (doctor == null) {
            return new ArrayList<>();
        }
        return appointmentRepository.findByDoctorAndIsDeletedFalseOrderByAppointmentDateDesc(doctor);
    }

    public List<Appointment> getAppointmentsByStatus(String status) {
        return appointmentRepository.findByStatusAndNotDeleted(status);
    }

    public boolean cancelAppointment(Long appointmentId) {
        Optional<Appointment> appointmentOpt = appointmentRepository.findById(appointmentId);

        if (appointmentOpt.isEmpty()) {
            return false;
        }

        Appointment appointment = appointmentOpt.get();
        appointment.setStatus("CANCELLED");

        // Send cancellation notification
        try {
            User patient = appointment.getPatient();
            String appointmentDetails = createAppointmentDetailsString(appointment);
            emailService.sendAppointmentConfirmationEmail(patient.getEmail(),
                    "Your appointment has been cancelled.\n" + appointmentDetails);
        } catch (Exception e) {
            // Log the error but continue with the cancellation
            System.err.println("Failed to send cancellation email: " + e.getMessage());
        }

        appointmentRepository.save(appointment);
        return true;
    }

    public void softDeleteAppointment(Long appointmentId) {
        Optional<Appointment> appointmentOpt = appointmentRepository.findById(appointmentId);

        if (appointmentOpt.isPresent()) {
            Appointment appointment = appointmentOpt.get();

            appointment.setDeleted(true);
            appointment.setStatus("DELETED"); // Also update status for better tracking
            appointmentRepository.save(appointment);

            // Notify the patient if possible
            try {
                if (appointment.getPatient() != null && appointment.getPatient().getId() != null) {
                    Optional<User> patientOpt = userRepository.findById(appointment.getPatient().getId());
                    if (patientOpt.isPresent()) {
                        User patient = patientOpt.get();
                        String appointmentDetails = createAppointmentDetailsString(appointment);
                        emailService.sendAppointmentConfirmationEmail(patient.getEmail(),
                                "Your appointment has been deleted.\n" + appointmentDetails);
                    }
                }
            } catch (Exception e) {
                // Log error but continue with deletion
                System.err.println("Failed to send appointment deletion notification: " + e.getMessage());
            }
        }
    }

    public Optional<Appointment> getAppointmentById(Long id) {
        return appointmentRepository.findById(id);
    }

    public void sendAppointmentReminders() {
        // Find appointments happening in the next 24 hours
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime tomorrow = now.plusDays(1);

        List<Appointment> upcomingAppointments = appointmentRepository
                .findByAppointmentDateBetweenAndIsDeletedFalse(now, tomorrow);

        for (Appointment appointment : upcomingAppointments) {
            try {
                User patient = appointment.getPatient();
                String appointmentDetails = createAppointmentDetailsString(appointment);
                emailService.sendAppointmentConfirmationEmail(patient.getEmail(),
                        "Reminder: You have an upcoming appointment.\n" + appointmentDetails);
            } catch (Exception e) {
                // Log the error but continue with other reminders
                System.err.println("Failed to send reminder email: " + e.getMessage());
            }
        }
    }

    /**
     * Get all appointments with their staff assignment information
     * Used for admin staff scheduling view
     */
    public List<Map<String, Object>> getAllAppointmentsWithStaffInfo() {
        List<Appointment> appointments = appointmentRepository.findAll();

        return appointments.stream().map(appointment -> {
            Map<String, Object> appointmentData = new HashMap<>();
            appointmentData.put("id", appointment.getId());

            // Patient information
            if (appointment.getPatient() != null) {
                appointmentData.put("patientId", appointment.getPatient().getId());
                appointmentData.put("patientName", appointment.getPatient().getFullName());
            }

            // Doctor information
            if (appointment.getDoctor() != null) {
                appointmentData.put("doctorId", appointment.getDoctor().getId());
                appointmentData.put("doctorName", appointment.getDoctor().getFullName());
            }

            // Staff assignment information
            if (appointment.getAssignedStaff() != null) {
                appointmentData.put("assignedStaffId", appointment.getAssignedStaff().getId());
                appointmentData.put("assignedStaffName", appointment.getAssignedStaff().getFullName());
                appointmentData.put("assignmentNotes", appointment.getAssignmentNotes());
            }

            appointmentData.put("appointmentDate", appointment.getAppointmentDate());
            appointmentData.put("status", appointment.getStatus());
            appointmentData.put("appointmentType", appointment.getAppointmentType());

            return appointmentData;
        }).collect(Collectors.toList());
    }

    /**
     * Assign a staff member to an appointment
     */
    public Appointment assignStaffToAppointment(Long appointmentId, Long staffId, String notes) {
        Optional<Appointment> appointmentOpt = appointmentRepository.findById(appointmentId);
        if (appointmentOpt.isEmpty()) {
            throw new RuntimeException("Appointment not found");
        }

        Optional<User> staffOpt = userRepository.findById(staffId);
        if (staffOpt.isEmpty()) {
            throw new RuntimeException("Staff member not found");
        }

        Appointment appointment = appointmentOpt.get();
        User staff = staffOpt.get();

        appointment.setAssignedStaff(staff);
        appointment.setAssignmentNotes(notes);

        return appointmentRepository.save(appointment);
    }

    /**
     * Remove staff assignment from an appointment
     */
    public Appointment removeStaffAssignment(Long appointmentId) {
        Optional<Appointment> appointmentOpt = appointmentRepository.findById(appointmentId);
        if (appointmentOpt.isEmpty()) {
            throw new RuntimeException("Appointment not found");
        }

        Appointment appointment = appointmentOpt.get();

        appointment.setAssignedStaff(null);
        appointment.setAssignmentNotes(null);

        return appointmentRepository.save(appointment);
    }

    /**
     * Get all appointments (not deleted)
     */
    public List<Appointment> getAllAppointments() {
        return appointmentRepository.findAll().stream()
            .filter(appointment -> !appointment.isDeleted())
            .collect(Collectors.toList());
    }
}
