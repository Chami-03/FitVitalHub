package com.fitvitalhub.entities;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Table(name = "meals")
@Data
public class Meal {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long dietPlanId;

    @Enumerated(EnumType.STRING)
    private MealType mealType;

    @Column(columnDefinition = "TEXT")
    private String description;

    public enum MealType { BREAKFAST, LUNCH, DINNER, SNACK }
}