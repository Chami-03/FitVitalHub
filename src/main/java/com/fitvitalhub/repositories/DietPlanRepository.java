package com.fitvitalhub.repositories;

import com.fitvitalhub.entities.DietPlan;
import com.fitvitalhub.entities.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface DietPlanRepository extends JpaRepository<DietPlan, Long> {
    List<DietPlan> findByPatientAndStatusOrderByAssignedDateDesc(User patient, String status);
    List<DietPlan> findByDietitianAndStatusOrderByAssignedDateDesc(User dietitian, String status);
    List<DietPlan> findByPatientAndStatusIn(User patient, List<String> statuses);
    List<DietPlan> findByStatus(String status);

    // Added new methods for patient diet plan access
    Optional<DietPlan> findTopByPatientAndStatusOrderByAssignedDateDesc(User patient, String status);
    List<DietPlan> findByPatientOrderByAssignedDateDesc(User patient);
}
