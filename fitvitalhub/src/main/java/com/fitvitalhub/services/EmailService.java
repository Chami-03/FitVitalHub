package com.fitvitalhub.services;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    @Autowired
    private JavaMailSender mailSender;

    public void sendVerificationEmail(String to, String token) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(to);
        message.setSubject("FitVitalHub - Verify Your Email");
        message.setText("Hello,\n\n" +
                "Please verify your email by clicking on the link below:\n" +
                "http://localhost:8080/verify?token=" + token + "\n\n" +
                "This link will expire in 24 hours.\n\n" +
                "Thank you,\n" +
                "FitVitalHub Team");

        mailSender.send(message);
    }

    public void sendPasswordResetEmail(String to, String token) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(to);
        message.setSubject("FitVitalHub - Password Reset Request");
        message.setText("Hello,\n\n" +
                "We received a request to reset your password. Please click the link below to set a new password:\n" +
                "http://localhost:8080/reset-password?token=" + token + "\n\n" +
                "This link will expire in 24 hours. If you did not request a password reset, please ignore this email.\n\n" +
                "Thank you,\n" +
                "FitVitalHub Team");

        mailSender.send(message);
    }

    public void sendAppointmentReminderEmail(String to, String appointmentDetails) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(to);
        message.setSubject("FitVitalHub - Appointment Reminder");
        message.setText("Hello,\n\n" +
                "This is a reminder for your upcoming appointment:\n\n" +
                appointmentDetails + "\n\n" +
                "Thank you,\n" +
                "FitVitalHub Team");

        mailSender.send(message);
    }

    public void sendAppointmentConfirmationEmail(String to, String appointmentDetails) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(to);
        message.setSubject("FitVitalHub - Appointment Confirmation");
        message.setText("Hello,\n\n" +
                "Your appointment has been confirmed:\n\n" +
                appointmentDetails + "\n\n" +
                "Thank you,\n" +
                "FitVitalHub Team");

        mailSender.send(message);
    }
}
