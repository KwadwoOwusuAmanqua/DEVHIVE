package com.example.tst.Controllers;

import com.example.tst.Models.Users;
import com.example.tst.Services.UserService;
import com.example.tst.Services.JWTService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*")
public class UserController {

    @Autowired
    private UserService userService;

    @Autowired
    private JWTService jwtService;

    @GetMapping("/test")
    public String test() {
        return "API is working!";
    }

    @PostMapping("/register")
    // Expects JSON: {"email": "...", "username": "...", "password": "..."}
    public ResponseEntity<Map<String, Object>> register(@RequestBody Users user) {
        Map<String, Object> response = new HashMap<>();
        try {
            if (user.getEmail() == null || user.getUsername() == null || user.getPassword() == null) {
                response.put("success", false);
                response.put("message", "Email, username, and password are required");
                return ResponseEntity.badRequest().body(response);
            }
            Users registeredUser = userService.register(user);
            response.put("success", true);
            response.put("message", "User registered successfully");
            response.put("data", registeredUser);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            System.err.println("Controller register error: " + e.getMessage());
            e.printStackTrace();
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(response);
        }
    }

    @PostMapping("/login")
    // Expects JSON: {"email": "...", "password": "..."}
    public ResponseEntity<Map<String, Object>> login(@RequestBody Users user) {
        Map<String, Object> response = new HashMap<>();
        try {
            if (user.getEmail() == null || user.getPassword() == null) {
                response.put("success", false);
                response.put("message", "Email and password are required");
                return ResponseEntity.badRequest().body(response);
            }
            String token = userService.verify(user);
            if (token.startsWith("Failed")) {
                response.put("success", false);
                response.put("message", token);
                return ResponseEntity.badRequest().body(response);
            } else {
                response.put("success", true);
                response.put("message", "Login successful");
                response.put("token", token);
                return ResponseEntity.ok(response);
            }
        } catch (Exception e) {
            System.err.println("Controller login error: " + e.getMessage());
            e.printStackTrace();
            response.put("success", false);
            response.put("message", "Server error occurred");
            return ResponseEntity.internalServerError().body(response);
        }
    }

    @PostMapping("/request-password-reset")
    public ResponseEntity<Map<String, Object>> requestPasswordReset(@RequestParam String email) {
        Map<String, Object> response = new HashMap<>();
        try {
            userService.requestPasswordReset(email);
            response.put("success", true);
            response.put("message", "Password reset email sent");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(response);
        }
    }

    @PutMapping("/reset-password")
    public ResponseEntity<Map<String, Object>> resetPassword(@RequestParam String token,
            @RequestParam String newPassword) {
        Map<String, Object> response = new HashMap<>();
        try {
            boolean success = userService.resetPassword(token, newPassword);
            if (success) {
                response.put("success", true);
                response.put("message", "Password reset successful");
                return ResponseEntity.ok(response);
            } else {
                response.put("success", false);
                response.put("message", "Invalid or expired token");
                return ResponseEntity.badRequest().body(response);
            }
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(response);
        }
    }

    @GetMapping("/validate-token")
    public ResponseEntity<Map<String, Object>> validateToken(@RequestHeader("Authorization") String authHeader) {
        Map<String, Object> response = new HashMap<>();
        try {
            if (authHeader == null || !authHeader.startsWith("Bearer ")) {
                response.put("success", false);
                response.put("message", "Invalid authorization header");
                return ResponseEntity.badRequest().body(response);
            }

            String token = authHeader.substring(7); // Remove "Bearer " prefix
            String username = jwtService.extractUserName(token);
            boolean isValid = username != null && !username.isEmpty();

            response.put("success", isValid);
            response.put("message", isValid ? "Token is valid" : "Token is invalid");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Token validation failed");
            return ResponseEntity.badRequest().body(response);
        }
    }
}
