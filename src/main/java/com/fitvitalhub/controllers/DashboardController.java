package com.fitvitalhub.controllers;

import com.fitvitalhub.entities.User;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class DashboardController {

    @GetMapping("/dashboard")
    public String dashboard() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();

        // Check for ROLE_PATIENT
        if (auth.getAuthorities().contains(new SimpleGrantedAuthority("ROLE_PATIENT"))) {
            return "redirect:/patient-dashboard.html";
        }
        // Check for ROLE_DOCTOR
        else if (auth.getAuthorities().contains(new SimpleGrantedAuthority("ROLE_DOCTOR"))) {
            return "redirect:/doctor-dashboard.html";
        }
        // Check for ROLE_DIETITIAN
        else if (auth.getAuthorities().contains(new SimpleGrantedAuthority("ROLE_DIETITIAN"))) {
            return "redirect:/dietitian-dashboard.html";
        }
        // Check for ROLE_ADMIN
        else if (auth.getAuthorities().contains(new SimpleGrantedAuthority("ROLE_ADMIN"))) {
            return "redirect:/admin-dashboard.html";
        }
        // Check for ROLE_STAFF
        else if (auth.getAuthorities().contains(new SimpleGrantedAuthority("ROLE_STAFF"))) {
            return "redirect:/staff-dashboard.html";
        }
        // Default fallback
        else {
            return "redirect:/login.html";
        }
    }
}
