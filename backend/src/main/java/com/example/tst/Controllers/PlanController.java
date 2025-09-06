package com.example.tst.Controllers;

import com.example.tst.Models.Plan;
import com.example.tst.Services.PlanService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/plans")
@CrossOrigin(origins = "*")
public class PlanController {

    @Autowired
    private PlanService planService;

    @GetMapping
    public ResponseEntity<Map<String, Object>> getAllPlans() {
        try {
            List<Plan> plans = planService.getAllPlans();
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Plans retrieved successfully");
            response.put("data", plans);
            response.put("count", plans.size());
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("success", false);
            errorResponse.put("message", "Failed to retrieve plans: " + e.getMessage());
            return ResponseEntity.internalServerError().body(errorResponse);
        }
    }

    @GetMapping("/active")
    public ResponseEntity<Map<String, Object>> getActivePlans() {
        try {
            List<Plan> plans = planService.getActivePlans();
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Active plans retrieved successfully");
            response.put("data", plans);
            response.put("count", plans.size());
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("success", false);
            errorResponse.put("message", "Failed to retrieve active plans: " + e.getMessage());
            return ResponseEntity.internalServerError().body(errorResponse);
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<Map<String, Object>> getPlanById(@PathVariable Long id) {
        try {
            Optional<Plan> plan = planService.getPlanById(id);
            if (plan.isPresent()) {
                Map<String, Object> response = new HashMap<>();
                response.put("success", true);
                response.put("message", "Plan retrieved successfully");
                response.put("data", plan.get());
                return ResponseEntity.ok(response);
            } else {
                Map<String, Object> errorResponse = new HashMap<>();
                errorResponse.put("success", false);
                errorResponse.put("message", "Plan not found with ID: " + id);
                return ResponseEntity.notFound().build();
            }
        } catch (Exception e) {
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("success", false);
            errorResponse.put("message", "Failed to retrieve plan: " + e.getMessage());
            return ResponseEntity.internalServerError().body(errorResponse);
        }
    }

    @PostMapping
    public ResponseEntity<Map<String, Object>> createPlan(@RequestBody Plan plan) {
        try {
            Plan createdPlan = planService.createPlan(plan);
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Plan created successfully");
            response.put("data", createdPlan);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("success", false);
            errorResponse.put("message", "Failed to create plan: " + e.getMessage());
            return ResponseEntity.internalServerError().body(errorResponse);
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<Map<String, Object>> updatePlan(@PathVariable Long id, @RequestBody Plan plan) {
        try {
            Plan updatedPlan = planService.updatePlan(id, plan);
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Plan updated successfully");
            response.put("data", updatedPlan);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("success", false);
            errorResponse.put("message", "Failed to update plan: " + e.getMessage());
            return ResponseEntity.internalServerError().body(errorResponse);
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Object>> deletePlan(@PathVariable Long id) {
        try {
            planService.deletePlan(id);
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Plan deleted successfully");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("success", false);
            errorResponse.put("message", "Failed to delete plan: " + e.getMessage());
            return ResponseEntity.internalServerError().body(errorResponse);
        }
    }
}