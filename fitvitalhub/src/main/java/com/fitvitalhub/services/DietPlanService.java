package com.fitvitalhub.services;

import com.fitvitalhub.entities.DietPlan;
import com.fitvitalhub.entities.User;
import com.fitvitalhub.repositories.DietPlanRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.Arrays;
import java.util.List;
import java.util.Optional;

@Service
public class DietPlanService {

    @Autowired
    private DietPlanRepository dietPlanRepository;

    public DietPlan createDietPlan(DietPlan dietPlan) {
        return dietPlanRepository.save(dietPlan);
    }

    public Optional<DietPlan> getDietPlanById(Long id) {
        return dietPlanRepository.findById(id);
    }

    public List<DietPlan> getActiveDietPlansForPatient(User patient) {
        return dietPlanRepository.findByPatientAndStatusOrderByAssignedDateDesc(patient, "ACTIVE");
    }

    public List<DietPlan> getAllDietPlansForPatient(User patient) {
        List<String> statuses = Arrays.asList("ACTIVE", "ARCHIVED", "DRAFT");
        return dietPlanRepository.findByPatientAndStatusIn(patient, statuses);
    }

    public List<DietPlan> getDietPlansByDietitian(User dietitian) {
        return dietPlanRepository.findByDietitianAndStatusOrderByAssignedDateDesc(dietitian, "ACTIVE");
    }

    public DietPlan updateDietPlan(DietPlan dietPlan) {
        // Increment version automatically on update
        dietPlan.setVersion(dietPlan.getVersion() + 1);
        return dietPlanRepository.save(dietPlan);
    }

    public boolean addFeedbackToDietPlan(Long dietPlanId, String feedback) {
        Optional<DietPlan> dietPlanOpt = dietPlanRepository.findById(dietPlanId);

        if (dietPlanOpt.isPresent()) {
            DietPlan dietPlan = dietPlanOpt.get();
            dietPlan.setFeedback(feedback);
            dietPlanRepository.save(dietPlan);
            return true;
        }

        return false;
    }

    public boolean archiveDietPlan(Long dietPlanId) {
        Optional<DietPlan> dietPlanOpt = dietPlanRepository.findById(dietPlanId);

        if (dietPlanOpt.isPresent()) {
            DietPlan dietPlan = dietPlanOpt.get();
            dietPlan.setStatus("ARCHIVED");
            dietPlanRepository.save(dietPlan);
            return true;
        }

        return false;
    }

    public boolean deleteDietPlan(Long dietPlanId) {
        Optional<DietPlan> dietPlanOpt = dietPlanRepository.findById(dietPlanId);

        if (dietPlanOpt.isPresent()) {
            dietPlanRepository.deleteById(dietPlanId);
            return true;
        }

        return false;
    }
}
