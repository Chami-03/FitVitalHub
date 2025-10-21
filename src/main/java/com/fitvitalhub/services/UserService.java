package com.fitvitalhub.services;

import com.fitvitalhub.entities.User;
import com.fitvitalhub.repositories.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
public class UserService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private EmailService emailService;

    /**
     * Get all users from the database
     * @return List of all users
     */
    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    public User getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication != null && authentication.isAuthenticated() && !authentication.getPrincipal().equals("anonymousUser")) {
            // Get the username (email) from the authentication
            String email = authentication.getName();
            // Retrieve the full user entity from the database using the email
            return userRepository.findByEmail(email).orElse(null);
        }
        return null;
    }

    public User registerUser(User user) {
        // Check if email already exists
        if (userRepository.existsByEmail(user.getEmail())) {
            throw new RuntimeException("Email already in use");
        }

        // Encode password
        user.setPassword(passwordEncoder.encode(user.getPassword()));

        // Generate verification token
        user.setVerificationToken(UUID.randomUUID().toString());
        user.setIsVerified(false);

        User savedUser = userRepository.save(user);

        // Send verification email
        emailService.sendVerificationEmail(savedUser.getEmail(), savedUser.getVerificationToken());

        return savedUser;
    }

    public Optional<User> verifyUser(String token) {
        Optional<User> userOpt = userRepository.findByVerificationToken(token);

        userOpt.ifPresent(user -> {
            user.setIsVerified(true);
            user.setVerificationToken(null);
            userRepository.save(user);
        });

        return userOpt;
    }

    /**
     * Get all users by a specific role
     * @param role The role to filter by as a string
     * @return List of users with the specified role
     */
    public List<User> getUsersByRole(String role) {
        try {
            // Use the custom valueOf method which returns a String
            String roleStr = User.Role.valueOf(role.toUpperCase());
            return userRepository.findByRole(roleStr);
        } catch (IllegalArgumentException e) {
            // If the role string doesn't match any enum value
            return List.of();
        }
    }

    public Optional<User> getUserById(Long id) {
        return userRepository.findById(id);
    }

    public Optional<User> getUserByEmail(String email) {
        return userRepository.findByEmail(email);
    }

    public User updateUser(User user) {
        return userRepository.save(user);
    }

    public boolean deactivateUser(Long userId) {
        Optional<User> userOpt = userRepository.findById(userId);

        if (userOpt.isPresent()) {
            User user = userOpt.get();
            user.setIsActive(false);
            userRepository.save(user);
            return true;
        }

        return false;
    }

    public boolean reactivateUser(Long userId) {
        Optional<User> userOpt = userRepository.findById(userId);

        if (userOpt.isPresent()) {
            User user = userOpt.get();
            user.setIsActive(true);
            userRepository.save(user);
            return true;
        }

        return false;
    }

    public boolean initiatePasswordReset(String email) {
        Optional<User> userOpt = userRepository.findByEmail(email);

        if (userOpt.isPresent()) {
            User user = userOpt.get();
            String resetToken = UUID.randomUUID().toString();
            user.setVerificationToken(resetToken);
            userRepository.save(user);

            // Send password reset email
            emailService.sendPasswordResetEmail(email, resetToken);
            return true;
        }

        return false;
    }

    public boolean resetPassword(String token, String newPassword) {
        Optional<User> userOpt = userRepository.findByVerificationToken(token);

        if (userOpt.isPresent()) {
            User user = userOpt.get();
            user.setPassword(passwordEncoder.encode(newPassword));
            user.setVerificationToken(null);
            userRepository.save(user);
            return true;
        }

        return false;
    }

    public List<User> findUsersByRole(String role) {
        try {
            // Use the custom valueOf method which returns a String
            String roleStr = User.Role.valueOf(role.toUpperCase());
            return userRepository.findByRoleAndIsActiveTrue(roleStr);
        } catch (IllegalArgumentException e) {
            // If the role string doesn't match any enum value
            return List.of();
        }
    }
}
