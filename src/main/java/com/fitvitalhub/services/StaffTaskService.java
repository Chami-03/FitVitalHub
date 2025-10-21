package com.fitvitalhub.services;

import com.fitvitalhub.entities.StaffTask;
import com.fitvitalhub.repositories.StaffTaskRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
public class StaffTaskService {

    @Autowired
    private StaffTaskRepository staffTaskRepository;

    /**
     * Find all tasks with staff names
     */
    public List<Map<String, Object>> findAllWithStaffNames() {
        return staffTaskRepository.findAllWithStaffNames();
    }

    /**
     * Find all tasks by status
     */
    public List<Map<String, Object>> findAllByStatus(String status) {
        return staffTaskRepository.findAllByStatusWithStaffNames(status);
    }

    /**
     * Find task by id
     */
    public Optional<StaffTask> findById(Long id) {
        return staffTaskRepository.findById(id);
    }

    /**
     * Find task by id with staff name
     */
    public Optional<Map<String, Object>> findByIdWithStaffName(Long id) {
        Map<String, Object> result = staffTaskRepository.findByIdWithStaffName(id);
        return result != null ? Optional.of(result) : Optional.empty();
    }

    /**
     * Save a task (create or update)
     */
    public StaffTask save(StaffTask task) {
        return staffTaskRepository.save(task);
    }

    /**
     * Delete a task by ID
     */
    public void deleteById(Long id) {
        staffTaskRepository.deleteById(id);
    }

    /**
     * Find tasks by staff ID
     */
    public List<StaffTask> findByStaffId(Long staffId) {
        return staffTaskRepository.findByStaffId(staffId);
    }
}
