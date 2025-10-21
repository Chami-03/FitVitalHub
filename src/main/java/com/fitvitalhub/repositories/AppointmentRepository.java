package com.fitvitalhub.repositories;

import com.fitvitalhub.entities.Appointment;
import com.fitvitalhub.entities.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface AppointmentRepository extends JpaRepository<Appointment, Long> {
    List<Appointment> findByPatient(User patient);
    List<Appointment> findByDoctor(User doctor);
    List<Appointment> findByPatientAndStatus(User patient, String status);
    List<Appointment> findByDoctorAndStatus(User doctor, String status);
    List<Appointment> findByAppointmentDateBetween(LocalDateTime startDate, LocalDateTime endDate);
    List<Appointment> findByPatientAndAppointmentDateAfter(User patient, LocalDateTime date);
    List<Appointment> findByDoctorAndAppointmentDateAfter(User doctor, LocalDateTime date);

    // Added missing methods
    @Query("SELECT a FROM Appointment a WHERE a.doctor.id = :doctorId AND a.appointmentDate BETWEEN :startDate AND :endDate")
    List<Appointment> findDoctorAppointmentsForDateRange(@Param("doctorId") Long doctorId,
                                                     @Param("startDate") LocalDateTime startDate,
                                                     @Param("endDate") LocalDateTime endDate);

    List<Appointment> findByPatientAndIsDeletedFalseOrderByAppointmentDateDesc(User patient);

    List<Appointment> findByDoctorAndIsDeletedFalseOrderByAppointmentDateDesc(User doctor);

    @Query("SELECT a FROM Appointment a WHERE a.status = :status AND a.isDeleted = false")
    List<Appointment> findByStatusAndNotDeleted(@Param("status") String status);

    @Query("SELECT COUNT(a) FROM Appointment a WHERE a.status = :status")
    Long countByStatus(@Param("status") String status);

    @Query("SELECT a FROM Appointment a WHERE a.appointmentDate BETWEEN :startDate AND :endDate AND a.isDeleted = false")
    List<Appointment> findByAppointmentDateBetweenAndIsDeletedFalse(LocalDateTime startDate, LocalDateTime endDate);
}
