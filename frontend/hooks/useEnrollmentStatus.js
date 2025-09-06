import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import unifiedApi from '../services/unifiedApi';

export const useEnrollmentStatus = (courseId) => {
  const { user } = useAuth();
  const userId = user?.id || user?.userId || user?.username || user?.email;
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [checkingEnrollment, setCheckingEnrollment] = useState(true);

  const checkEnrollmentStatus = async () => {
    try {
      setCheckingEnrollment(true);
      const enrolled = await unifiedApi.isUserEnrolledInCourse(userId, courseId);
      setIsEnrolled(enrolled);
    } catch (error) {
      console.error('Error checking enrollment:', error);
    } finally {
      setCheckingEnrollment(false);
    }
  };

  const enrollInCourse = async () => {
    try {
      await unifiedApi.addUserCourse(userId, courseId);
      setIsEnrolled(true);
      return true;
    } catch (error) {
      console.error('Error enrolling in course:', error);
      return false;
    }
  };

  useEffect(() => {
    if (userId && courseId) {
      checkEnrollmentStatus();
    }
  }, [userId, courseId]);

  return {
    isEnrolled,
    checkingEnrollment,
    enrollInCourse,
    refreshEnrollmentStatus: checkEnrollmentStatus
  };
}; 