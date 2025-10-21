package com.fitvitalhub.repositories;

import com.fitvitalhub.entities.GuideAvailability;
import com.fitvitalhub.entities.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

@Repository
public interface GuideAvailabilityRepository extends JpaRepository<GuideAvailability, Long> {
    List<GuideAvailability> findByGuideAndIsDeletedFalse(User guide);

    List<GuideAvailability> findByProfessionalAndIsDeletedFalse(User professional);

    @Query("SELECT ga FROM GuideAvailability ga WHERE ga.isDeleted = false AND ga.isAvailable = true " +
           "AND ga.guide.id = :guideId " +
           "AND ((ga.type = 'SINGLE' AND :date BETWEEN ga.startDate AND COALESCE(ga.endDate, ga.startDate)) " +
           "OR (ga.type = 'RECURRING' AND ga.dayOfWeek = :dayOfWeek))")
    List<GuideAvailability> findAvailabilityForDateOrDay(Long guideId, LocalDate date, String dayOfWeek);

    @Query("SELECT ga FROM GuideAvailability ga WHERE ga.isDeleted = false AND ga.isAvailable = true " +
           "AND ((ga.type = 'SINGLE' AND :date BETWEEN ga.startDate AND COALESCE(ga.endDate, ga.startDate)) " +
           "OR (ga.type = 'RECURRING' AND ga.dayOfWeek = :dayOfWeek)) " +
           "AND :startTime BETWEEN ga.startTime AND ga.endTime")
    List<GuideAvailability> findAvailableGuides(LocalDate date, String dayOfWeek, LocalTime startTime);

    List<GuideAvailability> findByReminderStatus(String reminderStatus);

    @Query("SELECT ga FROM GuideAvailability ga WHERE ga.guide.id = :doctorId AND ga.dayOfWeek = :dayOfWeek")
    List<GuideAvailability> findByDoctorIdAndDayOfWeek(Long doctorId, String dayOfWeek);
}
