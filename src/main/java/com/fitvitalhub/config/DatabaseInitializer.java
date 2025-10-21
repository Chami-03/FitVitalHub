package com.fitvitalhub.config;

import com.fitvitalhub.entities.User;
import com.fitvitalhub.repositories.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.List;

/**
 * DatabaseInitializer - Adds sample doctor data to the database on application startup
 * if no doctors are found in the database.
 */
@Component
public class DatabaseInitializer implements CommandLineRunner {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        // Check if doctors already exist in the database
        List<User> existingDoctors = userRepository.findByRole("DOCTOR");

        if (existingDoctors == null || existingDoctors.isEmpty()) {
            System.out.println("No doctors found in database. Adding sample doctors...");

            // Add sample doctors
            createDoctor("john.smith@fitvitalhub.com", "password123", "Dr. John Smith");
            createDoctor("sarah.johnson@fitvitalhub.com", "password123", "Dr. Sarah Johnson");
            createDoctor("robert.williams@fitvitalhub.com", "password123", "Dr. Robert Williams");
            createDoctor("emily.davis@fitvitalhub.com", "password123", "Dr. Emily Davis");
            createDoctor("michael.chen@fitvitalhub.com", "password123", "Dr. Michael Chen");

            System.out.println("Sample doctors added successfully!");
        } else {
            System.out.println("Found " + existingDoctors.size() + " doctors in database. No need to add sample data.");
        }
    }

    /**
     * Helper method to create a doctor user
     */
    private void createDoctor(String email, String password, String fullName) {
        User doctor = new User();
        doctor.setEmail(email);
        doctor.setPassword(passwordEncoder.encode(password));
        doctor.setRole(User.Role.DOCTOR);
        doctor.setFullName(fullName);
        doctor.setIsActive(true);
        doctor.setIsVerified(true);
        userRepository.save(doctor);
        System.out.println("Created doctor: " + fullName + " (" + email + ")");
    }
}
