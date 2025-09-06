package com.example.tst.Controllers;

import com.example.tst.Models.Quiz;
import com.example.tst.Services.QuizService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.Optional;

@RestController
@RequestMapping("/api/quizzes")
@CrossOrigin(origins = "*") // Enable access from frontend
public class QuizController {
    @Autowired
    private QuizService quizService;

    @GetMapping("/{quizId}")
    public Optional<Quiz> getQuizById(@PathVariable Long quizId) {
        return quizService.getQuizById(quizId);
    }

    @GetMapping("/lesson/{lessonId}")
    public Optional<Quiz> getQuizByLessonId(@PathVariable Long lessonId) {
        return quizService.getQuizByLessonId(lessonId);
    }
}