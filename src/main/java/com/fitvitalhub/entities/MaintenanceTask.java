package com.fitvitalhub.entities;

import jakarta.persistence.*;
import java.time.LocalDate;

/**
 * Entity for tracking system maintenance tasks
 */
@Entity
@Table(name = "maintenance_tasks")
public class MaintenanceTask {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;

    private String description;

    private String status; // Completed, In Progress, Planned, Delayed

    private String assignee;

    private LocalDate targetDate;

    private int progress; // 0-100 percentage

    private LocalDate createdDate;

    private LocalDate completedDate;

    @PrePersist
    protected void onCreate() {
        createdDate = LocalDate.now();
    }

    // Getters and Setters

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;

        // Auto-update progress based on status
        if ("Completed".equals(status)) {
            this.progress = 100;
            this.completedDate = LocalDate.now();
        } else if ("Planned".equals(status)) {
            this.progress = 0;
        }
    }

    public String getAssignee() {
        return assignee;
    }

    public void setAssignee(String assignee) {
        this.assignee = assignee;
    }

    public LocalDate getTargetDate() {
        return targetDate;
    }

    public void setTargetDate(LocalDate targetDate) {
        this.targetDate = targetDate;
    }

    public int getProgress() {
        return progress;
    }

    public void setProgress(int progress) {
        // Ensure progress is between 0-100
        this.progress = Math.min(100, Math.max(0, progress));

        // Auto-update status if progress is 100%
        if (this.progress == 100 && !"Completed".equals(this.status)) {
            this.status = "Completed";
            this.completedDate = LocalDate.now();
        }
    }

    public LocalDate getCreatedDate() {
        return createdDate;
    }

    public void setCreatedDate(LocalDate createdDate) {
        this.createdDate = createdDate;
    }

    public LocalDate getCompletedDate() {
        return completedDate;
    }

    public void setCompletedDate(LocalDate completedDate) {
        this.completedDate = completedDate;
    }
}
