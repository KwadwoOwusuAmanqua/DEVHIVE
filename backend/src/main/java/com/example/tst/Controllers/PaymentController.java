package com.example.tst.Controllers;

import com.example.tst.Services.PaymentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/payments")
@CrossOrigin(origins = "*")
@Validated
public class PaymentController {

    @Autowired
    private PaymentService paymentService;

    // Request DTOs for better structure
    public static class CardPaymentRequest {
        @NotNull(message = "Amount is required")
        @DecimalMin(value = "0.01", message = "Amount must be greater than 0")
        private Double amount;

        @NotBlank(message = "Currency is required")
        @Pattern(regexp = "^[A-Z]{3}$", message = "Currency must be a 3-letter code")
        private String currency;

        @NotBlank(message = "Email is required")
        @Email(message = "Email must be valid")
        private String email;

        @NotNull(message = "User ID is required")
        @Min(value = 1, message = "User ID must be positive")
        private Long userId;

        @NotNull(message = "Plan ID is required")
        @Min(value = 1, message = "Plan ID must be positive")
        private Long planId;

        // Getters and setters
        public Double getAmount() {
            return amount;
        }

        public void setAmount(Double amount) {
            this.amount = amount;
        }

        public String getCurrency() {
            return currency;
        }

        public void setCurrency(String currency) {
            this.currency = currency;
        }

        public String getEmail() {
            return email;
        }

        public void setEmail(String email) {
            this.email = email;
        }

        public Long getUserId() {
            return userId;
        }

        public void setUserId(Long userId) {
            this.userId = userId;
        }

        public Long getPlanId() {
            return planId;
        }

        public void setPlanId(Long planId) {
            this.planId = planId;
        }
    }

    public static class MobileMoneyPaymentRequest {
        @NotBlank(message = "Phone number is required")
        @Pattern(regexp = "^\\+?[0-9]{10,15}$", message = "Phone number must be valid")
        private String phoneNumber;

        @NotNull(message = "Amount is required")
        @DecimalMin(value = "0.01", message = "Amount must be greater than 0")
        private BigDecimal amount;

        @NotBlank(message = "Provider is required")
        @Pattern(regexp = "^(mtn|vodafone|airteltigo)$", message = "Provider must be mtn, vodafone, or airteltigo")
        private String provider;

        @NotBlank(message = "Email is required")
        @Email(message = "Email must be valid")
        private String email;

        @NotNull(message = "User ID is required")
        @Min(value = 1, message = "User ID must be positive")
        private Long userId;

        @NotNull(message = "Plan ID is required")
        @Min(value = 1, message = "Plan ID must be positive")
        private Long planId;

        // Getters and setters
        public String getPhoneNumber() {
            return phoneNumber;
        }

        public void setPhoneNumber(String phoneNumber) {
            this.phoneNumber = phoneNumber;
        }

        public BigDecimal getAmount() {
            return amount;
        }

        public void setAmount(BigDecimal amount) {
            this.amount = amount;
        }

        public String getProvider() {
            return provider;
        }

        public void setProvider(String provider) {
            this.provider = provider;
        }

        public String getEmail() {
            return email;
        }

        public void setEmail(String email) {
            this.email = email;
        }

        public Long getUserId() {
            return userId;
        }

        public void setUserId(Long userId) {
            this.userId = userId;
        }

        public Long getPlanId() {
            return planId;
        }

        public void setPlanId(Long planId) {
            this.planId = planId;
        }
    }

    public static class PaymentVerificationRequest {
        @NotBlank(message = "Reference is required")
        private String reference;

        public String getReference() {
            return reference;
        }

        public void setReference(String reference) {
            this.reference = reference;
        }
    }

    @PostMapping("/card/initialize")
    public ResponseEntity<Map<String, Object>> initializeCardPayment(@Valid @RequestBody CardPaymentRequest request) {
        Map<String, Object> response = new HashMap<>();
        try {
            System.out.println("=== CARD PAYMENT INITIALIZATION ===");
            System.out.println("Request received: " + request);
            System.out.println("Amount: " + request.getAmount());
            System.out.println("Currency: " + request.getCurrency());
            System.out.println("Email: " + request.getEmail());
            System.out.println("UserId: " + request.getUserId());
            System.out.println("PlanId: " + request.getPlanId());

            Map<String, String> result = paymentService.initializeCardPayment(
                    request.getAmount(),
                    request.getCurrency(),
                    request.getEmail(),
                    request.getUserId(),
                    request.getPlanId());

            System.out.println("Payment service result: " + result);

            response.put("success", true);
            response.put("data", result);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            System.err.println("Card payment initialization error: " + e.getMessage());
            e.printStackTrace();
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(response);
        }
    }

    @PostMapping("/momo/initialize")
    public ResponseEntity<Map<String, Object>> initializeMobileMoneyPayment(
            @Valid @RequestBody MobileMoneyPaymentRequest request) {
        Map<String, Object> response = new HashMap<>();
        try {
            System.out.println("=== MOBILE MONEY PAYMENT INITIALIZATION ===");
            System.out.println("Request received: " + request);
            System.out.println("Phone Number: " + request.getPhoneNumber());
            System.out.println("Amount: " + request.getAmount());
            System.out.println("Provider: " + request.getProvider());
            System.out.println("Email: " + request.getEmail());
            System.out.println("UserId: " + request.getUserId());
            System.out.println("PlanId: " + request.getPlanId());

            Map<String, String> result = paymentService.initializeMobileMoneyPayment(
                    request.getPhoneNumber(),
                    request.getAmount(),
                    request.getProvider(),
                    request.getEmail(),
                    request.getUserId(),
                    request.getPlanId());

            System.out.println("Payment service result: " + result);

            response.put("success", true);
            response.put("data", result);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            System.err.println("Mobile money payment initialization error: " + e.getMessage());
            e.printStackTrace();
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(response);
        }
    }

    @GetMapping("/verify")
    public ResponseEntity<Map<String, Object>> verifyPayment(@Valid PaymentVerificationRequest request) {
        Map<String, Object> response = new HashMap<>();
        try {
            Map<String, Object> result = paymentService.verifyPaystackTransaction(request.getReference());
            response.put("success", true);
            response.put("data", result);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(response);
        }
    }

    @GetMapping("/test")
    public ResponseEntity<Map<String, Object>> testPaymentEndpoint() {
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("message", "Payment endpoint is working");
        response.put("timestamp", System.currentTimeMillis());
        return ResponseEntity.ok(response);
    }
}