package com.example.tst.Controllers;

import com.example.tst.Models.UserLessonProgress;
import com.example.tst.Models.Lesson;
import com.example.tst.Repository.UserLessonProgressRepository;
import com.example.tst.Repository.LessonRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/user-lesson-progress")
@CrossOrigin(origins = "*")
public class UserLessonProgressController {
    @Autowired
    private UserLessonProgressRepository userLessonProgressRepository;
    @Autowired
    private LessonRepository lessonRepository;

    @GetMapping
    public UserLessonProgress getProgress(@RequestParam Long userId, @RequestParam Long lessonId) {
        Optional<UserLessonProgress> progress = userLessonProgressRepository.findByUserIdAndLesson_LessonId(userId,
                lessonId);
        return progress.orElse(null);
    }

    @PostMapping
    public UserLessonProgress saveProgress(@RequestBody Map<String, Object> payload) {
        Long userId = Long.valueOf(payload.get("userId").toString());
        Long lessonId = Long.valueOf(payload.get("lesson").toString().replaceAll("[^0-9]", ""));
        Boolean isCompleted = Boolean.valueOf(payload.get("isCompleted").toString());

        Lesson lesson = lessonRepository.findById(lessonId)
                .orElseThrow(() -> new RuntimeException("Lesson not found"));

        Optional<UserLessonProgress> existingProgress = userLessonProgressRepository
                .findByUserIdAndLesson_LessonId(userId, lessonId);

        UserLessonProgress progress;
        if (existingProgress.isPresent()) {
            progress = existingProgress.get();
            progress.setIsCompleted(isCompleted);
            if (isCompleted) {
                progress.setCompletedAt(LocalDateTime.now());
            }
        } else {
            progress = new UserLessonProgress();
            progress.setUserId(userId);
            progress.setLesson(lesson);
            progress.setIsCompleted(isCompleted);
            if (isCompleted) {
                progress.setCompletedAt(LocalDateTime.now());
            }
        }

        return userLessonProgressRepository.save(progress);
    }

    @GetMapping("/user/{userId}")
    public List<UserLessonProgress> getUserProgress(@PathVariable Long userId) {
        return userLessonProgressRepository.findByUserId(userId);
    }
}