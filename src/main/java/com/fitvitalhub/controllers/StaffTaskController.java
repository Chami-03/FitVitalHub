package com.fitvitalhub.controllers;

import com.fitvitalhub.entities.StaffTask;
import com.fitvitalhub.entities.User;
import com.fitvitalhub.services.StaffTaskService;
import com.fitvitalhub.services.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api")
public class StaffTaskController {

    @Autowired
    private StaffTaskService staffTaskService;

    @Autowired
    private UserService userService;

    /**
     * Get all staff members (users with STAFF role)
     */
    @GetMapping("/users/staff")
    public ResponseEntity<List<User>> getAllStaffMembers() {
        List<User> staffMembers = userService.getUsersByRole("STAFF");
        return new ResponseEntity<>(staffMembers, HttpStatus.OK);
    }

    /**
     * Get all tasks with optional status filter
     */
    @GetMapping("/staff-tasks")
    public ResponseEntity<List<Map<String, Object>>> getAllTasks(
            @RequestParam(required = false) String status) {
        List<Map<String, Object>> tasks;

        if (status != null && !status.isEmpty()) {
            tasks = staffTaskService.findAllByStatus(status);
        } else {
            tasks = staffTaskService.findAllWithStaffNames();
        }

        return new ResponseEntity<>(tasks, HttpStatus.OK);
    }

    /**
     * Get a specific task by ID
     */
    @GetMapping("/staff-tasks/{id}")
    public ResponseEntity<?> getTaskById(@PathVariable Long id) {
        Optional<Map<String, Object>> task = staffTaskService.findByIdWithStaffName(id);

        if (task.isPresent()) {
            return new ResponseEntity<>(task.get(), HttpStatus.OK);
        } else {
            return new ResponseEntity<>("Task not found with ID: " + id, HttpStatus.NOT_FOUND);
        }
    }

    /**
     * Create a new task
     */
    @PostMapping("/staff-tasks")
    public ResponseEntity<?> createTask(@RequestBody StaffTask task) {
        try {
            StaffTask savedTask = staffTaskService.save(task);
            return new ResponseEntity<>(savedTask, HttpStatus.CREATED);
        } catch (Exception e) {
            return new ResponseEntity<>("Error creating task: " + e.getMessage(), HttpStatus.BAD_REQUEST);
        }
    }

    /**
     * Update an existing task
     */
    @PutMapping("/staff-tasks/{id}")
    public ResponseEntity<?> updateTask(@PathVariable Long id, @RequestBody StaffTask task) {
        try {
            Optional<StaffTask> existingTask = staffTaskService.findById(id);

            if (existingTask.isPresent()) {
                task.setId(id);
                StaffTask updatedTask = staffTaskService.save(task);
                return new ResponseEntity<>(updatedTask, HttpStatus.OK);
            } else {
                return new ResponseEntity<>("Task not found with ID: " + id, HttpStatus.NOT_FOUND);
            }
        } catch (Exception e) {
            return new ResponseEntity<>("Error updating task: " + e.getMessage(), HttpStatus.BAD_REQUEST);
        }
    }

    /**
     * Delete a task
     */
    @DeleteMapping("/staff-tasks/{id}")
    public ResponseEntity<?> deleteTask(@PathVariable Long id) {
        try {
            Optional<StaffTask> existingTask = staffTaskService.findById(id);

            if (existingTask.isPresent()) {
                staffTaskService.deleteById(id);
                return new ResponseEntity<>("Task deleted successfully", HttpStatus.OK);
            } else {
                return new ResponseEntity<>("Task not found with ID: " + id, HttpStatus.NOT_FOUND);
            }
        } catch (Exception e) {
            return new ResponseEntity<>("Error deleting task: " + e.getMessage(), HttpStatus.BAD_REQUEST);
        }
    }
}
