package com.fitvitalhub.config;

import com.fitvitalhub.entities.User;
import com.fitvitalhub.repositories.UserRepository;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.builders.AuthenticationManagerBuilder;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    @Bean
    public BCryptPasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public UserDetailsService userDetailsService(UserRepository userRepository) {
        return username -> {
            User user = userRepository.findByEmail(username)
                    .orElseThrow(() -> new UsernameNotFoundException("User not found with email: " + username));
            return org.springframework.security.core.userdetails.User
                    .withUsername(user.getEmail())
                    .password(user.getPassword())
                    .roles(user.getRole()) // Use the role string directly
                    .build();
        };
    }

    @Bean
    public AuthenticationManager authManager(HttpSecurity http, UserDetailsService userDetailsService,
                                           BCryptPasswordEncoder passwordEncoder) throws Exception {
        AuthenticationManagerBuilder builder = http.getSharedObject(AuthenticationManagerBuilder.class);
        builder.userDetailsService(userDetailsService)
               .passwordEncoder(passwordEncoder);
        return builder.build();
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
                .csrf(csrf -> csrf.disable())
                .authorizeHttpRequests(authorize -> authorize
                        .requestMatchers("/", "/index.html", "/login.html", "/register.html", "/forgot-password.html", "/error").permitAll()
                        .requestMatchers("/css/**", "/js/**", "/images/**", "/*.css", "/*.js", "/assets/**").permitAll()
                        .requestMatchers("/favicon.ico", "/static/**").permitAll()
                        // Allow registration endpoint before protecting the broader api/users/**
                        .requestMatchers("/api/users/register").permitAll()
                        // Allow public appointment booking endpoint
                        .requestMatchers("/api/appointments/public/**").permitAll()
                        // Allow access to all dashboard pages and their related functionality
                        .requestMatchers("/patient-dashboard.html", "/doctor-dashboard.html", "/dietitian-dashboard.html",
                                         "/admin-dashboard.html", "/staff-dashboard.html").authenticated()
                        .requestMatchers("/doctor-availability.html", "/book.html").authenticated()
                        .requestMatchers("/users.html", "/patients.html", "/settings.html").authenticated()
                        .requestMatchers("/my-account.html").authenticated()
                        .requestMatchers("/api/users/**", "/api/appointments/**", "/api/reports/**", "/api/feedback/**").authenticated()
                        .requestMatchers("/appointments/**").authenticated()  // Added this line to allow direct access to appointment endpoints
                        .anyRequest().authenticated()
                )
                .formLogin(form -> form
                        .loginPage("/login.html")
                        .loginProcessingUrl("/login")
                        .usernameParameter("username")
                        .passwordParameter("password")
                        .defaultSuccessUrl("/dashboard", true)
                        .failureUrl("/login.html?error=true")
                        .permitAll()
                )
                .logout(logout -> logout
                        .logoutUrl("/logout")
                        .logoutSuccessUrl("/index.html")
                        .permitAll()
                )
                .exceptionHandling(exception -> exception
                        .accessDeniedPage("/login.html?access-denied=true")
                );

        return http.build();
    }
}