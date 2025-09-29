package com.fitvitalhub.services;

import com.fitvitalhub.entities.PatientDetails;
import com.fitvitalhub.entities.User;
import com.fitvitalhub.repositories.PatientDetailsRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class PatientDetailsService {

    @Autowired
    private PatientDetailsRepository patientDetailsRepository;

    /**
     * Save patient health details for a newly registered patient
     */
    @Transactional
    public void savePatientDetails(User user, Integer age, Double weight, Double height, String medicalConditions) {
        if (user == null || user.getId() == null) {
            throw new IllegalArgumentException("User must be saved before adding patient details");
        }

        if (user.getRole() != User.Role.PATIENT) {
            throw new IllegalArgumentException("Only users with PATIENT role can have patient details");
        }

        PatientDetails patientDetails = new PatientDetails();
        patientDetails.setUserId(user.getId());
        patientDetails.setAge(age);
        patientDetails.setWeight(weight);
        patientDetails.setHeight(height);
        patientDetails.setMedicalConditions(medicalConditions);

        // BMI will be auto-calculated in the entity's @PrePersist method
        patientDetailsRepository.save(patientDetails);
    }

    /**
     * Get patient details for a specific user
     */
    public PatientDetails getPatientDetailsByUserId(Long userId) {
        return patientDetailsRepository.findByUserId(userId);
    }

    /**
     * Update patient health details
     */
    @Transactional
    public void updatePatientDetails(Long userId, Integer age, Double weight, Double height, String medicalConditions) {
        PatientDetails patientDetails = patientDetailsRepository.findByUserId(userId);

        if (patientDetails == null) {
            // Create new details if they don't exist yet
            patientDetails = new PatientDetails();
            patientDetails.setUserId(userId);
        }

        patientDetails.setAge(age);
        patientDetails.setWeight(weight);
        patientDetails.setHeight(height);
        patientDetails.setMedicalConditions(medicalConditions);

        patientDetailsRepository.save(patientDetails);
    }
}
