package com.example.tst.Repository;

import com.example.tst.Models.UserQuizProgress;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface UserQuizProgressRepository extends JpaRepository<UserQuizProgress, Long> {
    List<UserQuizProgress> findByUserId(Long userId);

    Optional<UserQuizProgress> findByUserIdAndQuiz_QuizId(Long userId, Long quizId);

    List<UserQuizProgress> findByUserIdAndIsCorrectTrue(Long userId);
}
