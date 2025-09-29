package com.fitvitalhub.services;

import com.fitvitalhub.entities.DoctorAvailability;
import com.fitvitalhub.entities.User;
import com.fitvitalhub.repositories.DoctorAvailabilityRepository;
import com.fitvitalhub.repositories.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalTime;
import java.time.format.TextStyle;
import java.util.List;
import java.util.Locale;
import java.util.Optional;

@Service
public class DoctorAvailabilityService {

    private final DoctorAvailabilityRepository availabilityRepository;
    private final UserRepository userRepository;

    @Autowired
    public DoctorAvailabilityService(DoctorAvailabilityRepository availabilityRepository, UserRepository userRepository) {
        this.availabilityRepository = availabilityRepository;
        this.userRepository = userRepository;
    }

    /**
     * Fetch all availability slots for a specific doctor
     */
    public List<DoctorAvailability> getDoctorAvailability(Long doctorId) {
        Optional<User> doctor = userRepository.findById(doctorId);
        return doctor.map(availabilityRepository::findByDoctor).orElse(List.of());
    }

    /**
     * Add a new single date availability slot
     */
    @Transactional
    public DoctorAvailability addSingleAvailability(Long doctorId,
                                                  LocalDate startDate,
                                                  LocalDate endDate,
                                                  LocalTime startTime,
                                                  LocalTime endTime,
                                                  String notes) {
        Optional<User> doctorOpt = userRepository.findById(doctorId);
        if (doctorOpt.isEmpty()) {
            throw new IllegalArgumentException("Doctor not found with ID: " + doctorId);
        }

        User doctor = doctorOpt.get();
        if (doctor.getRole() != User.Role.DOCTOR) {
            throw new IllegalArgumentException("User is not a doctor");
        }

        DoctorAvailability availability = new DoctorAvailability();
        availability.setDoctor(doctor);
        availability.setType("SINGLE");
        availability.setStartDate(startDate);
        availability.setEndDate(endDate); // Can be null for single-day slots
        availability.setStartTime(startTime);
        availability.setEndTime(endTime);
        availability.setNotes(notes);
        availability.setIsAvailable(true);

        return availabilityRepository.save(availability);
    }

    /**
     * Add a new recurring weekly availability slot
     */
    @Transactional
    public DoctorAvailability addRecurringAvailability(Long doctorId,
                                                     String dayOfWeek,
                                                     LocalTime startTime,
                                                     LocalTime endTime,
                                                     String notes) {
        Optional<User> doctorOpt = userRepository.findById(doctorId);
        if (doctorOpt.isEmpty()) {
            throw new IllegalArgumentException("Doctor not found with ID: " + doctorId);
        }

        User doctor = doctorOpt.get();
        if (doctor.getRole() != User.Role.DOCTOR) {
            throw new IllegalArgumentException("User is not a doctor");
        }

        DoctorAvailability availability = new DoctorAvailability();
        availability.setDoctor(doctor);
        availability.setType("RECURRING");
        availability.setDayOfWeek(dayOfWeek);
        availability.setStartTime(startTime);
        availability.setEndTime(endTime);
        availability.setNotes(notes);
        availability.setIsAvailable(true);

        return availabilityRepository.save(availability);
    }

    /**
     * Update an existing availability slot
     */
    @Transactional
    public DoctorAvailability updateAvailability(Long availabilityId, DoctorAvailability updatedAvailability) {
        Optional<DoctorAvailability> existingOpt = availabilityRepository.findById(availabilityId);
        if (existingOpt.isEmpty()) {
            throw new IllegalArgumentException("Availability slot not found with ID: " + availabilityId);
        }

        DoctorAvailability existing = existingOpt.get();

        // Only update fields that can be changed (don't change type, etc.)
        if (updatedAvailability.getStartTime() != null) {
            existing.setStartTime(updatedAvailability.getStartTime());
        }
        if (updatedAvailability.getEndTime() != null) {
            existing.setEndTime(updatedAvailability.getEndTime());
        }
        if (updatedAvailability.getNotes() != null) {
            existing.setNotes(updatedAvailability.getNotes());
        }
        if (updatedAvailability.getIsAvailable() != null) {
            existing.setIsAvailable(updatedAvailability.getIsAvailable());
        }

        if ("SINGLE".equals(existing.getType())) {
            if (updatedAvailability.getStartDate() != null) {
                existing.setStartDate(updatedAvailability.getStartDate());
            }
            if (updatedAvailability.getEndDate() != null) {
                existing.setEndDate(updatedAvailability.getEndDate());
            }
        } else if ("RECURRING".equals(existing.getType())) {
            if (updatedAvailability.getDayOfWeek() != null) {
                existing.setDayOfWeek(updatedAvailability.getDayOfWeek());
            }
        }

        return availabilityRepository.save(existing);
    }

    /**
     * Delete an availability slot
     */
    @Transactional
    public void deleteAvailability(Long availabilityId) {
        availabilityRepository.deleteById(availabilityId);
    }

    /**
     * Check if a doctor is available at a specific date and time
     */
    public boolean isDoctorAvailableAt(Long doctorId, LocalDate date, LocalTime time) {
        String dayOfWeek = date.getDayOfWeek().getDisplayName(TextStyle.FULL, Locale.ENGLISH).toUpperCase();

        List<DoctorAvailability> availableSlots = availabilityRepository.findAvailabilityForDateTime(
                doctorId, date, dayOfWeek, time);

        return !availableSlots.isEmpty();
    }

    /**
     * Get all available slots for a doctor on a specific date
     */
    public List<DoctorAvailability> getAvailabilityForDate(Long doctorId, LocalDate date) {
        Optional<User> doctor = userRepository.findById(doctorId);
        if (doctor.isEmpty()) {
            throw new IllegalArgumentException("Doctor not found with ID: " + doctorId);
        }

        String dayOfWeek = date.getDayOfWeek().getDisplayName(TextStyle.FULL, Locale.ENGLISH).toUpperCase();

        // Combine single date slots and recurring weekly slots for the day
        List<DoctorAvailability> singleSlots = availabilityRepository.findSingleAvailabilityForDate(doctor.get(), date);
        List<DoctorAvailability> recurringSlots = availabilityRepository.findByDoctorAndTypeAndDayOfWeekAndIsAvailableTrue(
                doctor.get(), "RECURRING", dayOfWeek);

        singleSlots.addAll(recurringSlots);
        return singleSlots;
    }
}
