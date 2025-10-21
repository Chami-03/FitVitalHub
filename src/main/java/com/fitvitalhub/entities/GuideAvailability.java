package com.fitvitalhub.entities;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDate;
import java.time.LocalTime;
import java.time.LocalDateTime;

@Entity
@Table(name = "guide_availability")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class GuideAvailability {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "guide_id", nullable = false)
    private User guide;

    @ManyToOne
    @JoinColumn(name = "professional_id")
    private User professional;

    @Column(nullable = false)
    private String type;  // 'SINGLE' or 'RECURRING'

    private String dayOfWeek;  // For recurring only

    private LocalDate startDate;  // For single slots

    private LocalDate endDate;    // For single slots

    @Column(nullable = false)
    private LocalTime startTime;

    @Column(nullable = false)
    private LocalTime endTime;

    private String notes;

    private boolean isAvailable = true;

    private String reminderStatus = "PENDING";

    private boolean isDeleted = false;

    @CreationTimestamp
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;
}
