package com.example.tst.Controllers;

import com.example.tst.Models.Lesson;
import com.example.tst.Services.LessonService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/lessons")
@CrossOrigin(origins = "*") // Enable access from frontend
public class LessonController {
    @Autowired
    private LessonService lessonService;

    @GetMapping
    public List<Lesson> getAllLessons() {
        return lessonService.getAllLessons();
    }

    @GetMapping("/{lessonId}")
    public Optional<Lesson> getLessonById(@PathVariable Long lessonId) {
        return lessonService.getLessonById(lessonId);
    }

    @GetMapping("/topic/{topicId}")
    public List<Lesson> getLessonsByTopic(@PathVariable Long topicId) {
        return lessonService.getLessonsByTopicId(topicId);
    }
}