package com.fitvitalhub.repositories;

import com.fitvitalhub.entities.PatientDetails;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PatientDetailsRepository extends JpaRepository<PatientDetails, Long> {
    PatientDetails findByUserId(Long userId);
}
