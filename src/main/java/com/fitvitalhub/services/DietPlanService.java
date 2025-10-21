package com.fitvitalhub.services;

import com.fitvitalhub.entities.DietPlan;
import com.fitvitalhub.entities.User;
import com.fitvitalhub.repositories.DietPlanRepository;
import com.fitvitalhub.repositories.UserRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.NoSuchElementException;
import java.util.Optional;

@Service
public class DietPlanService {

    @Autowired
    private DietPlanRepository dietPlanRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ObjectMapper objectMapper;

    public DietPlan createDietPlan(Map<String, Object> dietPlanData) {
        DietPlan dietPlan = new DietPlan();

        Long dietitianId = Long.valueOf(dietPlanData.get("dietitianId").toString());
        Long patientId = Long.valueOf(dietPlanData.get("patientId").toString());

        User dietitian = userRepository.findById(dietitianId)
                .orElseThrow(() -> new NoSuchElementException("Dietitian not found"));
        User patient = userRepository.findById(patientId)
                .orElseThrow(() -> new NoSuchElementException("Patient not found"));

        dietPlan.setDietitian(dietitian);
        dietPlan.setPatient(patient);
        dietPlan.setPlanDetails(objectMapper.valueToTree(dietPlanData).toString());
        dietPlan.setAssignedDate(LocalDate.now());
        dietPlan.setStatus("ACTIVE");

        return dietPlanRepository.save(dietPlan);
    }

    public List<DietPlan> getAllDietPlans() {
        return dietPlanRepository.findAll();
    }

    public List<DietPlan> getDietPlansByPatient(Long patientId) {
        User patient = userRepository.findById(patientId)
                .orElseThrow(() -> new NoSuchElementException("Patient not found"));
        return dietPlanRepository.findByPatientAndStatusOrderByAssignedDateDesc(patient, "ACTIVE");
    }

    public DietPlan getDietPlanById(Long id) {
        return dietPlanRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Diet plan not found"));
    }

    public DietPlan updateDietPlan(Long id, Map<String, Object> dietPlanData) {
        DietPlan dietPlan = dietPlanRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Diet plan not found"));

        // Check if patient has been changed and update the association if needed
        if (dietPlanData.containsKey("patientId")) {
            Long patientId = Long.valueOf(dietPlanData.get("patientId").toString());
            // Only update if patient ID has changed
            if (!patientId.equals(dietPlan.getPatient().getId())) {
                User newPatient = userRepository.findById(patientId)
                        .orElseThrow(() -> new NoSuchElementException("Patient not found with ID: " + patientId));
                dietPlan.setPatient(newPatient);
            }
        }

        // Update the dietitian if changed
        if (dietPlanData.containsKey("dietitianId")) {
            Long dietitianId = Long.valueOf(dietPlanData.get("dietitianId").toString());
            // Only update if dietitian ID has changed
            if (!dietitianId.equals(dietPlan.getDietitian().getId())) {
                User newDietitian = userRepository.findById(dietitianId)
                        .orElseThrow(() -> new NoSuchElementException("Dietitian not found with ID: " + dietitianId));
                dietPlan.setDietitian(newDietitian);
            }
        }

        dietPlan.setPlanDetails(objectMapper.valueToTree(dietPlanData).toString());
        dietPlan.setVersion(dietPlan.getVersion() + 1);

        return dietPlanRepository.save(dietPlan);
    }

    public void deleteDietPlan(Long id) {
        DietPlan dietPlan = dietPlanRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Diet plan not found"));
        // Delete the diet plan completely from the database instead of just changing status
        dietPlanRepository.delete(dietPlan);
    }

    public Optional<DietPlan> getCurrentDietPlanForUser(String username) {
        // Find the user by email (username)
        User patient = userRepository.findByEmail(username)
                .orElseThrow(() -> new NoSuchElementException("User not found with email: " + username));

        // Find the most recent active diet plan for this patient
        return dietPlanRepository.findTopByPatientAndStatusOrderByAssignedDateDesc(patient, "ACTIVE");
    }

    public List<DietPlan> getDietPlanHistoryForUser(String username) {
        // Find the user by email (username)
        User patient = userRepository.findByEmail(username)
                .orElseThrow(() -> new NoSuchElementException("User not found with email: " + username));

        // Return all diet plans for this patient, ordered by assigned date descending
        return dietPlanRepository.findByPatientOrderByAssignedDateDesc(patient);
    }
}
