package com.example.tst.Controllers;

import com.example.tst.Models.Project;
import com.example.tst.Services.ProjectService;
import com.example.tst.util.PistonRunner;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/projects")
@CrossOrigin(origins = "*")
public class ProjectController {

    @Autowired
    private ProjectService projectService;

    @PostMapping
    public ResponseEntity<Map<String, Object>> create(@RequestBody Project project) {
        try {
            Project createdProject = projectService.createProject(project);
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Project created successfully");
            response.put("data", createdProject);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("success", false);
            errorResponse.put("message", "Failed to create project: " + e.getMessage());
            return ResponseEntity.badRequest().body(errorResponse);
        }
    }

    @GetMapping
    public ResponseEntity<Map<String, Object>> list() {
        try {
            List<Project> projects = projectService.getAllProjects();
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Projects retrieved successfully");
            response.put("data", projects);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("success", false);
            errorResponse.put("message", "Failed to retrieve projects: " + e.getMessage());
            return ResponseEntity.internalServerError().body(errorResponse);
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<Map<String, Object>> get(@PathVariable Long id) {
        try {
            Optional<Project> project = projectService.getProjectById(id);
            if (project.isPresent()) {
                Map<String, Object> response = new HashMap<>();
                response.put("success", true);
                response.put("message", "Project retrieved successfully");
                response.put("data", project.get());
                return ResponseEntity.ok(response);
            } else {
                Map<String, Object> errorResponse = new HashMap<>();
                errorResponse.put("success", false);
                errorResponse.put("message", "Project not found");
                return ResponseEntity.notFound().build();
            }
        } catch (Exception e) {
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("success", false);
            errorResponse.put("message", "Failed to retrieve project: " + e.getMessage());
            return ResponseEntity.internalServerError().body(errorResponse);
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Object>> delete(@PathVariable Long id) {
        try {
            if (!projectService.projectExists(id)) {
                Map<String, Object> errorResponse = new HashMap<>();
                errorResponse.put("success", false);
                errorResponse.put("message", "Project not found");
                return ResponseEntity.notFound().build();
            }

            projectService.deleteProject(id);

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Project deleted successfully");
            response.put("data", id);

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("success", false);
            errorResponse.put("message", "Failed to delete project: " + e.getMessage());
            return ResponseEntity.badRequest().body(errorResponse);
        }
    }

    @PostMapping("/{id}/run")
    public ResponseEntity<Map<String, Object>> runProject(@PathVariable Long id) {
        try {
            Project proj = projectService.getProjectById(id)
                    .orElseThrow(() -> new RuntimeException("Project not found"));

            String output = PistonRunner.run(proj.getLanguage(), proj.getContent());

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Project executed successfully");
            response.put("data", output);
            response.put("projectId", id);

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("success", false);
            errorResponse.put("message", "Failed to run project: " + e.getMessage());
            errorResponse.put("data", "Error: " + e.getMessage());
            errorResponse.put("projectId", id);

            return ResponseEntity.badRequest().body(errorResponse);
        }
    }

    @GetMapping("/test/piston")
    public ResponseEntity<Map<String, Object>> testPiston() {
        try {
            String result = PistonRunner.run("python", "print('Hello from Piston!')");

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Piston API is working correctly");
            response.put("data", result);

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("success", false);
            errorResponse.put("message", "Piston API test failed: " + e.getMessage());
            errorResponse.put("data", e.getClass().getSimpleName());

            return ResponseEntity.badRequest().body(errorResponse);
        }
    }

    @GetMapping("/health")
    public ResponseEntity<Map<String, Object>> health() {
        Map<String, Object> response = new HashMap<>();
        response.put("status", "UP");
        response.put("service", "Project Service");
        response.put("timestamp", System.currentTimeMillis());
        return ResponseEntity.ok(response);
    }
}