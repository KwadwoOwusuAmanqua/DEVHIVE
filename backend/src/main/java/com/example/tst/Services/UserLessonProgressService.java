package com.example.tst.Services;

import com.example.tst.Models.UserLessonProgress;
import com.example.tst.Repository.UserLessonProgressRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
public class UserLessonProgressService {
    @Autowired
    private UserLessonProgressRepository userLessonProgressRepository;

    public Optional<UserLessonProgress> getProgress(Long userId, Long lessonId) {
        return userLessonProgressRepository.findByUserIdAndLesson_LessonId(userId, lessonId);
    }

    public UserLessonProgress saveProgress(UserLessonProgress progress) {
        return userLessonProgressRepository.save(progress);
    }
}