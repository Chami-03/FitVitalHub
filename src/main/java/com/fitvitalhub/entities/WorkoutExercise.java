package com.fitvitalhub.entities;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Table(name = "workout_exercises")
@Data
@IdClass(WorkoutExerciseId.class)
public class WorkoutExercise {
    @Id
    private Long workoutId;

    @Id
    private Long exerciseId;

    private int sets;

    private int reps;
}

class WorkoutExerciseId implements java.io.Serializable {
    private Long workoutId;
    private Long exerciseId;
    // Getters, setters, equals, hashCode
}