package com.fitvitalhub.repositories;

import com.fitvitalhub.entities.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);
    List<User> findByRole(String role);
    boolean existsByEmail(String email);
    Optional<User> findByVerificationToken(String token);
    List<User> findByRoleAndIsActiveTrue(String role);
    long countByRole(String role);
}
