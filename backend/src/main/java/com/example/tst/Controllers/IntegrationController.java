package com.example.tst.Controllers;

import com.example.tst.Models.Course;
import com.example.tst.Models.Users;
import com.example.tst.Models.Plan;
import com.example.tst.Models.Subscription;
import com.example.tst.Models.Project;
import com.example.tst.Services.CourseService;
import com.example.tst.Services.PlanService;
import com.example.tst.Services.SubscriptionService;
import com.example.tst.Services.ProjectService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/integration")
@CrossOrigin(origins = "*")
public class IntegrationController {

    @Autowired
    private CourseService courseService;

    @Autowired
    private PlanService planService;

    @Autowired
    private SubscriptionService subscriptionService;

    @Autowired
    private ProjectService projectService;

    // 1. User selects course - returns token with userId and courseId
    @PostMapping("/select-course")
    public ResponseEntity<Map<String, Object>> selectCourse(@RequestBody Map<String, Object> request) {
        try {
            Long userId = Long.valueOf(request.get("userId").toString());
            Long courseId = Long.valueOf(request.get("courseId").toString());

            // Verify course exists
            Optional<Course> course = courseService.getCourseById(courseId);
            if (!course.isPresent()) {
                Map<String, Object> errorResponse = new HashMap<>();
                errorResponse.put("status", "error");
                errorResponse.put("message", "Course not found");
                return ResponseEntity.badRequest().body(errorResponse);
            }

            // Create token with userId and courseId
            String token = userId + "_" + courseId + "_" + System.currentTimeMillis();

            Map<String, Object> response = new HashMap<>();
            response.put("status", "success");
            response.put("message", "Course selected successfully");
            response.put("token", token);
            response.put("userId", userId);
            response.put("courseId", courseId);
            response.put("courseName", course.get().getCourseName());

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("status", "error");
            errorResponse.put("message", "Failed to select course: " + e.getMessage());
            return ResponseEntity.internalServerError().body(errorResponse);
        }
    }

    // 2. Get user data for subscription (email + id)
    @GetMapping("/user-data/{userId}")
    public ResponseEntity<Map<String, Object>> getUserData(@PathVariable Long userId) {
        try {
            // This would typically come from the UserService
            // For now, we'll return a mock response
            Map<String, Object> userData = new HashMap<>();
            userData.put("userId", userId);
            userData.put("email", "user" + userId + "@example.com");
            userData.put("username", "user" + userId);

            Map<String, Object> response = new HashMap<>();
            response.put("status", "success");
            response.put("message", "User data retrieved successfully");
            response.put("data", userData);

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("status", "error");
            errorResponse.put("message", "Failed to get user data: " + e.getMessage());
            return ResponseEntity.internalServerError().body(errorResponse);
        }
    }

    // 3. Get available plans for subscription
    @GetMapping("/plans")
    public ResponseEntity<Map<String, Object>> getAvailablePlans() {
        try {
            List<Plan> plans = planService.getActivePlans();

            Map<String, Object> response = new HashMap<>();
            response.put("status", "success");
            response.put("message", "Plans retrieved successfully");
            response.put("data", plans);
            response.put("count", plans.size());

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("status", "error");
            errorResponse.put("message", "Failed to get plans: " + e.getMessage());
            return ResponseEntity.internalServerError().body(errorResponse);
        }
    }

    // 4. Get user's projects for practice
    @GetMapping("/user-projects/{userId}")
    public ResponseEntity<Map<String, Object>> getUserProjects(@PathVariable Long userId) {
        try {
            List<Project> projects = projectService.getAllProjects();

            Map<String, Object> response = new HashMap<>();
            response.put("status", "success");
            response.put("message", "User projects retrieved successfully");
            response.put("data", projects);
            response.put("count", projects.size());

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("status", "error");
            errorResponse.put("message", "Failed to get user projects: " + e.getMessage());
            return ResponseEntity.internalServerError().body(errorResponse);
        }
    }

    // 5. Get public projects for practice
    @GetMapping("/public-projects")
    public ResponseEntity<Map<String, Object>> getPublicProjects() {
        try {
            List<Project> projects = projectService.getAllProjects();

            Map<String, Object> response = new HashMap<>();
            response.put("status", "success");
            response.put("message", "Public projects retrieved successfully");
            response.put("data", projects);
            response.put("count", projects.size());

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("status", "error");
            errorResponse.put("message", "Failed to get public projects: " + e.getMessage());
            return ResponseEntity.internalServerError().body(errorResponse);
        }
    }

    // 6. Unified dashboard data
    @GetMapping("/dashboard/{userId}")
    public ResponseEntity<Map<String, Object>> getDashboardData(@PathVariable Long userId) {
        try {
            Map<String, Object> dashboardData = new HashMap<>();

            // Get user's courses
            List<Course> courses = courseService.getAllCourses();
            dashboardData.put("courses", courses);

            // Get user's active subscription
            // This would need to be implemented with actual user lookup
            Map<String, Object> subscription = new HashMap<>();
            subscription.put("status", "ACTIVE");
            subscription.put("planName", "Premium");
            dashboardData.put("subscription", subscription);

            // Get user's projects
            List<Project> projects = projectService.getAllProjects();
            dashboardData.put("projects", projects);

            Map<String, Object> response = new HashMap<>();
            response.put("status", "success");
            response.put("message", "Dashboard data retrieved successfully");
            response.put("data", dashboardData);

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("status", "error");
            errorResponse.put("message", "Failed to get dashboard data: " + e.getMessage());
            return ResponseEntity.internalServerError().body(errorResponse);
        }
    }
}