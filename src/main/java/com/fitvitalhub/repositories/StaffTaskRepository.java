package com.fitvitalhub.repositories;

import com.fitvitalhub.entities.StaffTask;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Map;

@Repository
public interface StaffTaskRepository extends JpaRepository<StaffTask, Long> {

    // Find all tasks for a specific staff member
    List<StaffTask> findByStaffId(Long staffId);

    // Find all tasks with a specific status
    List<StaffTask> findByStatus(StaffTask.TaskStatus status);

    // Find all tasks with staff names joined
    @Query(value = "SELECT t.*, u.full_name as staff_name FROM staff_tasks t " +
                   "JOIN users u ON t.staff_id = u.id " +
                   "ORDER BY t.start_date DESC",
           nativeQuery = true)
    List<Map<String, Object>> findAllWithStaffNames();

    // Find tasks by status with staff names joined
    @Query(value = "SELECT t.*, u.full_name as staff_name FROM staff_tasks t " +
                   "JOIN users u ON t.staff_id = u.id " +
                   "WHERE t.status = :status " +
                   "ORDER BY t.start_date DESC",
           nativeQuery = true)
    List<Map<String, Object>> findAllByStatusWithStaffNames(@Param("status") String status);

    // Find a specific task with staff name joined
    @Query(value = "SELECT t.*, u.full_name as staff_name FROM staff_tasks t " +
                   "JOIN users u ON t.staff_id = u.id " +
                   "WHERE t.id = :taskId",
           nativeQuery = true)
    Map<String, Object> findByIdWithStaffName(@Param("taskId") Long taskId);
}
