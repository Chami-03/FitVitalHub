package com.fitvitalhub.controllers;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.beans.factory.annotation.Autowired;
import com.fitvitalhub.services.UserService;
import com.fitvitalhub.entities.User;
import java.util.List;

@RestController
public class TestController {

    @Autowired
    private UserService userService;

    @GetMapping("/api/test/staff")
    public List<User> getStaffMembers() {
        // Add a direct test call to check if staff retrieval works
        return userService.getUsersByRole("STAFF");
    }
}
