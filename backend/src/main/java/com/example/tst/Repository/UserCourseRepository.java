package com.example.tst.Repository;

import com.example.tst.Models.UserCourse;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface UserCourseRepository extends JpaRepository<UserCourse, Long> {
    List<UserCourse> findByUserId(Long userId);

    Optional<UserCourse> findByUserIdAndCourse_CourseId(Long userId, Long courseId);
}