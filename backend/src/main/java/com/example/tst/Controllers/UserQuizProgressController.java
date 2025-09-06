package com.example.tst.Controllers;

import com.example.tst.Models.UserQuizProgress;
import com.example.tst.Models.Quiz;
import com.example.tst.Repository.UserQuizProgressRepository;
import com.example.tst.Repository.QuizRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/user-quiz-progress")
@CrossOrigin(origins = "*")
public class UserQuizProgressController {
    @Autowired
    private UserQuizProgressRepository userQuizProgressRepository;
    @Autowired
    private QuizRepository quizRepository;

    @GetMapping
    public UserQuizProgress getProgress(@RequestParam Long userId, @RequestParam Long quizId) {
        Optional<UserQuizProgress> progress = userQuizProgressRepository.findByUserIdAndQuiz_QuizId(userId, quizId);
        return progress.orElse(null);
    }

    @PostMapping
    public UserQuizProgress saveProgress(@RequestBody Map<String, Object> payload) {
        Long userId = Long.valueOf(payload.get("userId").toString());
        Long quizId = Long.valueOf(payload.get("quiz").toString().replaceAll("[^0-9]", ""));
        String selectedAnswer = payload.get("selectedAnswer").toString();
        Boolean isCorrect = Boolean.valueOf(payload.get("isCorrect").toString());

        Quiz quiz = quizRepository.findById(quizId)
                .orElseThrow(() -> new RuntimeException("Quiz not found"));

        Optional<UserQuizProgress> existingProgress = userQuizProgressRepository.findByUserIdAndQuiz_QuizId(userId,
                quizId);

        UserQuizProgress progress;
        if (existingProgress.isPresent()) {
            progress = existingProgress.get();
            progress.setSelectedAnswer(selectedAnswer);
            progress.setIsCorrect(isCorrect);
            progress.setCompletedAt(LocalDateTime.now());
        } else {
            progress = new UserQuizProgress();
            progress.setUserId(userId);
            progress.setQuiz(quiz);
            progress.setSelectedAnswer(selectedAnswer);
            progress.setIsCorrect(isCorrect);
            progress.setCompletedAt(LocalDateTime.now());
        }

        return userQuizProgressRepository.save(progress);
    }

    @GetMapping("/user/{userId}")
    public List<UserQuizProgress> getUserProgress(@PathVariable Long userId) {
        return userQuizProgressRepository.findByUserId(userId);
    }
}