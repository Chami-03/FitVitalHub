package com.fitvitalhub.repositories;

import com.fitvitalhub.entities.DoctorAvailability;
import com.fitvitalhub.entities.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

@Repository
public interface DoctorAvailabilityRepository extends JpaRepository<DoctorAvailability, Long> {

    // Find all availability slots for a specific doctor
    List<DoctorAvailability> findByDoctor(User doctor);

    // Find available slots for a doctor (isAvailable = true)
    List<DoctorAvailability> findByDoctorAndIsAvailableTrue(User doctor);

    // Find recurring weekly availability for a doctor on a specific day
    List<DoctorAvailability> findByDoctorAndTypeAndDayOfWeekAndIsAvailableTrue(
            User doctor, String type, String dayOfWeek);

    // Find single date availability for a doctor on a specific date range
    @Query("SELECT da FROM DoctorAvailability da WHERE da.doctor = :doctor " +
           "AND da.type = 'SINGLE' AND da.isAvailable = true " +
           "AND :date BETWEEN da.startDate AND COALESCE(da.endDate, da.startDate)")
    List<DoctorAvailability> findSingleAvailabilityForDate(
            @Param("doctor") User doctor, @Param("date") LocalDate date);

    // Complex query that mimics the SQL example: check availability for a specific doctor, date, and time
    @Query("SELECT da FROM DoctorAvailability da WHERE da.doctor.id = :doctorId " +
           "AND da.isAvailable = true " +
           "AND ((da.type = 'SINGLE' AND :date BETWEEN da.startDate AND COALESCE(da.endDate, da.startDate)) " +
           "     OR (da.type = 'RECURRING' AND da.dayOfWeek = :dayOfWeek)) " +
           "AND :time BETWEEN da.startTime AND da.endTime")
    List<DoctorAvailability> findAvailabilityForDateTime(
            @Param("doctorId") Long doctorId,
            @Param("date") LocalDate date,
            @Param("dayOfWeek") String dayOfWeek,
            @Param("time") LocalTime time);
}
