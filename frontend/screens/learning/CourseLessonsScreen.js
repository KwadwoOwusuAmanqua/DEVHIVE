import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const CourseLessonsScreen = ({ route, navigation }) => {
  const { courseId, courseName } = route.params;
  const [lessons, setLessons] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLessons();
  }, [courseId]);

  const fetchLessons = async () => {
    try {
      // This would connect to the unified backend
      const response = await fetch(`http://localhost:8082/api/lessons/topic/${courseId}`);
      const data = await response.json();
      setLessons(data);
    } catch (error) {
      console.error('Error fetching lessons:', error);
      // Mock data for demo
      setLessons([
        { id: 1, title: 'Introduction to Programming', duration: '15 min', completed: true },
        { id: 2, title: 'Variables and Data Types', duration: '20 min', completed: true },
        { id: 3, title: 'Control Structures', duration: '25 min', completed: false },
        { id: 4, title: 'Functions and Methods', duration: '30 min', completed: false },
        { id: 5, title: 'Object-Oriented Programming', duration: '35 min', completed: false },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleLessonPress = (lesson) => {
    navigation.navigate('LessonDetail', { lesson, courseName });
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#4A60FF" />
        <Text style={styles.loadingText}>Loading lessons...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color="#4A60FF" />
        </TouchableOpacity>
        <Text style={styles.title}>{courseName}</Text>
      </View>

      <ScrollView style={styles.content}>
        <View style={styles.progressContainer}>
          <Text style={styles.progressTitle}>Course Progress</Text>
          <View style={styles.progressBar}>
            <View style={styles.progressFill} />
          </View>
          <Text style={styles.progressText}>2 of 5 lessons completed</Text>
        </View>

        <View style={styles.lessonsContainer}>
          <Text style={styles.sectionTitle}>Lessons</Text>
          
          {lessons.map((lesson) => (
            <TouchableOpacity
              key={lesson.id}
              style={styles.lessonCard}
              onPress={() => handleLessonPress(lesson)}
            >
              <View style={styles.lessonInfo}>
                <View style={styles.lessonHeader}>
                  <Text style={styles.lessonTitle}>{lesson.title}</Text>
                  {lesson.completed && (
                    <Ionicons name="checkmark-circle" size={20} color="#28a745" />
                  )}
                </View>
                <Text style={styles.lessonDuration}>{lesson.duration}</Text>
              </View>
              <Ionicons name="chevron-forward" size={24} color="#4A60FF" />
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  backButton: {
    marginRight: 15,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  content: {
    flex: 1,
  },
  progressContainer: {
    margin: 20,
    padding: 16,
    backgroundColor: '#fff',
    borderRadius: 12,
  },
  progressTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  progressBar: {
    height: 8,
    backgroundColor: '#e0e0e0',
    borderRadius: 4,
    marginBottom: 8,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#4A60FF',
    borderRadius: 4,
    width: '40%',
  },
  progressText: {
    fontSize: 14,
    color: '#666',
  },
  lessonsContainer: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 15,
  },
  lessonCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  lessonInfo: {
    flex: 1,
  },
  lessonHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  lessonTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    flex: 1,
  },
  lessonDuration: {
    fontSize: 14,
    color: '#666',
  },
});

export default CourseLessonsScreen; 