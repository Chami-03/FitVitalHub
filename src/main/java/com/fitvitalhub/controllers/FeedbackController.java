package com.fitvitalhub.controllers;

import com.fitvitalhub.entities.Feedback;
import com.fitvitalhub.entities.User;
import com.fitvitalhub.repositories.UserRepository;
import com.fitvitalhub.services.FeedbackService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/feedback")
public class FeedbackController {

    @Autowired
    private FeedbackService feedbackService;

    @Autowired
    private UserRepository userRepository;

    @PostMapping("/submit")
    public ResponseEntity<?> submitFeedback(@RequestBody Feedback feedback, Principal principal) {
        try {
            Optional<User> currentUser = userRepository.findByEmail(principal.getName());
            if (currentUser.isPresent()) {
                feedback.setUser(currentUser.get());
                feedbackService.saveFeedback(feedback);
                return ResponseEntity.ok().build();
            } else {
                return ResponseEntity.badRequest().body("User not found");
            }
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Error submitting feedback: " + e.getMessage());
        }
    }

    @GetMapping("/user-info")
    public ResponseEntity<?> getUserInfo(Principal principal) {
        try {
            Optional<User> currentUser = userRepository.findByEmail(principal.getName());
            if (currentUser.isPresent()) {
                User user = currentUser.get();
                Map<String, Object> response = new HashMap<>();
                response.put("userId", user.getId());
                response.put("fullName", user.getFullName());
                response.put("email", user.getEmail());
                return ResponseEntity.ok(response);
            } else {
                return ResponseEntity.badRequest().body("User not found");
            }
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Error retrieving user info: " + e.getMessage());
        }
    }

    @GetMapping("/doctors")
    public ResponseEntity<?> getAllDoctors() {
        try {
            List<User> doctors = feedbackService.getAllDoctors();
            return ResponseEntity.ok(doctors);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Error retrieving doctors: " + e.getMessage());
        }
    }

    @GetMapping("/user-feedbacks")
    public ResponseEntity<?> getUserFeedbacks(Principal principal) {
        try {
            Optional<User> currentUser = userRepository.findByEmail(principal.getName());
            if (currentUser.isPresent()) {
                List<Feedback> feedbacks = feedbackService.getUserFeedback(currentUser.get().getId());
                return ResponseEntity.ok(feedbacks);
            } else {
                return ResponseEntity.badRequest().body("User not found");
            }
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Error retrieving feedbacks: " + e.getMessage());
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getFeedbackById(@PathVariable Long id, Principal principal) {
        try {
            Optional<Feedback> feedback = feedbackService.getFeedbackById(id);
            Optional<User> currentUser = userRepository.findByEmail(principal.getName());

            if (feedback.isPresent() && currentUser.isPresent()) {
                // Check if the feedback belongs to the current user
                if (feedback.get().getUser().getId().equals(currentUser.get().getId())) {
                    return ResponseEntity.ok(feedback.get());
                } else {
                    return ResponseEntity.status(403).body("Unauthorized access to feedback");
                }
            } else {
                return ResponseEntity.notFound().build();
            }
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Error retrieving feedback: " + e.getMessage());
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateFeedback(@PathVariable Long id, @RequestBody Feedback updatedFeedback, Principal principal) {
        try {
            Optional<Feedback> existingFeedback = feedbackService.getFeedbackById(id);
            Optional<User> currentUser = userRepository.findByEmail(principal.getName());

            if (existingFeedback.isPresent() && currentUser.isPresent()) {
                // Check if the feedback belongs to the current user
                if (existingFeedback.get().getUser().getId().equals(currentUser.get().getId())) {
                    Feedback feedback = existingFeedback.get();
                    feedback.setRating(updatedFeedback.getRating());
                    feedback.setComments(updatedFeedback.getComments());
                    feedback.setReportType(updatedFeedback.getReportType());

                    // If doctor is being updated
                    if (updatedFeedback.getDoctor() != null && updatedFeedback.getDoctor().getId() != null) {
                        Optional<User> doctor = userRepository.findById(updatedFeedback.getDoctor().getId());
                        if (doctor.isPresent()) {
                            feedback.setDoctor(doctor.get());
                        }
                    }

                    feedbackService.updateFeedback(feedback);
                    return ResponseEntity.ok(feedback);
                } else {
                    return ResponseEntity.status(403).body("Unauthorized access to feedback");
                }
            } else {
                return ResponseEntity.notFound().build();
            }
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Error updating feedback: " + e.getMessage());
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteFeedback(@PathVariable Long id, Principal principal) {
        try {
            Optional<Feedback> existingFeedback = feedbackService.getFeedbackById(id);
            Optional<User> currentUser = userRepository.findByEmail(principal.getName());

            if (existingFeedback.isPresent() && currentUser.isPresent()) {
                // Check if the feedback belongs to the current user
                if (existingFeedback.get().getUser().getId().equals(currentUser.get().getId())) {
                    feedbackService.deleteFeedback(id);
                    return ResponseEntity.ok().build();
                } else {
                    return ResponseEntity.status(403).body("Unauthorized access to feedback");
                }
            } else {
                return ResponseEntity.notFound().build();
            }
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Error deleting feedback: " + e.getMessage());
        }
    }
}
