package com.fitvitalhub.services;

import com.fitvitalhub.entities.GuideAvailability;
import com.fitvitalhub.entities.User;
import com.fitvitalhub.repositories.GuideAvailabilityRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.format.TextStyle;
import java.util.List;
import java.util.Locale;
import java.util.Optional;

@Service
public class GuideAvailabilityService {

    @Autowired
    private GuideAvailabilityRepository guideAvailabilityRepository;

    @Autowired
    private EmailService emailService;

    public GuideAvailability addAvailability(GuideAvailability availability) {
        return guideAvailabilityRepository.save(availability);
    }

    public Optional<GuideAvailability> getAvailabilityById(Long id) {
        return guideAvailabilityRepository.findById(id);
    }

    public List<GuideAvailability> getAvailabilityByGuide(User guide) {
        return guideAvailabilityRepository.findByGuideAndIsDeletedFalse(guide);
    }

    public List<GuideAvailability> getAvailabilityByProfessional(User professional) {
        return guideAvailabilityRepository.findByProfessionalAndIsDeletedFalse(professional);
    }

    public List<GuideAvailability> getAvailabilityForDate(Long guideId, LocalDate date) {
        String dayOfWeekName = date.getDayOfWeek().getDisplayName(TextStyle.FULL, Locale.ENGLISH).toUpperCase();
        return guideAvailabilityRepository.findAvailabilityForDateOrDay(guideId, date, dayOfWeekName);
    }

    public List<GuideAvailability> findAvailableProfessionals(LocalDate date, LocalTime startTime) {
        String dayOfWeekName = date.getDayOfWeek().getDisplayName(TextStyle.FULL, Locale.ENGLISH).toUpperCase();
        return guideAvailabilityRepository.findAvailableGuides(date, dayOfWeekName, startTime);
    }

    public GuideAvailability updateAvailability(GuideAvailability availability) {
        return guideAvailabilityRepository.save(availability);
    }

    public boolean removeAvailability(Long availabilityId) {
        Optional<GuideAvailability> availabilityOpt = guideAvailabilityRepository.findById(availabilityId);

        if (availabilityOpt.isPresent()) {
            GuideAvailability availability = availabilityOpt.get();
            availability.setDeleted(true);
            guideAvailabilityRepository.save(availability);
            return true;
        }

        return false;
    }

    public void sendAvailabilityReminders() {
        List<GuideAvailability> pendingReminders = guideAvailabilityRepository.findByReminderStatus("PENDING");

        for (GuideAvailability availability : pendingReminders) {
            // Send reminder to guide/professional
            if (availability.getProfessional() != null && availability.getProfessional().getEmail() != null) {
                String reminderText = createAvailabilityReminderText(availability);
                emailService.sendAppointmentReminderEmail(availability.getProfessional().getEmail(), reminderText);

                // Update reminder status
                availability.setReminderStatus("SENT");
                guideAvailabilityRepository.save(availability);
            }
        }
    }

    private String createAvailabilityReminderText(GuideAvailability availability) {
        if ("SINGLE".equals(availability.getType())) {
            return "You have availability scheduled for " + availability.getStartDate() +
                   " from " + availability.getStartTime() + " to " + availability.getEndTime();
        } else {
            return "You have recurring availability scheduled every " + availability.getDayOfWeek() +
                   " from " + availability.getStartTime() + " to " + availability.getEndTime();
        }
    }
}
