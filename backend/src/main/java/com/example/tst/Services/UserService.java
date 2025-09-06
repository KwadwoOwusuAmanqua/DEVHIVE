package com.example.tst.Services;

import com.example.tst.Models.Users;
import com.example.tst.Repository.UserRepo;
import com.example.tst.config.UserAlreadyExistsException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import java.time.Instant;

@Service
public class UserService {
    @Autowired
    private UserRepo repo;

    @Autowired
    private JWTService jwtService;

    @Autowired
    private AuthenticationManager authenticationManager;

    @Autowired
    private MockEmailService emailService;

    private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder(12);

    // In-memory token store: token -> [email, expiry]
    private final Map<String, TokenInfo> resetTokens = new ConcurrentHashMap<>();
    private static final long TOKEN_EXPIRY_SECONDS = 15 * 60; // 15 minutes

    private static class TokenInfo {
        String email;
        Instant expiry;

        TokenInfo(String email, Instant expiry) {
            this.email = email;
            this.expiry = expiry;
        }
    }

    public Users register(Users user) {
        if (repo.findByUsername(user.getUsername()).isPresent()) {
            throw new UserAlreadyExistsException("Username already exists: " + user.getUsername());
        }
        if (repo.findByEmail(user.getEmail()).isPresent()) {
            throw new UserAlreadyExistsException("Email already exists: " + user.getEmail());
        }
        user.setPassword(encoder.encode(user.getPassword()));
        return repo.save(user);
    }

    public String verify(Users user) {
        try {
            // Authenticate using email and password
            Optional<Users> foundUser = repo.findByEmail(user.getEmail());
            if (foundUser.isEmpty()) {
                return "Failed: Email not found";
            }

            Authentication auth = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(user.getEmail(), user.getPassword()));

            if (auth.isAuthenticated()) {
                // Get the actual user from database to access all user information
                Users actualUser = foundUser.get();
                return jwtService.generateToken(actualUser);
            } else {
                return "Failed: Authentication failed";
            }
        } catch (Exception e) {
            System.err.println("Login error: " + e.getMessage());
            e.printStackTrace();
            return "Failed: " + e.getMessage();
        }
    }

    public void requestPasswordReset(String email) {
        Optional<Users> userOpt = repo.findByEmail(email);
        if (userOpt.isEmpty()) {
            // For security, do not reveal if email exists
            return;
        }
        String token = UUID.randomUUID().toString();
        resetTokens.put(token, new TokenInfo(email, Instant.now().plusSeconds(TOKEN_EXPIRY_SECONDS)));
        String resetLink = "http://localhost:8080/reset-password?token=" + token;
        String body = "Click the following link to reset your password (valid for 15 minutes):\n" + resetLink;
        emailService.sendEmail(email, "Password Reset Request", body);
    }

    public boolean resetPassword(String token, String newPassword) {
        TokenInfo info = resetTokens.get(token);
        if (info == null || info.expiry.isBefore(Instant.now())) {
            return false;
        }
        Optional<Users> userOpt = repo.findByEmail(info.email);
        if (userOpt.isEmpty()) {
            return false;
        }
        Users user = userOpt.get();
        user.setPassword(encoder.encode(newPassword));
        repo.save(user);
        resetTokens.remove(token);
        return true;
    }
}
