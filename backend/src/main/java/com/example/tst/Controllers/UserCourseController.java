package com.example.tst.Controllers;

import com.example.tst.Models.UserCourse;
import com.example.tst.Models.Course;
import com.example.tst.Repository.UserCourseRepository;
import com.example.tst.Repository.CourseRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/user-courses")
@CrossOrigin(origins = "*")
public class UserCourseController {
    @Autowired
    private UserCourseRepository userCourseRepository;
    @Autowired
    private CourseRepository courseRepository;

    @GetMapping("/{userId}")
    public List<Course> getUserCourses(@PathVariable Long userId) {
        try {
            return userCourseRepository.findByUserId(userId)
                    .stream().map(UserCourse::getCourse).collect(Collectors.toList());
        } catch (Exception e) {
            System.err.println("Error getting user courses: " + e.getMessage());
            e.printStackTrace();
            return List.of();
        }
    }

    @PostMapping
    public UserCourse addUserCourse(@RequestBody Map<String, Long> payload) {
        try {
            System.out.println("Received payload: " + payload);

            Long userId = payload.get("userId");
            Long courseId = payload.get("courseId");

            System.out.println("Adding user course - userId: " + userId + ", courseId: " + courseId);

            if (userId == null || courseId == null) {
                throw new RuntimeException("userId and courseId are required");
            }

            Course course = courseRepository.findById(courseId)
                    .orElseThrow(() -> new RuntimeException("Course not found with ID: " + courseId));

            UserCourse userCourse = new UserCourse();
            userCourse.setUserId(userId);
            userCourse.setCourse(course);
            userCourse.setDateSelected(LocalDateTime.now());

            UserCourse saved = userCourseRepository.save(userCourse);
            System.out.println("Successfully saved user course: " + saved.getId());
            return saved;
        } catch (Exception e) {
            System.err.println("Error adding user course: " + e.getMessage());
            e.printStackTrace();
            throw e;
        }
    }
}