package com.example.tst.Services;

import com.example.tst.Models.Quiz;
import com.example.tst.Repository.QuizRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class QuizService {
    @Autowired
    private QuizRepository quizRepository;

    public List<Quiz> getAllQuizzes() {
        return quizRepository.findAll();
    }

    public Optional<Quiz> getQuizById(Long quizId) {
        return quizRepository.findById(quizId);
    }

    public Optional<Quiz> getQuizByLessonId(Long lessonId) {
        List<Quiz> quizzes = quizRepository.findByLesson_LessonId(lessonId);
        return quizzes.isEmpty() ? Optional.empty() : Optional.of(quizzes.get(0));
    }
}