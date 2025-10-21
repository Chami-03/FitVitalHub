package com.fitvitalhub.controllers;

import com.fitvitalhub.entities.User;
import com.fitvitalhub.repositories.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/debug")
public class DebugController {

    @Autowired
    private UserRepository userRepository;

    @GetMapping("/users-by-role")
    public ResponseEntity<Map<String, Object>> getUsersByRole() {
        Map<String, Object> response = new HashMap<>();

        // Get all users
        List<User> allUsers = userRepository.findAll();

        // Group users by their role
        Map<String, List<User>> usersByRole = allUsers.stream()
            .collect(Collectors.groupingBy(
                user -> user.getRole() != null ? user.getRole() : "UNKNOWN"
            ));

        // Count users by role
        Map<String, Long> countByRole = usersByRole.entrySet().stream()
            .collect(Collectors.toMap(
                Map.Entry::getKey,
                entry -> Long.valueOf(entry.getValue().size())
            ));

        response.put("totalUsers", allUsers.size());
        response.put("countByRole", countByRole);

        // Add sample users from each role (limit to 3 per role)
        Map<String, List<Map<String, Object>>> sampleUsersByRole = new HashMap<>();
        usersByRole.forEach((role, users) -> {
            List<Map<String, Object>> sampleUsers = users.stream()
                .limit(3)
                .map(user -> {
                    Map<String, Object> userMap = new HashMap<>();
                    userMap.put("id", user.getId());
                    userMap.put("fullName", user.getFullName());
                    userMap.put("email", user.getEmail());
                    userMap.put("role", user.getRole());
                    return userMap;
                })
                .collect(Collectors.toList());
            sampleUsersByRole.put(role, sampleUsers);
        });
        response.put("sampleUsers", sampleUsersByRole);

        return ResponseEntity.ok(response);
    }
}
