package com.fitvitalhub.services;

import com.fitvitalhub.entities.DefaultTimeSlot;
import com.fitvitalhub.repositories.DefaultTimeSlotRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;

@Service
public class DefaultTimeSlotService {

    @Autowired
    private DefaultTimeSlotRepository defaultTimeSlotRepository;

    @Autowired
    private AppointmentService appointmentService;

    /**
     * Get all active default time slots
     */
    public List<DefaultTimeSlot> getAllActiveTimeSlots() {
        return defaultTimeSlotRepository.findByIsActiveTrueOrderByWeekdayAscStartTimeAsc();
    }

    /**
     * Get available time slots for a specific doctor on a given date
     */
    public List<LocalDateTime> getAvailableSlotsForDate(Long doctorId, LocalDate date) {
        // Get day of week (1 = Monday, 7 = Sunday)
        int dayOfWeek = date.getDayOfWeek().getValue();

        // Get default time slots for this day of week
        List<DefaultTimeSlot> defaultSlots = defaultTimeSlotRepository.findByWeekdayAndIsActiveTrue(dayOfWeek);

        // Convert to actual datetime slots for the given date
        List<LocalDateTime> dateTimeSlots = new ArrayList<>();
        for (DefaultTimeSlot slot : defaultSlots) {
            LocalDateTime slotDateTime = LocalDateTime.of(date, slot.getStartTime());
            dateTimeSlots.add(slotDateTime);
        }

        // Filter out slots that are already booked for this doctor
        return appointmentService.filterAvailableSlots(doctorId, dateTimeSlots);
    }

    /**
     * Get available time slots for the next N days for a doctor
     */
    public List<LocalDateTime> getAvailableSlotsForNextDays(Long doctorId, int days) {
        List<LocalDateTime> allAvailableSlots = new ArrayList<>();
        LocalDate currentDate = LocalDate.now();

        for (int i = 0; i < days; i++) {
            LocalDate date = currentDate.plusDays(i);
            allAvailableSlots.addAll(getAvailableSlotsForDate(doctorId, date));
        }

        return allAvailableSlots;
    }

    /**
     * Initialize default time slots if none exist
     */
    public void initializeDefaultTimeSlots() {
        if (defaultTimeSlotRepository.count() == 0) {
            List<DefaultTimeSlot> defaultSlots = new ArrayList<>();

            // Monday to Friday, 9 AM to 5 PM, 1-hour slots
            for (int day = 1; day <= 5; day++) {
                for (int hour = 9; hour < 17; hour++) {
                    DefaultTimeSlot slot = new DefaultTimeSlot();
                    slot.setWeekday(day);
                    slot.setStartTime(LocalTime.of(hour, 0));
                    slot.setEndTime(LocalTime.of(hour + 1, 0));
                    slot.setActive(true);
                    defaultSlots.add(slot);
                }
            }

            defaultTimeSlotRepository.saveAll(defaultSlots);
        }
    }
}
