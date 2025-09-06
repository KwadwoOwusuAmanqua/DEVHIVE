import React, { useState } from 'react';
import {
  TouchableOpacity,
  View,
  Text,
  StyleSheet,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const EnrollmentButton = ({ 
  courseId, 
  courseName, 
  isEnrolled, 
  checkingEnrollment, 
  onEnroll, 
  onSuccess 
}) => {
  const [enrolling, setEnrolling] = useState(false);

  const handleEnrollment = async () => {
    if (isEnrolled) {
      Alert.alert('Already Enrolled', `You are already enrolled in ${courseName}!`);
      return;
    }

    Alert.alert(
      'Start Course',
      `Would you like to start ${courseName} course?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Start',
          onPress: async () => {
            setEnrolling(true);
            try {
              const success = await onEnroll();
              if (success) {
                if (global.addActivity) {
                  global.addActivity({
                    text: `Started ${courseName} course`,
                    time: 'Just now',
                    icon: '📚'
                  });
                }
                Alert.alert('Success', `${courseName} course started successfully!`);
                if (onSuccess) {
                  onSuccess();
                }
              } else {
                Alert.alert('Error', 'Failed to enroll in course.');
              }
            } catch (error) {
              Alert.alert('Error', 'Failed to enroll in course.');
            } finally {
              setEnrolling(false);
            }
          }
        }
      ]
    );
  };

  if (checkingEnrollment) {
    return (
      <View style={styles.loadingButton}>
        <Ionicons name="refresh" size={20} color="#6B7280" style={styles.buttonIcon} />
        <Text style={styles.loadingButtonText}>Checking enrollment...</Text>
      </View>
    );
  }

  if (isEnrolled) {
    return (
      <View style={styles.enrolledButton}>
        <Ionicons name="checkmark-circle" size={20} color="#10B981" style={styles.buttonIcon} />
        <Text style={styles.enrolledButtonText}>Already Enrolled</Text>
      </View>
    );
  }

  return (
    <TouchableOpacity
      style={styles.startButton}
      onPress={handleEnrollment}
      activeOpacity={0.8}
      disabled={enrolling}
    >
      {enrolling ? (
        <>
          <Ionicons name="refresh" size={20} color="#FFFFFF" style={[styles.buttonIcon, styles.spinning]} />
          <Text style={styles.startButtonText}>Enrolling...</Text>
        </>
      ) : (
        <>
          <Ionicons name="play" size={20} color="#FFFFFF" style={styles.buttonIcon} />
          <Text style={styles.startButtonText}>Start Course</Text>
        </>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  startButton: {
    backgroundColor: '#2563EB',
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 12,
    alignItems: 'center',
    alignSelf: 'center',
    marginTop: 24,
    marginHorizontal: 20,
    flexDirection: 'row',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  startButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  loadingButton: {
    backgroundColor: '#F3F4F6',
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 12,
    alignItems: 'center',
    alignSelf: 'center',
    marginTop: 24,
    marginHorizontal: 20,
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  loadingButtonText: {
    color: '#6B7280',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  enrolledButton: {
    backgroundColor: '#F0FDF4',
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 12,
    alignItems: 'center',
    alignSelf: 'center',
    marginTop: 24,
    marginHorizontal: 20,
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: '#10B981',
  },
  enrolledButtonText: {
    color: '#10B981',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  buttonIcon: {
    marginRight: 8,
  },
  spinning: {
    transform: [{ rotate: '360deg' }],
  },
});

export default EnrollmentButton; 