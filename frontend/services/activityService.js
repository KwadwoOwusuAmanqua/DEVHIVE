import AsyncStorage from '@react-native-async-storage/async-storage';

class ActivityService {
  constructor() {
    this.ACTIVITY_STORAGE_KEY = 'devhive_user_activities';
    this.MAX_ACTIVITIES = 10; // Keep last 10 activities
  }

  // Get all activities for a user
  async getActivities(userId) {
    try {
      const key = `${this.ACTIVITY_STORAGE_KEY}_${userId}`;
      const activities = await AsyncStorage.getItem(key);
      return activities ? JSON.parse(activities) : [];
    } catch (error) {
      console.error('Error getting activities:', error);
      return [];
    }
  }

  // Add a new activity
  async addActivity(userId, activity) {
    try {
      const key = `${this.ACTIVITY_STORAGE_KEY}_${userId}`;
      const currentActivities = await this.getActivities(userId);
      
      const newActivity = {
        id: Date.now(),
        userId,
        type: activity.type || 'general',
        title: activity.title,
        description: activity.description,
        icon: activity.icon || '📊',
        timestamp: new Date().toISOString(),
        metadata: activity.metadata || {},
        ...activity
      };

      // Add new activity to the beginning
      const updatedActivities = [newActivity, ...currentActivities];
      
      // Keep only the last MAX_ACTIVITIES
      const trimmedActivities = updatedActivities.slice(0, this.MAX_ACTIVITIES);
      
      await AsyncStorage.setItem(key, JSON.stringify(trimmedActivities));
      return newActivity;
    } catch (error) {
      console.error('Error adding activity:', error);
      return null;
    }
  }

  // Add learning activity
  async addLearningActivity(userId, courseName, lessonTitle, progress) {
    return this.addActivity(userId, {
      type: 'learning',
      title: `Completed lesson in ${courseName}`,
      description: lessonTitle,
      icon: '🎓',
      metadata: {
        courseName,
        lessonTitle,
        progress,
        action: 'completed_lesson'
      }
    });
  }

  // Add practice activity
  async addPracticeActivity(userId, language, projectName) {
    return this.addActivity(userId, {
      type: 'practice',
      title: `Created ${language} project`,
      description: projectName,
      icon: '⚡',
      metadata: {
        language,
        projectName,
        action: 'created_project'
      }
    });
  }

  // Add course enrollment activity
  async addEnrollmentActivity(userId, courseName) {
    return this.addActivity(userId, {
      type: 'enrollment',
      title: `Enrolled in ${courseName}`,
      description: 'Started a new course',
      icon: '📚',
      metadata: {
        courseName,
        action: 'enrolled_course'
      }
    });
  }

  // Add quiz completion activity
  async addQuizActivity(userId, courseName, quizTitle, score) {
    return this.addActivity(userId, {
      type: 'quiz',
      title: `Completed quiz in ${courseName}`,
      description: `${quizTitle} - Score: ${score}%`,
      icon: '✅',
      metadata: {
        courseName,
        quizTitle,
        score,
        action: 'completed_quiz'
      }
    });
  }

  // Add premium subscription activity
  async addPremiumActivity(userId, planName) {
    return this.addActivity(userId, {
      type: 'premium',
      title: `Upgraded to ${planName}`,
      description: 'Premium subscription activated',
      icon: '💎',
      metadata: {
        planName,
        action: 'upgraded_premium'
      }
    });
  }

  // Clear all activities for a user
  async clearActivities(userId) {
    try {
      const key = `${this.ACTIVITY_STORAGE_KEY}_${userId}`;
      await AsyncStorage.removeItem(key);
      return true;
    } catch (error) {
      console.error('Error clearing activities:', error);
      return false;
    }
  }

  // Get activities by type
  async getActivitiesByType(userId, type) {
    try {
      const activities = await this.getActivities(userId);
      return activities.filter(activity => activity.type === type);
    } catch (error) {
      console.error('Error getting activities by type:', error);
      return [];
    }
  }

  // Format timestamp for display
  formatTimestamp(timestamp) {
    const now = new Date();
    const activityTime = new Date(timestamp);
    const diffInMinutes = Math.floor((now - activityTime) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    
    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) return `${diffInHours}h ago`;
    
    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays < 7) return `${diffInDays}d ago`;
    
    return activityTime.toLocaleDateString();
  }
}

export default new ActivityService(); 