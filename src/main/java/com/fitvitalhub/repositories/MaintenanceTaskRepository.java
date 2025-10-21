package com.fitvitalhub.repositories;

import com.fitvitalhub.entities.MaintenanceTask;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MaintenanceTaskRepository extends JpaRepository<MaintenanceTask, Long> {
    List<MaintenanceTask> findByStatus(String status);

    long countByStatus(String status);

    List<MaintenanceTask> findByName(String name);
}
