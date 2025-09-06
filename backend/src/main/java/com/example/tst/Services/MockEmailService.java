package com.example.tst.Services;

import org.springframework.stereotype.Service;

@Service
public class MockEmailService {
    public void sendEmail(String to, String subject, String body) {
        System.out.println("\n--- Mock Email Sent ---");
        System.out.println("To: " + to);
        System.out.println("Subject: " + subject);
        System.out.println("Body: " + body);
        System.out.println("----------------------\n");
    }
}