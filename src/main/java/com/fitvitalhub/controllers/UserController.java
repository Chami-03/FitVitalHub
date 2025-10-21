package com.fitvitalhub.controllers;

import com.fitvitalhub.entities.User;
import com.fitvitalhub.services.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/users")
@CrossOrigin // Add cross-origin support for local development
public class UserController {

    @Autowired
    private UserService userService;

    // Get all users
    @GetMapping
    public ResponseEntity<List<User>> getAllUsers() {
        List<User> users = userService.getAllUsers();
        return ResponseEntity.ok(users);
    }

    // Get users by role
    @GetMapping("/role/{role}")
    public ResponseEntity<List<User>> getUsersByRole(@PathVariable String role) {
        List<User> users = userService.getUsersByRole(role);
        return ResponseEntity.ok(users);
    }

    @PostMapping(value = "/register", consumes = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<?> registerUser(@RequestBody User user) {
        try {
            User registeredUser = userService.registerUser(user);
            return ResponseEntity.status(HttpStatus.CREATED).body(registeredUser);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    // New handler to support HTML form submissions (application/x-www-form-urlencoded)
    @PostMapping(value = "/register", consumes = MediaType.APPLICATION_FORM_URLENCODED_VALUE)
    public ResponseEntity<?> registerUserForm(User user) {
        try {
            User registeredUser = userService.registerUser(user);
            // Redirect browser to login page after successful registration
            return ResponseEntity.status(HttpStatus.FOUND).header("Location", "/login.html").build();
        } catch (Exception e) {
            // If email already exists, redirect back to register page with a query param that front-end checks
            if (e.getMessage() != null && e.getMessage().toLowerCase().contains("email")) {
                return ResponseEntity.status(HttpStatus.FOUND).header("Location", "/register.html?error=email-exists").build();
            }
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/verify")
    public ResponseEntity<?> verifyUser(@RequestParam String token) {
        Optional<User> user = userService.verifyUser(token);
        if (user.isPresent()) {
            return ResponseEntity.ok(Map.of("message", "Account verified successfully"));
        } else {
            return ResponseEntity.badRequest().body(Map.of("error", "Invalid or expired verification token"));
        }
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<?> forgotPassword(@RequestBody Map<String, String> request) {
        String email = request.get("email");
        if (email == null) {
            return ResponseEntity.badRequest().body(Map.of("error", "Email is required"));
        }

        boolean sent = userService.initiatePasswordReset(email);
        if (sent) {
            return ResponseEntity.ok(Map.of("message", "Password reset email sent"));
        } else {
            return ResponseEntity.badRequest().body(Map.of("error", "Email not found"));
        }
    }

    @PostMapping("/reset-password")
    public ResponseEntity<?> resetPassword(@RequestBody Map<String, String> request) {
        String token = request.get("token");
        String password = request.get("password");

        if (token == null || password == null) {
            return ResponseEntity.badRequest().body(Map.of("error", "Token and password are required"));
        }

        boolean reset = userService.resetPassword(token, password);
        if (reset) {
            return ResponseEntity.ok(Map.of("message", "Password reset successfully"));
        } else {
            return ResponseEntity.badRequest().body(Map.of("error", "Invalid or expired token"));
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getUserById(@PathVariable Long id) {
        Optional<User> user = userService.getUserById(id);
        if (user.isPresent()) {
            return ResponseEntity.ok(user.get());
        } else {
            return ResponseEntity.notFound().build();
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateUser(@PathVariable Long id, @RequestBody User userUpdate) {
        try {
            // Verify user exists
            Optional<User> existingUserOpt = userService.getUserById(id);
            if (existingUserOpt.isEmpty()) {
                return ResponseEntity.notFound().build();
            }

            User existingUser = existingUserOpt.get();

            // Update user fields but preserve password and some other fields
            existingUser.setFullName(userUpdate.getFullName());
            existingUser.setEmail(userUpdate.getEmail());
            existingUser.setRole(userUpdate.getRole());

            // Don't update password unless explicitly provided
            if (userUpdate.getPassword() != null && !userUpdate.getPassword().isEmpty()) {
                // Password will be encoded in the service
                existingUser.setPassword(userUpdate.getPassword());
            }

            User updatedUser = userService.updateUser(existingUser);
            return ResponseEntity.ok(updatedUser);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deactivateUser(@PathVariable Long id) {
        try {
            boolean deactivated = userService.deactivateUser(id);
            if (deactivated) {
                return ResponseEntity.ok(Map.of("message", "User deactivated successfully"));
            } else {
                return ResponseEntity.notFound().build();
            }
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/{id}/reactivate")
    public ResponseEntity<?> reactivateUser(@PathVariable Long id) {
        try {
            boolean reactivated = userService.reactivateUser(id);
            if (reactivated) {
                return ResponseEntity.ok(Map.of("message", "User reactivated successfully"));
            } else {
                return ResponseEntity.notFound().build();
            }
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    /**
     * Get the currently authenticated user's information
     * @return User information for the currently logged-in user
     */
    @GetMapping("/current")
    public ResponseEntity<?> getCurrentUser() {
        User currentUser = userService.getCurrentUser();
        if (currentUser != null) {
            return ResponseEntity.ok(currentUser);
        } else {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("error", "Not authenticated"));
        }
    }

    /**
     * Update the current user's profile information
     */
    @PostMapping("/update-profile")
    public ResponseEntity<?> updateProfile(@RequestBody Map<String, String> profileData) {
        try {
            User currentUser = userService.getCurrentUser();
            if (currentUser == null) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("error", "Not authenticated"));
            }

            // Update fields based on what's provided in the request
            if (profileData.containsKey("fullName")) {
                currentUser.setFullName(profileData.get("fullName"));
            }

            // Boolean properties can't be null as they are primitive types
            // Just ensure we have appropriate defaults
            if (!currentUser.getIsActive()) {
                currentUser.setIsActive(true);
            }

            // Set default value for verification status if needed
            if (!currentUser.getIsVerified()) {
                currentUser.setIsVerified(false);
            }

            // Save the updated user to the database
            User updatedUser = userService.updateUser(currentUser);
            return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Profile updated successfully",
                "user", updatedUser
            ));
        } catch (Exception e) {
            e.printStackTrace(); // Log the exception
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Failed to update profile: " + e.getMessage()));
        }
    }

    /**
     * Upload profile picture for the current user
     */
    @PostMapping("/upload-profile-picture")
    public ResponseEntity<?> uploadProfilePicture(@RequestParam("file") MultipartFile file) {
        try {
            // Get current user
            User currentUser = userService.getCurrentUser();
            if (currentUser == null) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("error", "Not authenticated"));
            }

            // Validate file
            if (file.isEmpty()) {
                return ResponseEntity.badRequest().body(Map.of("error", "Please select a file to upload"));
            }

            // Check if file is an image
            if (!file.getContentType().startsWith("image/")) {
                return ResponseEntity.badRequest().body(Map.of("error", "Only image files are allowed"));
            }

            // Create directory using absolute path
            String uploadDirName = "profile-pictures";
            File uploadDir = new File(System.getProperty("user.dir"), uploadDirName);
            if (!uploadDir.exists()) {
                boolean created = uploadDir.mkdirs();
                if (!created) {
                    return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                        .body(Map.of("error", "Failed to create upload directory"));
                }
            }

            // Generate unique filename
            String fileName = currentUser.getId() + "_" + System.currentTimeMillis() + "_" +
                            file.getOriginalFilename().replaceAll("\\s+", "_");

            // Save file with absolute path
            File dest = new File(uploadDir, fileName);
            file.transferTo(dest);

            // Create URL path for browser access
            String imageUrl = "/" + uploadDirName + "/" + fileName;

            // Update user's profile picture URL
            currentUser.setProfileImageUrl(imageUrl);
            userService.updateUser(currentUser);

            return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Profile picture updated successfully",
                "imageUrl", imageUrl
            ));
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Failed to upload profile picture: " + e.getMessage()));
        }
    }
}
