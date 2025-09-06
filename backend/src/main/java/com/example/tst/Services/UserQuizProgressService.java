package com.example.tst.Services;

import com.example.tst.Models.UserQuizProgress;
import com.example.tst.Repository.UserQuizProgressRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
public class UserQuizProgressService {
    @Autowired
    private UserQuizProgressRepository userQuizProgressRepository;

    public Optional<UserQuizProgress> getProgress(Long userId, Long quizId) {
        return userQuizProgressRepository.findByUserIdAndQuiz_QuizId(userId, quizId);
    }

    public UserQuizProgress saveProgress(UserQuizProgress progress) {
        return userQuizProgressRepository.save(progress);
    }
}