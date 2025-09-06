package com.example.tst.Services;

import com.example.tst.Models.Course;
import com.example.tst.Repository.CourseRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class CourseService {

    @Autowired
    private CourseRepository courseRepository;

    public List<Course> getAllCourses() {
        return courseRepository.findAll();
    }

    public Optional<Course> getCourseById(Long id) {
        return courseRepository.findById(id);
    }

    public Course createCourse(Course course) {
        return courseRepository.save(course);
    }

    public Course updateCourse(Long id, Course updatedCourse) {
        return courseRepository.findById(id).map(course -> {
            course.setCourseName(updatedCourse.getCourseName());
            return courseRepository.save(course);
        }).orElseGet(() -> {
            updatedCourse.setCourseId(id);
            return courseRepository.save(updatedCourse);
        });
    }

    public void deleteCourse(Long id) {
        courseRepository.deleteById(id);
    }
}
