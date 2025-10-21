package com.fitvitalhub.entities;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalTime;

@Entity
@Table(name = "default_time_slots")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class DefaultTimeSlot {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private LocalTime startTime;

    @Column(nullable = false)
    private LocalTime endTime;

    @Column(nullable = false)
    private boolean isActive = true;

    // Weekday: 1 = Monday, 2 = Tuesday, etc.
    @Column(nullable = false)
    private int weekday;
}
