package com.example.tst.Models;

import jakarta.persistence.*;
import lombok.*;

@Data
@Entity
@Table(name = "plans")
@NoArgsConstructor
@AllArgsConstructor
public class Plan {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;
    private String description;
    private double price;
    private int durationDays;
    private String currency = "GHS";
    private Boolean isActive = true;
    private String features; // JSON string of features
    private String planType; // BASIC, PREMIUM, ENTERPRISE
}
