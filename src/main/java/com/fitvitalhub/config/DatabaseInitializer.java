package com.fitvitalhub.config;

import com.fitvitalhub.entities.User;
import com.fitvitalhub.entities.User.Role;
import com.fitvitalhub.repositories.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;

@Component
public class DatabaseInitializer implements CommandLineRunner {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private BCryptPasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        // Check if we already have the admin user to avoid duplicates
        if (userRepository.findByEmail("admin@fitvitalhub.com").isEmpty()) {
            createUser("admin@fitvitalhub.com", "password123", Role.ADMIN, "Admin User");
            createUser("doctor@fitvitalhub.com", "password123", Role.DOCTOR, "Dr. John Smith");
            createUser("patient@fitvitalhub.com", "password123", Role.PATIENT, "Jane Doe");
            createUser("dietitian@fitvitalhub.com", "password123", Role.DIETITIAN, "Mary Johnson");
            createUser("staff@fitvitalhub.com", "password123", Role.STAFF, "Staff Member");

            System.out.println("Test users created successfully!");
        }
    }

    private void createUser(String email, String password, Role role, String fullName) {
        User user = new User();
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(password));
        user.setRole(role);
        user.setFullName(fullName);
        user.setCreatedAt(LocalDateTime.now());
        userRepository.save(user);
    }
}
