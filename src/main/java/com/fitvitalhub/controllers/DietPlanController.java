package com.fitvitalhub.controllers;

import com.fitvitalhub.entities.DietPlan;
import com.fitvitalhub.services.DietPlanService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/dietplans")
public class DietPlanController {

    @Autowired
    private DietPlanService dietPlanService;

    @PostMapping
    public ResponseEntity<DietPlan> createDietPlan(@RequestBody Map<String, Object> dietPlanData) {
        return ResponseEntity.ok(dietPlanService.createDietPlan(dietPlanData));
    }

    @GetMapping
    public ResponseEntity<List<DietPlan>> getAllDietPlans() {
        return ResponseEntity.ok(dietPlanService.getAllDietPlans());
    }

    @GetMapping("/patient/{patientId}")
    public ResponseEntity<List<DietPlan>> getDietPlansByPatient(@PathVariable Long patientId) {
        return ResponseEntity.ok(dietPlanService.getDietPlansByPatient(patientId));
    }

    @GetMapping("/current")
    public ResponseEntity<?> getCurrentDietPlan() {
        // Get the currently logged-in user
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String username = authentication.getName();

        // Get the patient's current active diet plan
        Optional<DietPlan> currentPlan = dietPlanService.getCurrentDietPlanForUser(username);

        if (currentPlan.isPresent()) {
            return ResponseEntity.ok(currentPlan.get());
        } else {
            return ResponseEntity.ok(Map.of(
                "message", "No active diet plan found",
                "status", "NO_PLAN"
            ));
        }
    }

    @GetMapping("/history")
    public ResponseEntity<?> getDietPlanHistory() {
        // Get the currently logged-in user
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String username = authentication.getName();

        // Get the patient's diet plan history
        List<DietPlan> planHistory = dietPlanService.getDietPlanHistoryForUser(username);

        return ResponseEntity.ok(planHistory);
    }

    @GetMapping("/{id}")
    public ResponseEntity<DietPlan> getDietPlanById(@PathVariable Long id) {
        return ResponseEntity.ok(dietPlanService.getDietPlanById(id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<DietPlan> updateDietPlan(@PathVariable Long id, @RequestBody Map<String, Object> dietPlanData) {
        return ResponseEntity.ok(dietPlanService.updateDietPlan(id, dietPlanData));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteDietPlan(@PathVariable Long id) {
        dietPlanService.deleteDietPlan(id);
        return ResponseEntity.ok().build();
    }
}
