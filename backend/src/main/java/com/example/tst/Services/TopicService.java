package com.example.tst.Services;

import com.example.tst.Models.Course;
import com.example.tst.Models.Topic;
import com.example.tst.Repository.CourseRepository;
import com.example.tst.Repository.TopicRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class TopicService {

    @Autowired
    private TopicRepository topicRepository;

    @Autowired
    private CourseRepository courseRepository;

    public List<Topic> getAllTopics() {
        return topicRepository.findAll();
    }

    public Optional<Topic> getTopicById(Long id) {
        return topicRepository.findById(id);
    }

    public List<Topic> getTopicsByCourse(Long courseId) {
        return topicRepository.findByCourse_CourseId(courseId);
    }

    public Topic addTopicToCourse(Long courseId, Topic topic) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new RuntimeException("Course not found"));
        topic.setCourse(course);
        return topicRepository.save(topic);
    }

    public Topic updateTopic(Long id, Topic updatedTopic) {
        return topicRepository.findById(id).map(topic -> {
            topic.setTopicName(updatedTopic.getTopicName());
            return topicRepository.save(topic);
        }).orElseThrow(() -> new RuntimeException("Topic not found"));
    }

    public void deleteTopic(Long id) {
        topicRepository.deleteById(id);
    }
}
