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
import java.util.List;
import java.util.Optional;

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
        // Validate doctor availability
        boolean isAvailable = checkDoctorAvailability(
                appointment.getDoctor().getId(),
                appointment.getAppointmentDate()
        );

        if (!isAvailable) {
            throw new RuntimeException("The selected doctor is not available at this time");
        }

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

    public boolean cancelAppointment(Long appointmentId) {
        Optional<Appointment> appointmentOpt = appointmentRepository.findById(appointmentId);

        if (appointmentOpt.isPresent()) {
            Appointment appointment = appointmentOpt.get();
            appointment.setStatus("CANCELLED");
            appointmentRepository.save(appointment);

            // Notify patient about cancellation
            Optional<User> patientOpt = userRepository.findById(appointment.getPatient().getId());
            if (patientOpt.isPresent()) {
                User patient = patientOpt.get();
                emailService.sendAppointmentConfirmationEmail(patient.getEmail(),
                        "Your appointment scheduled for " +
                        appointment.getAppointmentDate().format(FORMATTER) +
                        " has been cancelled.");
            }

            return true;
        }

        return false;
    }

    public void softDeleteAppointment(Long appointmentId) {
        Optional<Appointment> appointmentOpt = appointmentRepository.findById(appointmentId);

        appointmentOpt.ifPresent(appointment -> {
            appointment.setDeleted(true);
            appointmentRepository.save(appointment);
        });
    }

    public List<Appointment> getAppointmentsForPatient(User patient) {
        return appointmentRepository.findByPatientAndIsDeletedFalseOrderByAppointmentDateDesc(patient);
    }

    public List<Appointment> getAppointmentsForDoctor(User doctor) {
        return appointmentRepository.findByDoctorAndIsDeletedFalseOrderByAppointmentDateDesc(doctor);
    }

    public List<Appointment> getAppointmentsByStatus(String status) {
        return appointmentRepository.findByStatusAndNotDeleted(status);
    }

    public void sendAppointmentReminders() {
        // Get appointments happening in the next 24 hours that haven't had reminders sent
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime tomorrow = now.plusDays(1);

        List<Appointment> upcomingAppointments = appointmentRepository
                .findByAppointmentDateBetweenAndIsDeletedFalse(now, tomorrow);

        for (Appointment appointment : upcomingAppointments) {
            if (!appointment.isReminderSent()) {
                // Send reminder email to patient
                Optional<User> patientOpt = userRepository.findById(appointment.getPatient().getId());
                if (patientOpt.isPresent()) {
                    User patient = patientOpt.get();
                    String appointmentDetails = createAppointmentDetailsString(appointment);
                    emailService.sendAppointmentReminderEmail(patient.getEmail(), appointmentDetails);

                    // Mark reminder as sent
                    appointment.setReminderSent(true);
                    appointmentRepository.save(appointment);
                }
            }
        }
    }

    private boolean checkDoctorAvailability(Long doctorId, LocalDateTime dateTime) {
        // Get day of week as string
        String dayOfWeek = dateTime.getDayOfWeek().toString();

        List<GuideAvailability> availabilities = availabilityRepository.findAvailabilityForDateOrDay(
                doctorId,
                dateTime.toLocalDate(),
                dayOfWeek
        );

        // Check if there are any conflicting appointments already
        LocalDateTime rangeStart = dateTime.minusMinutes(30);
        LocalDateTime rangeEnd = dateTime.plusMinutes(30);

        List<Appointment> existingAppointments = appointmentRepository.findDoctorAppointmentsForDateRange(
                doctorId,
                rangeStart,
                rangeEnd
        );

        // Doctor is available if there's an availability slot and no conflicting appointments
        return !availabilities.isEmpty() && existingAppointments.isEmpty();
    }

    private String createAppointmentDetailsString(Appointment appointment) {
        return "Doctor: " + appointment.getDoctor().getFullName() + "\n" +
                "Date and Time: " + appointment.getAppointmentDate().format(FORMATTER) + "\n" +
                "Status: " + appointment.getStatus();
    }
}
