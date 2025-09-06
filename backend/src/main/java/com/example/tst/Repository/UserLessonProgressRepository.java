package com.example.tst.Repository;

import com.example.tst.Models.UserLessonProgress;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface UserLessonProgressRepository extends JpaRepository<UserLessonProgress, Long> {
    List<UserLessonProgress> findByUserId(Long userId);

    Optional<UserLessonProgress> findByUserIdAndLesson_LessonId(Long userId, Long lessonId);

    List<UserLessonProgress> findByUserIdAndIsCompletedTrue(Long userId);
}
