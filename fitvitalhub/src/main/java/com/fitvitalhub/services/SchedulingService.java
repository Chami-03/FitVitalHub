package com.fitvitalhub.services;

import com.fitvitalhub.entities.Appointment;
import com.fitvitalhub.repositories.AppointmentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class SchedulingService {
    @Autowired
    private AppointmentRepository repository;

    public List<Appointment> getDailySchedule(String date) {
        LocalDate localDate = LocalDate.parse(date);
        LocalDateTime start = localDate.atStartOfDay();
        LocalDateTime end = localDate.plusDays(1).atStartOfDay();
        return repository.findAll().stream()
                .filter(a -> a.getAppointmentDate().isAfter(start) && a.getAppointmentDate().isBefore(end))
                .collect(Collectors.toList());
    }

    public List<Appointment> getAllAppointments() {
        // Return all appointments, sorted by date (newest first)
        return repository.findAll().stream()
                .sorted((a1, a2) -> a2.getAppointmentDate().compareTo(a1.getAppointmentDate()))
                .collect(Collectors.toList());
    }

    public Appointment updateAppointment(Long id, Appointment updated) {
        Appointment appointment = repository.findById(id).orElseThrow();
        appointment.setAppointmentDate(updated.getAppointmentDate());
        appointment.setStatus(updated.getStatus());
        return repository.save(appointment);
    }
}