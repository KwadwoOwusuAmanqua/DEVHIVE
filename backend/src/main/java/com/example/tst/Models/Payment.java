package com.example.tst.Models;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "payments")
@NoArgsConstructor
@AllArgsConstructor
public class Payment {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "subscription_id", nullable = false)
    private Subscription subscription;

    @Column(nullable = false)
    private double amount;

    @Column(nullable = false)
    private String currency = "GHS";

    @Column(nullable = false)
    private String status; // SUCCESS, FAILED, PENDING

    @Column(unique = true)
    private String transactionId; // From Stripe/Mobile Money API

    @Column(nullable = false)
    private LocalDateTime paymentDate = LocalDateTime.now();

    @Column
    private String failureReason; // Stores why payment failed if applicable

    private String paymentMethod; // CARD, MTN_MOMO, TELECEL_MOMO
    private String reference; // Paystack reference
    private String gatewayResponse; // Response from payment gateway
    private LocalDateTime createdAt = LocalDateTime.now();
    private LocalDateTime updatedAt = LocalDateTime.now();
}