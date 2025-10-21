package com.fitvitalhub.entities;

import jakarta.persistence.*;
import lombok.Data;

import java.time.LocalDateTime;

@Entity
@Table(name = "patient_details")
@Data
public class PatientDetails {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", referencedColumnName = "id", insertable = false, updatable = false)
    private User user;

    private Integer age;

    private Double bmi;

    private Double weight;

    private Double height;

    @Column(name = "medical_conditions", columnDefinition = "VARCHAR(MAX)")
    private String medicalConditions;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    // Helper method to calculate BMI based on weight and height
    @PrePersist
    @PreUpdate
    public void calculateBMIAndSetTimestamps() {
        if (weight != null && height != null && height > 0) {
            // Calculate BMI: weight(kg) / height(m)²
            double heightInMeters = height / 100.0; // Convert cm to meters
            this.bmi = weight / (heightInMeters * heightInMeters);
            // Round to 2 decimal places
            this.bmi = Math.round(this.bmi * 100.0) / 100.0;
        }

        if (createdAt == null) {
            createdAt = LocalDateTime.now();
        }
        updatedAt = LocalDateTime.now();
    }
}
