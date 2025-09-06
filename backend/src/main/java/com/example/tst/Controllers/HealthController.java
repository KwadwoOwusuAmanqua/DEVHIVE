package com.example.tst.Controllers;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import com.example.tst.Repository.CourseRepository;

@RestController
@RequestMapping("/api/health")
@CrossOrigin(origins = "*")
public class HealthController {

    @Autowired
    private CourseRepository courseRepository;

    @GetMapping
    public String healthCheck() {
        return "{\"status\": \"OK\", \"message\": \"Learning Service is running\"}";
    }

    @GetMapping("/test")
    public String test() {
        return "{\"test\": \"Backend is responding\"}";
    }

    @GetMapping("/db-test")
    public String dbTest() {
        try {
            // Try to access the course repository to test database connection
            long courseCount = courseRepository.count();
            return "{\"status\": \"OK\", \"message\": \"Database connected\", \"courseCount\": " + courseCount + "}";
        } catch (Exception e) {
            return "{\"status\": \"ERROR\", \"message\": \"Database connection failed: " + e.getMessage() + "\"}";
        }
    }
}