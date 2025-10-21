package com.fitvitalhub.repositories;

import com.fitvitalhub.entities.Meal;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MealRepository extends JpaRepository<Meal, Long> {
}