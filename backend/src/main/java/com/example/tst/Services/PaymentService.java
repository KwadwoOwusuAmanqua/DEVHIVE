package com.example.tst.Services;

import com.example.tst.Models.Payment;
import com.example.tst.Repository.PaymentRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestTemplate;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
public class PaymentService {
    @Autowired
    private PaymentRepository paymentRepository;

    @Value("${paystack.api.secret-key:sk_test_1234567890abcdef}")
    private String paystackSecretKey;

    private final RestTemplate restTemplate = new RestTemplate();
    private final ObjectMapper objectMapper = new ObjectMapper();

    private static final String PAYSTACK_API_BASE_URL = "https://api.paystack.co";

    public List<Payment> getAllPayments() {
        return paymentRepository.findAll();
    }

    public Optional<Payment> getPaymentById(Long id) {
        return paymentRepository.findById(id);
    }

    public Optional<Payment> getPaymentByTransactionId(String transactionId) {
        return paymentRepository.findByTransactionId(transactionId);
    }

    public Optional<Payment> getPaymentByReference(String reference) {
        return paymentRepository.findByReference(reference);
    }

    public List<Payment> getPaymentsByStatus(String status) {
        return paymentRepository.findByStatus(status);
    }

    public Payment createPayment(Payment payment) {
        payment.setCreatedAt(LocalDateTime.now());
        payment.setUpdatedAt(LocalDateTime.now());
        return paymentRepository.save(payment);
    }

    public Payment updatePayment(Long id, Payment updatedPayment) {
        Optional<Payment> existing = paymentRepository.findById(id);
        if (existing.isPresent()) {
            Payment payment = existing.get();
            payment.setAmount(updatedPayment.getAmount());
            payment.setCurrency(updatedPayment.getCurrency());
            payment.setStatus(updatedPayment.getStatus());
            payment.setTransactionId(updatedPayment.getTransactionId());
            payment.setFailureReason(updatedPayment.getFailureReason());
            payment.setPaymentMethod(updatedPayment.getPaymentMethod());
            payment.setReference(updatedPayment.getReference());
            payment.setGatewayResponse(updatedPayment.getGatewayResponse());
            payment.setUpdatedAt(LocalDateTime.now());
            return paymentRepository.save(payment);
        }
        return null;
    }

    public void deletePayment(Long id) {
        paymentRepository.deleteById(id);
    }

    // Paystack Integration Methods
    public Map<String, String> initializeCardPayment(double amount, String currency, String email, Long userId,
            Long planId) {
        int amountInPesewas = (int) (amount * 100);

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.setBearerAuth(paystackSecretKey);

        Map<String, Object> payload = new HashMap<>();
        payload.put("email", email);
        payload.put("amount", amountInPesewas);
        payload.put("currency", currency.toUpperCase());
        // Use a more appropriate callback URL for mobile apps
        payload.put("callback_url", "https://devhive.app/payment-success");

        String reference = "CARD_REF_" + System.currentTimeMillis();
        payload.put("reference", reference);

        Map<String, Object> metadata = new HashMap<>();
        Map<String, String> userIdDetails = new HashMap<>();
        userIdDetails.put("display_name", "User ID");
        userIdDetails.put("variable_name", "user_id_internal");
        userIdDetails.put("value", String.valueOf(userId));

        Map<String, String> planIdDetails = new HashMap<>();
        planIdDetails.put("display_name", "Plan ID");
        planIdDetails.put("variable_name", "plan_id_internal");
        planIdDetails.put("value", String.valueOf(planId));

        Map<String, String> userEmailDetails = new HashMap<>();
        userEmailDetails.put("display_name", "User Email");
        userEmailDetails.put("variable_name", "user_email");
        userEmailDetails.put("value", email);

        metadata.put("custom_fields", new Object[] { userIdDetails, planIdDetails, userEmailDetails });
        payload.put("metadata", metadata);

        HttpEntity<Map<String, Object>> request = new HttpEntity<>(payload, headers);

        try {
            ResponseEntity<String> response = restTemplate.postForEntity(
                    PAYSTACK_API_BASE_URL + "/transaction/initialize", request, String.class);

            JsonNode root = objectMapper.readTree(response.getBody());

            if (root.get("status").asBoolean()) {
                Map<String, String> result = new HashMap<>();
                result.put("authorization_url", root.get("data").get("authorization_url").asText());
                result.put("reference", reference);
                result.put("access_code", root.get("data").get("access_code").asText());
                return result;
            } else {
                throw new RuntimeException("Paystack initialization failed: " + root.get("message").asText());
            }
        } catch (Exception e) {
            throw new RuntimeException("Failed to initialize card payment: " + e.getMessage());
        }
    }

    public Map<String, String> initializeMobileMoneyPayment(String phoneNumber, BigDecimal amount, String provider,
            String email, Long userId, Long planId) {
        int amountInPesewas = amount.multiply(BigDecimal.valueOf(100)).intValue();

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.setBearerAuth(paystackSecretKey);

        Map<String, Object> payload = new HashMap<>();
        payload.put("email", email);
        payload.put("amount", amountInPesewas);
        payload.put("currency", "GHS");
        // Use a more appropriate callback URL for mobile apps
        payload.put("callback_url", "https://devhive.app/payment-success");

        String reference = "MOMO_REF_" + System.currentTimeMillis();
        payload.put("reference", reference);

        // Mobile money specific fields
        payload.put("channels", new String[] { "mobile_money" });

        Map<String, Object> metadata = new HashMap<>();
        Map<String, String> userIdDetails = new HashMap<>();
        userIdDetails.put("display_name", "User ID");
        userIdDetails.put("variable_name", "user_id_internal");
        userIdDetails.put("value", String.valueOf(userId));

        Map<String, String> planIdDetails = new HashMap<>();
        planIdDetails.put("display_name", "Plan ID");
        planIdDetails.put("variable_name", "plan_id_internal");
        planIdDetails.put("value", String.valueOf(planId));

        Map<String, String> userEmailDetails = new HashMap<>();
        userEmailDetails.put("display_name", "User Email");
        userEmailDetails.put("variable_name", "user_email");
        userEmailDetails.put("value", email);

        Map<String, String> phoneDetails = new HashMap<>();
        phoneDetails.put("display_name", "Phone Number");
        phoneDetails.put("variable_name", "phone_number");
        phoneDetails.put("value", phoneNumber);

        metadata.put("custom_fields", new Object[] { userIdDetails, planIdDetails, userEmailDetails, phoneDetails });
        payload.put("metadata", metadata);

        HttpEntity<Map<String, Object>> request = new HttpEntity<>(payload, headers);

        try {
            ResponseEntity<String> response = restTemplate.postForEntity(
                    PAYSTACK_API_BASE_URL + "/transaction/initialize", request, String.class);

            JsonNode root = objectMapper.readTree(response.getBody());

            if (root.get("status").asBoolean()) {
                Map<String, String> result = new HashMap<>();
                result.put("authorization_url", root.get("data").get("authorization_url").asText());
                result.put("reference", reference);
                result.put("access_code", root.get("data").get("access_code").asText());
                return result;
            } else {
                throw new RuntimeException(
                        "Paystack mobile money initialization failed: " + root.get("message").asText());
            }
        } catch (Exception e) {
            throw new RuntimeException("Failed to initialize mobile money payment: " + e.getMessage());
        }
    }

    @Transactional
    public Map<String, Object> verifyPaystackTransaction(String reference) {
        HttpHeaders headers = new HttpHeaders();
        headers.setBearerAuth(paystackSecretKey);

        HttpEntity<String> request = new HttpEntity<>(headers);

        try {
            ResponseEntity<String> response = restTemplate.exchange(
                    PAYSTACK_API_BASE_URL + "/transaction/verify/" + reference,
                    HttpMethod.GET, request, String.class);

            JsonNode root = objectMapper.readTree(response.getBody());

            Map<String, Object> result = new HashMap<>();

            if (root.get("status").asBoolean()) {
                JsonNode data = root.get("data");
                String status = data.get("status").asText();
                String gateway_response = data.get("gateway_response").asText();

                result.put("status", status);
                result.put("gateway_response", gateway_response);
                result.put("reference", reference);
                result.put("amount", data.get("amount").asDouble() / 100.0);
                result.put("currency", data.get("currency").asText());

                // Extract metadata
                if (data.has("metadata") && data.get("metadata").has("custom_fields")) {
                    JsonNode customFields = data.get("metadata").get("custom_fields");
                    for (JsonNode field : customFields) {
                        String variableName = field.get("variable_name").asText();
                        String value = field.get("value").asText();
                        result.put(variableName, value);
                    }
                }

                return result;
            } else {
                result.put("status", "failed");
                result.put("message", root.get("message").asText());
                return result;
            }
        } catch (Exception e) {
            Map<String, Object> result = new HashMap<>();
            result.put("status", "error");
            result.put("message", "Failed to verify transaction: " + e.getMessage());
            return result;
        }
    }
}