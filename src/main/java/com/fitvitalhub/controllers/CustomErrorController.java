package com.fitvitalhub.controllers;

import jakarta.servlet.http.HttpServletRequest;
import org.springframework.boot.web.servlet.error.ErrorController;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.servlet.ModelAndView;

@Controller
public class CustomErrorController implements ErrorController {

    @RequestMapping("/error")
    public ModelAndView handleError(HttpServletRequest request) {
        Integer statusCode = (Integer) request.getAttribute("jakarta.servlet.error.status_code");

        if (statusCode != null) {
            if (statusCode == 404) {
                // Redirect to login page for 404 errors
                return new ModelAndView("redirect:/login.html");
            }
        }

        // For all other errors, redirect to dashboard if authenticated, login if not
        return new ModelAndView("redirect:/login.html");
    }
}
