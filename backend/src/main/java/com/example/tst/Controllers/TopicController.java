package com.example.tst.Controllers;

import com.example.tst.Models.Topic;
import com.example.tst.Repository.TopicRepository;
import com.example.tst.Repository.CourseRepository;
import com.example.tst.dto.TopicDTO;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/topics")
@CrossOrigin(origins = "*")
public class TopicController {

    @Autowired
    private TopicRepository topicRepository;

    @Autowired
    private CourseRepository courseRepository;

    // GET all topics
    @GetMapping
    public List<Topic> getAllTopics() {
        return topicRepository.findAll();
    }

    // GET topic by ID
    @GetMapping("/{id}")
    public Optional<Topic> getTopicById(@PathVariable Long id) {
        return topicRepository.findById(id);
    }

    // GET topics by course ID
    @GetMapping("/course/{courseId}")
    public List<TopicDTO> getTopicsByCourse(@PathVariable Long courseId) {
        System.out.println("GET /api/topics/course/" + courseId + " called");
        try {
            List<Topic> topics = topicRepository.findByCourse_CourseId(courseId);
            System.out.println("Found " + topics.size() + " topics for course " + courseId);

            // Convert to DTO to avoid loading all related entities
            List<TopicDTO> topicDTOs = topics.stream()
                    .map(topic -> new TopicDTO(
                            topic.getTopicId(),
                            topic.getTopicName(),
                            topic.getCourse().getCourseId()))
                    .collect(Collectors.toList());

            System.out.println("Returning " + topicDTOs.size() + " topic DTOs");
            return topicDTOs;
        } catch (Exception e) {
            System.err.println("Error fetching topics for course " + courseId + ": " + e.getMessage());
            e.printStackTrace();
            throw e;
        }
    }

    // POST topic under a specific course
    @PostMapping("/course/{courseId}")
    public Topic addTopicToCourse(@PathVariable Long courseId, @RequestBody Topic topic) {
        return courseRepository.findById(courseId).map(course -> {
            topic.setCourse(course);
            return topicRepository.save(topic);
        }).orElseThrow(() -> new RuntimeException("Course not found"));
    }

    // PUT (update) topic
    @PutMapping("/{id}")
    public Topic updateTopic(@PathVariable Long id, @RequestBody Topic updatedTopic) {
        return topicRepository.findById(id).map(topic -> {
            topic.setTopicName(updatedTopic.getTopicName());
            return topicRepository.save(topic);
        }).orElseThrow(() -> new RuntimeException("Topic not found"));
    }

    // DELETE topic
    @DeleteMapping("/{id}")
    public void deleteTopic(@PathVariable Long id) {
        topicRepository.deleteById(id);
    }
}
