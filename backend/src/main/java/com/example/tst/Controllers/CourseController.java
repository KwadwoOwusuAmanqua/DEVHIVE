package com.example.tst.Controllers;

import com.example.tst.Models.Course;
import com.example.tst.Repository.CourseRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/courses")
@CrossOrigin(origins = "*") // Enable access from frontend
public class CourseController {

    @Autowired
    private CourseRepository courseRepository;

    // GET all courses
    @GetMapping
    public List<Course> getAllCourses() {
        System.out.println("GET /api/courses called");
        try {
            List<Course> courses = courseRepository.findAll();
            System.out.println("Found " + courses.size() + " courses");
            return courses;
        } catch (Exception e) {
            System.err.println("Error fetching courses: " + e.getMessage());
            e.printStackTrace();
            throw e;
        }
    }

    // GET single course by ID
    @GetMapping("/{id}")
    public Optional<Course> getCourseById(@PathVariable Long id) {
        return courseRepository.findById(id);
    }

    // POST new course
    @PostMapping
    public Course createCourse(@RequestBody Course course) {
        return courseRepository.save(course);
    }

    // PUT (update) course
    @PutMapping("/{id}")
    public Course updateCourse(@PathVariable Long id, @RequestBody Course updatedCourse) {
        return courseRepository.findById(id).map(course -> {
            course.setCourseName(updatedCourse.getCourseName());
            return courseRepository.save(course);
        }).orElseGet(() -> {
            updatedCourse.setCourseId(id);
            return courseRepository.save(updatedCourse);
        });
    }

    // DELETE course
    @DeleteMapping("/{id}")
    public void deleteCourse(@PathVariable Long id) {
        courseRepository.deleteById(id);
    }
}
