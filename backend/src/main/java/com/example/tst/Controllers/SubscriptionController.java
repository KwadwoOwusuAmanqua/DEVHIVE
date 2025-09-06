package com.example.tst.Controllers;

import com.example.tst.Models.Plan;
import com.example.tst.Models.Subscription;
import com.example.tst.Models.Users;
import com.example.tst.Services.PlanService;
import com.example.tst.Services.SubscriptionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/subscriptions")
@CrossOrigin(origins = "*")
public class SubscriptionController {

    @Autowired
    private PlanService planService;

    @Autowired
    private SubscriptionService subscriptionService;

    @GetMapping("/plans")
    public ResponseEntity<Map<String, Object>> getPlans() {
        Map<String, Object> response = new HashMap<>();
        try {
            List<Plan> plans = planService.getAllPlans();
            response.put("success", true);
            response.put("data", plans);
            response.put("count", plans.size());
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Failed to retrieve plans: " + e.getMessage());
            return ResponseEntity.badRequest().body(response);
        }
    }

    @GetMapping("/plans/{id}")
    public ResponseEntity<Map<String, Object>> getPlanById(@PathVariable Long id) {
        Map<String, Object> response = new HashMap<>();
        try {
            Optional<Plan> plan = planService.getPlanById(id);
            if (plan.isPresent()) {
                response.put("success", true);
                response.put("data", plan.get());
                return ResponseEntity.ok(response);
            } else {
                response.put("success", false);
                response.put("message", "Plan not found with ID: " + id);
                return ResponseEntity.notFound().build();
            }
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Failed to retrieve plan: " + e.getMessage());
            return ResponseEntity.badRequest().body(response);
        }
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<Map<String, Object>> getUserSubscriptions(@PathVariable Long userId) {
        Map<String, Object> response = new HashMap<>();
        try {
            // Create a temporary user object for the service call
            Users user = new Users();
            user.setId(userId.intValue());

            List<Subscription> subscriptions = subscriptionService.getSubscriptionsByUser(user);
            response.put("success", true);
            response.put("data", subscriptions);
            response.put("count", subscriptions.size());
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Failed to retrieve user subscriptions: " + e.getMessage());
            return ResponseEntity.badRequest().body(response);
        }
    }

    @GetMapping("/active/user/{userId}")
    public ResponseEntity<Map<String, Object>> getActiveSubscription(@PathVariable Long userId) {
        Map<String, Object> response = new HashMap<>();
        try {
            // Create a temporary user object for the service call
            Users user = new Users();
            user.setId(userId.intValue());

            Optional<Subscription> activeSubscription = subscriptionService.getActiveSubscription(user);
            if (activeSubscription.isPresent()) {
                response.put("success", true);
                response.put("data", activeSubscription.get());
                return ResponseEntity.ok(response);
            } else {
                response.put("success", false);
                response.put("message", "No active subscription found for user: " + userId);
                return ResponseEntity.ok(response);
            }
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Failed to retrieve active subscription: " + e.getMessage());
            return ResponseEntity.badRequest().body(response);
        }
    }

    @GetMapping("/{subscriptionId}")
    public ResponseEntity<Map<String, Object>> getSubscriptionById(@PathVariable Long subscriptionId) {
        Map<String, Object> response = new HashMap<>();
        try {
            Optional<Subscription> subscription = subscriptionService.getSubscriptionById(subscriptionId);
            if (subscription.isPresent()) {
                response.put("success", true);
                response.put("data", subscription.get());
                return ResponseEntity.ok(response);
            } else {
                response.put("success", false);
                response.put("message", "Subscription not found with ID: " + subscriptionId);
                return ResponseEntity.notFound().build();
            }
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Failed to retrieve subscription: " + e.getMessage());
            return ResponseEntity.badRequest().body(response);
        }
    }

    @PostMapping
    public ResponseEntity<Map<String, Object>> createSubscription(@RequestBody Subscription subscription) {
        Map<String, Object> response = new HashMap<>();
        try {
            Subscription createdSubscription = subscriptionService.createSubscription(subscription);
            response.put("success", true);
            response.put("data", createdSubscription);
            response.put("message", "Subscription created successfully");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Failed to create subscription: " + e.getMessage());
            return ResponseEntity.badRequest().body(response);
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<Map<String, Object>> updateSubscription(@PathVariable Long id,
            @RequestBody Subscription subscription) {
        Map<String, Object> response = new HashMap<>();
        try {
            Subscription updatedSubscription = subscriptionService.updateSubscription(id, subscription);
            response.put("success", true);
            response.put("data", updatedSubscription);
            response.put("message", "Subscription updated successfully");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Failed to update subscription: " + e.getMessage());
            return ResponseEntity.badRequest().body(response);
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Object>> deleteSubscription(@PathVariable Long id) {
        Map<String, Object> response = new HashMap<>();
        try {
            subscriptionService.deleteSubscription(id);
            response.put("success", true);
            response.put("message", "Subscription deleted successfully");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Failed to delete subscription: " + e.getMessage());
            return ResponseEntity.badRequest().body(response);
        }
    }
}