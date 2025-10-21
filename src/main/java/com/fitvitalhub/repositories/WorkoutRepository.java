package com.fitvitalhub.repositories;

import com.fitvitalhub.entities.Workout;
import org.springframework.data.jpa.repository.JpaRepository;

public interface WorkoutRepository extends JpaRepository<Workout, Long> {
}