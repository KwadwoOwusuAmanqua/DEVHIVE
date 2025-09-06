import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import unifiedApi from '../services/unifiedApi';
import { useAuth } from '../context/AuthContext';
import activityService from '../services/activityService';

const PRIMARY_BLUE = '#3498db';

const LearnScreen = ({ navigation }) => {
  const { user, token } = useAuth();
  const userId = user?.id || 1;
  const [courses, setCourses] = useState([]);
  const [allCourses, setAllCourses] = useState([]);
  const [showEnroll, setShowEnroll] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [topics, setTopics] = useState([]);
  const [selectedTopic, setSelectedTopic] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!userId) return;
      setLoading(true);
    setError(null);
    unifiedApi.getUserCourses(userId)
      .then(userCourses => {
        if (userCourses && Array.isArray(userCourses) && userCourses.length > 0) {
          setCourses(userCourses);
          setShowEnroll(false);
      } else {
          unifiedApi.getAllCourses()
            .then(all => {
              setAllCourses(all);
              setShowEnroll(true);
            })
            .catch(e => setError('Failed to fetch courses for enrollment'));
        }
      })
      .catch(e => setError('Failed to fetch user courses'))
      .finally(() => setLoading(false));
  }, [userId]);

  // Handle navigation focus to preserve state when returning from LessonDetailScreen
  useFocusEffect(
    React.useCallback(() => {
      // This will run when the screen comes into focus
      // We don't reset state here to preserve the navigation flow
    }, [])
  );

  const handleEnroll = async (courseId) => {
    setLoading(true);
    try {
      await unifiedApi.addUserCourse(userId, courseId);
      const userCourses = await unifiedApi.getUserCourses(userId);
      setCourses(userCourses);
      setShowEnroll(false);
      
      // Track enrollment activity
      const course = allCourses.find(c => c.courseId === courseId);
      if (course) {
        await activityService.addEnrollmentActivity(userId, course.courseName);
      }
    } catch (e) {
      setError('Failed to enroll in course');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectCourse = async (course) => {
    setSelectedCourse(course);
    setSelectedTopic(null);
    setLessons([]);
    setLoading(true);
    try {
      const topics = await unifiedApi.getTopicsByCourse(course.courseId);
      setTopics(topics);
    } catch (error) {
      setError('Error fetching topics');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectTopic = async (topic) => {
    setSelectedTopic(topic);
    setLoading(true);
    try {
      const lessons = await unifiedApi.getLessonsByTopic(topic.topicId);
      setLessons(lessons);
    } catch (error) {
      setError('Error fetching lessons');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectLesson = (lesson) => {
    // Create topic object with lessons for the LessonDetailScreen
    const topicWithLessons = { ...selectedTopic, lessons };
    navigation.navigate('LessonDetail', {
      lesson,
      topic: topicWithLessons,
      courseName: selectedCourse.courseName, // pass courseName explicitly
      initialLessonIndex: lessons.findIndex(l => l.lessonId === lesson.lessonId)
    });
  };

  const handleBackToCourses = () => {
    setSelectedCourse(null);
    setSelectedTopic(null);
    setTopics([]);
    setLessons([]);
  };

  const handleBackToTopics = () => {
    setSelectedTopic(null);
    setLessons([]);
  };

  const handleBackToHome = () => {
    setSelectedCourse(null);
    setSelectedTopic(null);
    setTopics([]);
    setLessons([]);
    // Navigate back to home tab
    navigation.navigate('Home');
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={PRIMARY_BLUE} />
        <Text style={styles.loadingText}>Loading your courses...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={() => window.location.reload()}>
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Show enrollment prompt if no courses
  if (showEnroll) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={handleBackToHome} style={styles.backButton}>
            <Text style={styles.backButtonText}>← Back to Home</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Enroll in Courses</Text>
          <Text style={styles.subtitle}>Select courses to start learning</Text>
        </View>
        <ScrollView style={styles.content}>
          {allCourses.map((course) => (
            <TouchableOpacity
              key={course.courseId || course.id} // use courseId or fallback to id
              style={styles.courseCard}
              onPress={() => handleEnroll(course.courseId)}
              activeOpacity={0.7}
            >
              <View style={styles.courseHeader}>
                <Text style={styles.courseName}>{course.courseName}</Text>
              </View>
              <Text style={styles.courseDescription} numberOfLines={3}>
                {course.courseDescription}
              </Text>
              <View style={styles.courseFooter}>
                <Text style={styles.courseAction}>Enroll →</Text>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>
    );
  }

  // Show course selection
  if (!selectedCourse) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Enrolled Courses</Text>
        </View>
        <ScrollView style={styles.content}>
          {courses.map((course) => (
            <TouchableOpacity
              key={course.courseId || course.id} // use courseId or fallback to id
              style={styles.courseCard}
              onPress={() => handleSelectCourse(course)}
              activeOpacity={0.7}
            >
              <View style={styles.courseHeader}>
                <Text style={styles.courseName}>{course.courseName}</Text>
              </View>
              <Text style={styles.courseDescription} numberOfLines={3}>
                {course.courseDescription}
              </Text>
              <View style={styles.courseFooter}>
                <Text style={styles.courseAction}>Start learning →</Text>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>
        <View style={{alignItems: 'center', justifyContent: 'center', marginVertical: 24}}>
          <TouchableOpacity onPress={handleBackToHome} style={[styles.backButton, {alignSelf: 'center'}]}>
            <Text style={styles.backButtonText}>← Back</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  // Show topic selection
  if (selectedCourse && !selectedTopic) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>{selectedCourse.courseName}</Text>
        </View>
        <View style={{flex: 1, paddingBottom: 80}}>
          <ScrollView style={styles.content}>
            {topics.map((topic) => (
              <TouchableOpacity
                key={topic.topicId || topic.id} // use topicId or fallback to id
                style={styles.topicCard}
                onPress={() => handleSelectTopic(topic)}
                activeOpacity={0.7}
              >
                <View style={styles.topicHeader}>
                  <Text style={styles.topicName}>{topic.topicName}</Text>
                </View>
                <View style={styles.topicFooter}>
                  <Text style={styles.topicAction}>Tap to start →</Text>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
          <TouchableOpacity onPress={handleBackToCourses} style={styles.backButton}>
            <Text style={styles.backButtonText}>← Back</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  // Show lesson selection
  if (selectedTopic && lessons.length > 0) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>{selectedTopic.topicName}</Text>
        </View>
        <View style={{flex: 1, paddingBottom: 80}}>
          <ScrollView style={styles.content}>
            {lessons.map((lesson) => (
              <TouchableOpacity
                key={lesson.lessonId || lesson.id} // use lessonId or fallback to id
                style={styles.lessonCard}
                onPress={() => handleSelectLesson(lesson)}
                activeOpacity={0.7}
              >
                <View style={styles.lessonHeader}>
                  <Text style={styles.lessonNumber}>Lesson {lesson.lessonOrder}</Text>
                  <Text style={styles.lessonTitle}>{lesson.lessonTitle}</Text>
                </View>
                <Text style={styles.lessonContent} numberOfLines={2}>
                  {lesson.lessonContent}
                </Text>
                <View style={styles.lessonFooter}>
                  <Text style={styles.lessonAction}>Start learning →</Text>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
          <TouchableOpacity onPress={handleBackToTopics} style={styles.backButton}>
            <Text style={styles.backButtonText}>← Back</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f8f8',
    paddingHorizontal: 20,
    paddingTop: 0, // Remove extra top padding
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8f8f8',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
  errorText: {
    fontSize: 18,
    color: '#e74c3c',
    textAlign: 'center',
    marginBottom: 10,
  },
  header: {
    paddingTop: 32, // Add some top padding for visibility
    paddingBottom: 16,
    alignItems: 'center',
    backgroundColor: '#f8f8f8',
    zIndex: 1,
  },
  backButton: {
    backgroundColor: PRIMARY_BLUE,
    paddingVertical: 12,
    paddingHorizontal: 32,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginBottom: 24,
    marginTop: 0,
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    zIndex: 2,
  },
  backButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: PRIMARY_BLUE,
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginTop: 5,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  courseCard: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 12,
    marginBottom: 15,
    shadowColor: PRIMARY_BLUE,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  courseHeader: {
    marginBottom: 15,
  },
  courseName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  courseDescription: {
    fontSize: 14,
    color: '#666',
  },
  courseFooter: {
    alignItems: 'flex-end',
  },
  courseAction: {
    fontSize: 14,
    color: PRIMARY_BLUE,
    fontWeight: '600',
  },
  topicCard: {
    backgroundColor: '#fff',
    padding: 18,
    borderRadius: 10,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: PRIMARY_BLUE,
  },
  topicHeader: {
    marginBottom: 10,
  },
  topicName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  topicFooter: {
    alignItems: 'flex-end',
  },
  topicAction: {
    fontSize: 14,
    color: PRIMARY_BLUE,
    fontWeight: '600',
  },
  lessonCard: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 10,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  lessonHeader: {
    marginBottom: 8,
  },
  lessonNumber: {
    fontSize: 12,
    color: PRIMARY_BLUE,
    fontWeight: '600',
    marginBottom: 4,
  },
  lessonTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  lessonContent: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
  },
  lessonFooter: {
    alignItems: 'flex-end',
  },
  lessonAction: {
    fontSize: 14,
    color: PRIMARY_BLUE,
    fontWeight: '600',
  },
  retryButton: {
    backgroundColor: PRIMARY_BLUE,
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignSelf: 'center',
    marginTop: 20,
  },
  retryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  homeButton: {
    flex: 1,
    alignItems: 'flex-end',
  },
  homeButtonText: {
    fontSize: 16,
    color: PRIMARY_BLUE,
    fontWeight: '600',
  },
});

export default LearnScreen; 