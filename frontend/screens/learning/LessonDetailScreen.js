import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Animated,
  ActivityIndicator,
} from 'react-native';
import { useAuth } from '../../context/AuthContext';
import unifiedApi from '../../services/unifiedApi';

const PRIMARY_BLUE = '#3498db';
const COMPLETED_GREEN = '#28a745';

const LessonDetailScreen = ({ route, navigation }) => {
  const { user } = useAuth();
  const userId = user?.id || 1;
  const { topic, initialLessonIndex = 0 } = route.params;
  
  const [currentLessonIndex, setCurrentLessonIndex] = useState(initialLessonIndex);
  const [currentQuiz, setCurrentQuiz] = useState(null);
  const [quizLoading, setQuizLoading] = useState(true);
  const [quizError, setQuizError] = useState(null);
  const [currentQuizAnswers, setCurrentQuizAnswers] = useState({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [completedLessons, setCompletedLessons] = useState({});
  const [progressAnim] = useState(new Animated.Value(0));

  const currentLesson = topic.lessons && topic.lessons.length > 0 ? topic.lessons[currentLessonIndex] : null;
  const totalLessons = topic.lessons ? topic.lessons.length : 0;
  const completedCount = topic.lessons ? topic.lessons.filter((l) => completedLessons[l.lessonId]).length : 0;
  const progressPercent = totalLessons > 0 ? completedCount / totalLessons : 0;

  // Fetch quiz for current lesson
  useEffect(() => {
    if (!currentLesson) return;
    setQuizLoading(true);
    setQuizError(null);
    setCurrentQuiz(null);
    
    unifiedApi.getQuizByLesson(currentLesson.lessonId)
      .then(setCurrentQuiz)
      .catch(e => setQuizError('Failed to fetch quiz'))
      .finally(() => setQuizLoading(false));
  }, [currentLesson]);

  // Fetch all lesson progress for user when component mounts
  useEffect(() => {
    if (!userId || !topic.lessons || topic.lessons.length === 0) return;
    
    console.log('Loading progress for all lessons in topic');
    const lessonIds = topic.lessons.map(lesson => lesson.lessonId);
    
    // Load progress for all lessons in parallel
    Promise.all(
      lessonIds.map(lessonId =>
        unifiedApi.getLessonProgress(userId, lessonId)
          .then(progress => ({ lessonId, isCompleted: progress && progress.isCompleted }))
          .catch(() => ({ lessonId, isCompleted: false }))
      )
    ).then(results => {
      const completedMap = {};
      results.forEach(({ lessonId, isCompleted }) => {
        if (isCompleted) {
          completedMap[lessonId] = true;
        }
      });
      console.log('Loaded completed lessons:', Object.keys(completedMap));
      setCompletedLessons(completedMap);
    });
  }, [userId, topic.lessons]);

  useEffect(() => {
    Animated.timing(progressAnim, {
      toValue: progressPercent,
      duration: 500,
      useNativeDriver: false,
    }).start();
  }, [progressPercent]);

  useEffect(() => {
    resetQuizState();
  }, [currentLesson]);

  const handleNext = () => {
    if (currentLessonIndex < topic.lessons.length - 1) {
      setCurrentLessonIndex(currentLessonIndex + 1);
    } else {
      Alert.alert('End of Topic', 'You have completed all lessons in this topic!');
    }
  };

  const handlePrevious = () => {
    if (currentLessonIndex > 0) {
      setCurrentLessonIndex(currentLessonIndex - 1);
    } else {
      Alert.alert('Beginning', 'You are at the first lesson of this topic.');
    }
  };

  const handleOptionSelect = (questionId, optionKey) => {
    setCurrentQuizAnswers({
      ...currentQuizAnswers,
      [questionId]: optionKey,
    });
  };

  const handleSubmitQuiz = () => {
    setQuizSubmitted(true);
    const userAnswer = currentQuizAnswers[currentQuiz.quizId];
    const isCorrect = userAnswer === currentQuiz.correctAnswer;
    
    console.log('Submitting quiz - isCorrect:', isCorrect, 'lessonId:', currentLesson.lessonId);
    
    // Save quiz progress
    unifiedApi.saveQuizProgress({
      userId: Number(userId),
      quiz: { quizId: currentQuiz.quizId },
      selectedAnswer: userAnswer,
      isCorrect,
    }).then(() => {
      console.log('Quiz progress saved successfully');
    }).catch(error => {
      console.error('Failed to save quiz progress:', error);
    });
    
    if (isCorrect) {
      console.log('Marking lesson as completed:', currentLesson.lessonId);
      setCompletedLessons((prev) => {
        const updated = { ...prev, [currentLesson.lessonId]: true };
        console.log('Updated completed lessons:', Object.keys(updated));
        return updated;
      });
      
      // Save lesson progress
      unifiedApi.saveLessonProgress({
        userId: Number(userId),
        lesson: { lessonId: currentLesson.lessonId },
        isCompleted: true,
      }).then(() => {
        console.log('Lesson progress saved successfully');
      }).catch(error => {
        console.error('Failed to save lesson progress:', error);
      });
    }
    
    Alert.alert(
      'Quiz Results',
      isCorrect
        ? 'Correct! Lesson marked as completed.'
        : `Incorrect. The correct answer is option ${currentQuiz.correctAnswer}.`
    );
  };

  const resetQuizState = () => {
    setCurrentQuizAnswers({});
    setQuizSubmitted(false);
  };

  const markLessonAsCompleted = () => {
    if (!currentLesson || !userId) return;
    
    console.log('Manually marking lesson as completed:', currentLesson.lessonId);
    setCompletedLessons((prev) => {
      const updated = { ...prev, [currentLesson.lessonId]: true };
      console.log('Updated completed lessons:', Object.keys(updated));
      return updated;
    });
    
    // Save lesson progress
    unifiedApi.saveLessonProgress({
      userId: Number(userId),
      lesson: { lessonId: currentLesson.lessonId },
      isCompleted: true,
    }).then(() => {
      console.log('Lesson progress saved successfully');
      Alert.alert('Success', 'Lesson marked as completed!');
    }).catch(error => {
      console.error('Failed to save lesson progress:', error);
      Alert.alert('Error', 'Failed to save lesson progress');
    });
  };

  const progressBarWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  const allCompleted = totalLessons > 0 && completedCount === totalLessons;

  if (!currentLesson) {
    return (
      <View style={styles.container}>
        <Text style={styles.header}>No lessons available for this topic.</Text>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
          activeOpacity={0.7}
        >
          <Text style={styles.backButtonText}>Back to Topics</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header with back button */}
      <View style={styles.headerContainer}>
        <TouchableOpacity
          style={styles.headerBackButton}
          onPress={() => navigation.goBack()}
          activeOpacity={0.7}
        >
          <Text style={styles.headerBackButtonText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Topic: {topic.topicName}</Text>
        <TouchableOpacity
          style={styles.headerCourseButton}
          onPress={() => navigation.navigate('Learn')}
          activeOpacity={0.7}
        >
          <Text style={styles.headerCourseButtonText}>Course</Text>
        </TouchableOpacity>
      </View>
      
      {/* Progress Bar */}
      <View style={styles.progressBarContainer}>
        <Animated.View style={[styles.progressBar, { width: progressBarWidth }]} />
        <Text style={styles.progressText}>{`${completedCount}/${totalLessons} Lessons Completed (${Math.round(progressPercent * 100)}%)`}</Text>
      </View>
      
      {/* Lesson List with completion status */}
      <ScrollView horizontal style={styles.lessonList} showsHorizontalScrollIndicator={false}>
        {topic.lessons.map((lesson, idx) => (
          <TouchableOpacity
            key={lesson.lessonId}
            style={[styles.lessonChip, idx === currentLessonIndex && styles.lessonChipActive, completedLessons[lesson.lessonId] && styles.lessonChipCompleted]}
            onPress={() => setCurrentLessonIndex(idx)}
            activeOpacity={0.7}
          >
            <Text style={[styles.lessonChipText, completedLessons[lesson.lessonId] && styles.lessonChipTextCompleted]}>
              {lesson.lessonOrder}
              {completedLessons[lesson.lessonId] ? ' ✓' : ''}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
      
      {/* Current Lesson Info */}
      <View style={styles.positionInfo}>
        <Text style={styles.positionText}>
          Lesson {currentLesson.lessonOrder}: {currentLesson.lessonTitle}
        </Text>
      </View>
      
      {/* Lesson Content */}
      <View style={styles.lessonContentContainer}>
        <Text style={styles.lessonTitle}>{currentLesson.lessonTitle}</Text>
        <Text style={styles.lessonText}>{currentLesson.lessonContent}</Text>
        
        {/* Manual completion button for lessons without quizzes */}
        {!currentQuiz && !completedLessons[currentLesson.lessonId] && (
          <TouchableOpacity 
            style={styles.markCompletedButton} 
            onPress={markLessonAsCompleted}
            activeOpacity={0.7}
          >
            <Text style={styles.markCompletedButtonText}>Mark as Completed</Text>
          </TouchableOpacity>
        )}
        
        {completedLessons[currentLesson.lessonId] && (
          <View style={styles.completedBadge}>
            <Text style={styles.completedBadgeText}>✓ Completed</Text>
          </View>
        )}
      </View>
      
      {/* Quiz Section */}
      <View style={styles.quizContainer}>
        <Text style={styles.quizTitle}>Quiz for this Lesson:</Text>
        {quizLoading ? (
          <ActivityIndicator size="large" color={PRIMARY_BLUE} />
        ) : quizError ? (
          <Text style={{ color: 'red' }}>{quizError}</Text>
        ) : currentQuiz ? (
          <View style={styles.questionContainer}>
            <Text style={styles.questionText}>{currentQuiz.question}</Text>
            {['A', 'B', 'C'].map((optionKey) => {
              const optionText = currentQuiz[`answer${optionKey}`];
              return (
                <TouchableOpacity
                  key={optionKey}
                  style={[
                    styles.optionButton,
                    currentQuizAnswers[currentQuiz.quizId] === optionKey && styles.optionButtonSelected,
                    quizSubmitted && optionKey === currentQuiz.correctAnswer && styles.optionButtonCorrect,
                    quizSubmitted && currentQuizAnswers[currentQuiz.quizId] === optionKey && optionKey !== currentQuiz.correctAnswer && styles.optionButtonIncorrect,
                  ]}
                  onPress={() => handleOptionSelect(currentQuiz.quizId, optionKey)}
                  disabled={quizSubmitted}
                  activeOpacity={0.7}
                >
                  <Text
                    style={[
                      styles.optionText,
                      currentQuizAnswers[currentQuiz.quizId] === optionKey && styles.optionTextSelected,
                      quizSubmitted && optionKey === currentQuiz.correctAnswer && styles.optionTextCorrect,
                      quizSubmitted && currentQuizAnswers[currentQuiz.quizId] === optionKey && optionKey !== currentQuiz.correctAnswer && styles.optionTextIncorrect,
                    ]}
                  >
                    {optionText}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        ) : (
          <Text>No quiz available for this lesson.</Text>
        )}
        {!quizSubmitted && currentQuiz ? (
          <TouchableOpacity style={styles.submitButton} onPress={handleSubmitQuiz} activeOpacity={0.7}>
            <Text style={styles.submitButtonText}>Submit Quiz</Text>
          </TouchableOpacity>
        ) : quizSubmitted && currentQuiz ? (
          <TouchableOpacity style={styles.retakeButton} onPress={resetQuizState} activeOpacity={0.7}>
            <Text style={styles.retakeButtonText}>Retake Quiz</Text>
          </TouchableOpacity>
        ) : null}
      </View>
      
      {/* Navigation Buttons */}
      <View style={styles.navigationButtons}>
        <TouchableOpacity
          style={[
            styles.navButton,
            currentLessonIndex === 0 && styles.navButtonDisabled,
          ]}
          onPress={handlePrevious}
          disabled={currentLessonIndex === 0}
          activeOpacity={0.7}
        >
          <Text style={styles.navButtonText}>Previous</Text>
        </TouchableOpacity>
        <Text style={styles.lessonCounter}>{`Lesson ${currentLessonIndex + 1}/${topic.lessons.length}`}</Text>
        <TouchableOpacity
          style={[
            styles.navButton,
            currentLessonIndex === topic.lessons.length - 1 && styles.navButtonDisabled,
          ]}
          onPress={handleNext}
          disabled={currentLessonIndex === topic.lessons.length - 1}
          activeOpacity={0.7}
        >
          <Text style={styles.navButtonText}>Next</Text>
        </TouchableOpacity>
      </View>
      
      {/* Back Button */}
      <TouchableOpacity
        style={styles.backButton}
        onPress={() => navigation.goBack()}
        activeOpacity={0.7}
      >
        <Text style={styles.backButtonText}>Back to Lessons</Text>
      </TouchableOpacity>
      
      {/* Back to Home Button */}
      <TouchableOpacity
        style={styles.homeButton}
        onPress={() => navigation.navigate('Home')}
        activeOpacity={0.7}
      >
        <Text style={styles.homeButtonText}>Back to Home</Text>
      </TouchableOpacity>
      
      {/* Completion Summary */}
      {allCompleted && (
        <View style={styles.completionSummary}>
          <Text style={styles.completionSummaryText}>🎉 All lessons in this topic completed! 🎉</Text>
        </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 20,
    paddingHorizontal: 20,
    paddingBottom: 150,
    backgroundColor: '#f8f8f8',
  },
  header: {
    fontSize: 24,
    fontWeight: 'bold',
    color: PRIMARY_BLUE,
    textAlign: 'center',
    marginBottom: 15,
  },
  headerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 15,
    paddingHorizontal: 10,
  },
  headerBackButton: {
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderRadius: 8,
    backgroundColor: '#e0e0e0',
  },
  headerBackButtonText: {
    color: '#333',
    fontSize: 14,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
    textAlign: 'center',
    marginHorizontal: 10,
  },
  headerCourseButton: {
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderRadius: 8,
    backgroundColor: '#e0e0e0',
  },
  headerCourseButtonText: {
    color: '#333',
    fontSize: 14,
  },
  progressBarContainer: {
    height: 30,
    marginBottom: 10,
    justifyContent: 'center',
  },
  progressBar: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    backgroundColor: PRIMARY_BLUE,
    borderRadius: 8,
    height: 10,
    zIndex: 1,
  },
  progressText: {
    zIndex: 2,
    textAlign: 'center',
    fontWeight: 'bold',
    color: '#333',
    fontSize: 14,
  },
  lessonList: {
    marginBottom: 10,
    minHeight: 40,
  },
  lessonChip: {
    backgroundColor: '#e0e0e0',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
    marginRight: 8,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  lessonChipActive: {
    borderColor: PRIMARY_BLUE,
    backgroundColor: '#d0e8fa',
  },
  lessonChipCompleted: {
    backgroundColor: '#d4edda',
    borderColor: COMPLETED_GREEN,
  },
  lessonChipText: {
    fontWeight: 'bold',
    color: '#333',
    fontSize: 15,
  },
  lessonChipTextCompleted: {
    color: COMPLETED_GREEN,
  },
  positionInfo: {
    backgroundColor: '#eaf4f4',
    padding: 10,
    borderRadius: 8,
    marginBottom: 15,
    borderLeftWidth: 5,
    borderLeftColor: PRIMARY_BLUE,
  },
  positionText: {
    fontSize: 14,
    color: '#333',
    marginBottom: 3,
  },
  lessonContentContainer: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 15,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  lessonTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#333',
  },
  lessonText: {
    fontSize: 16,
    lineHeight: 24,
    color: '#555',
  },
  quizContainer: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 15,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  quizTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    color: PRIMARY_BLUE,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    paddingBottom: 10,
  },
  questionContainer: {
    marginBottom: 15,
  },
  questionText: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 10,
    color: '#444',
  },
  optionButton: {
    backgroundColor: '#e0e0e0',
    paddingVertical: 12,
    paddingHorizontal: 15,
    borderRadius: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#d0d0d0',
  },
  optionButtonSelected: {
    backgroundColor: PRIMARY_BLUE,
    borderColor: PRIMARY_BLUE,
  },
  optionButtonCorrect: {
    backgroundColor: '#d4edda',
    borderColor: '#28a745',
  },
  optionButtonIncorrect: {
    backgroundColor: '#f8d7da',
    borderColor: '#dc3545',
  },
  optionText: {
    fontSize: 15,
    color: '#333',
  },
  optionTextSelected: {
    color: '#fff',
    fontWeight: 'bold',
  },
  optionTextCorrect: {
    color: '#155724',
    fontWeight: 'bold',
  },
  optionTextIncorrect: {
    color: '#721c24',
    fontWeight: 'bold',
  },
  submitButton: {
    backgroundColor: PRIMARY_BLUE,
    paddingVertical: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 10,
    shadowColor: PRIMARY_BLUE,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 5,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  retakeButton: {
    backgroundColor: '#6c757d',
    paddingVertical: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 10,
    shadowColor: '#6c757d',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 5,
  },
  retakeButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  navigationButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 30,
  },
  navButton: {
    backgroundColor: PRIMARY_BLUE,
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 8,
  },
  navButtonDisabled: {
    backgroundColor: '#a0a0a0',
  },
  navButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  lessonCounter: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#555',
    textAlign: 'center',
    flex: 1,
    marginHorizontal: 10,
  },
  backButton: {
    backgroundColor: '#6c757d',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 80,
  },
  backButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  homeButton: {
    backgroundColor: '#4CAF50', // A different color for the home button
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 80,
  },
  homeButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  completionSummary: {
    backgroundColor: '#eaf4f4',
    borderRadius: 10,
    padding: 15,
    marginTop: 15,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: COMPLETED_GREEN,
  },
  completionSummaryText: {
    color: COMPLETED_GREEN,
    fontWeight: 'bold',
    fontSize: 18,
  },
  markCompletedButton: {
    backgroundColor: COMPLETED_GREEN,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 15,
    shadowColor: COMPLETED_GREEN,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 3,
  },
  markCompletedButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  completedBadge: {
    backgroundColor: '#d4edda',
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderRadius: 20,
    alignSelf: 'flex-start',
    marginTop: 15,
    borderWidth: 1,
    borderColor: COMPLETED_GREEN,
  },
  completedBadgeText: {
    color: COMPLETED_GREEN,
    fontSize: 14,
    fontWeight: 'bold',
  },
});

export default LessonDetailScreen; 