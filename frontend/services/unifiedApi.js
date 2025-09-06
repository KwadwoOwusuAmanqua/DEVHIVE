import AsyncStorage from '@react-native-async-storage/async-storage';

// Unified API Service for DevHIVE Integration
const API_BASE_URL = 'http://10.132.236.160:8082/api';

class UnifiedApiService {
    constructor() {
        this.baseURL = API_BASE_URL;
    }

    // Generic API request method
    async makeRequest(endpoint, options = {}) {
        const url = `${this.baseURL}${endpoint}`;
        
        // Get token from AsyncStorage if available
        let token = null;
        try {
            token = await AsyncStorage.getItem('auth-token');
        } catch (error) {
            console.log('Could not get auth token:', error);
        }
        
        const headers = {
            'Content-Type': 'application/json',
            ...options.headers
        };
        
        // Add authorization header if token is available
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }
        
        const config = {
            headers,
            ...options
        };

        try {
            const response = await fetch(url, config);
            
            // Check if response has content
            const contentType = response.headers.get('content-type');
            if (contentType && contentType.includes('application/json')) {
                const data = await response.json();
                
                if (!response.ok) {
                    throw new Error(data.message || `HTTP ${response.status}`);
                }
                
                return data;
            } else {
                // Handle non-JSON responses
                const text = await response.text();
                
                if (!response.ok) {
                    throw new Error(`HTTP ${response.status}: ${text}`);
                }
                
                // Try to parse as JSON if it's not empty
                if (text.trim()) {
                    try {
                        return JSON.parse(text);
                    } catch (e) {
                        return { message: text };
                    }
                } else {
                    return null;
                }
            }
        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    }

    // 1. User Authentication & Management (User MicroApp)
    async login(credentials) {
        const response = await this.makeRequest('/login', {
            method: 'POST',
            body: JSON.stringify(credentials)
        });
        
        // Handle new JSON response format
        if (response && response.success && response.token) {
            return response.token;
        } else {
            throw new Error(response?.message || 'Login failed');
        }
    }

    async register(userData) {
        const response = await this.makeRequest('/register', {
            method: 'POST',
            body: JSON.stringify(userData)
        });
        
        // Handle new JSON response format
        if (response && response.success) {
            return response.data;
        } else {
            throw new Error(response?.message || 'Registration failed');
        }
    }

    async validateToken(token) {
        const response = await this.makeRequest('/validate-token', {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        // Handle new JSON response format
        return response && response.success;
    }

    // 2. Course Selection & Learning (Learn MicroApp)
    async getAllCourses() {
        const response = await this.makeRequest('/courses');
        // Handle both direct array and wrapped response
        if (Array.isArray(response)) {
            return response;
        } else if (response && response.data) {
            return response.data;
        }
        return [];
    }

    async getCourseById(courseId) {
        const response = await this.makeRequest(`/courses/${courseId}`);
        // Handle both direct object and wrapped response
        if (response && response.data) {
            return response.data;
        }
        return response;
    }

    async selectCourse(userId, courseId) {
        const response = await this.makeRequest('/integration/select-course', {
            method: 'POST',
            body: JSON.stringify({ userId, courseId })
        });
        
        // Handle new JSON response format
        if (response && response.success) {
            return response.data;
        } else {
            throw new Error(response?.message || 'Failed to select course');
        }
    }

    async getTopicsByCourse(courseId) {
        const response = await this.makeRequest(`/topics/course/${courseId}`);
        // Handle both direct array and wrapped response
        if (Array.isArray(response)) {
            return response;
        } else if (response && response.data) {
            return response.data;
        }
        return [];
    }

    async getLessonsByTopic(topicId) {
        return this.makeRequest(`/lessons/topic/${topicId}`);
    }

    async getLessonById(lessonId) {
        return this.makeRequest(`/lessons/${lessonId}`);
    }

    async getQuizByLesson(lessonId) {
        return this.makeRequest(`/quizzes/lesson/${lessonId}`);
    }

    async saveLessonProgress(progress) {
        return this.makeRequest('/user-lesson-progress', {
            method: 'POST',
            body: JSON.stringify(progress)
        });
    }

    async saveQuizProgress(progress) {
        return this.makeRequest('/user-quiz-progress', {
            method: 'POST',
            body: JSON.stringify(progress)
        });
    }

    // 3. Subscription & Payment (Subs MicroApp)
    async getUserData(userId) {
        return this.makeRequest(`/integration/user-data/${userId}`);
    }

    async getAvailablePlans() {
        const response = await this.makeRequest('/plans');
        // Handle new JSON response format
        if (response && response.success) {
            return response;
        } else {
            throw new Error(response?.message || 'Failed to get plans');
        }
    }

    async getPlanById(planId) {
        const response = await this.makeRequest(`/plans/${planId}`);
        // Handle new JSON response format
        if (response && response.success) {
            return response;
        } else {
            throw new Error(response?.message || 'Failed to get plan');
        }
    }

    async getUserSubscriptions(userId) {
        return this.makeRequest(`/subscriptions/user/${userId}`);
    }

    async getActiveSubscription(userId) {
        return this.makeRequest(`/subscriptions/active/user/${userId}`);
    }

    async initializeCardPayment(paymentData) {
        const response = await this.makeRequest('/payments/card/initialize', {
            method: 'POST',
            body: JSON.stringify(paymentData)
        });
        
        // Handle new JSON response format
        if (response && response.success) {
            return response;
        } else {
            throw new Error(response?.message || 'Failed to initialize card payment');
        }
    }

    async initializeMobileMoneyPayment(paymentData) {
        const response = await this.makeRequest('/payments/momo/initialize', {
            method: 'POST',
            body: JSON.stringify(paymentData)
        });
        
        // Handle new JSON response format
        if (response && response.success) {
            return response;
        } else {
            throw new Error(response?.message || 'Failed to initialize mobile money payment');
        }
    }

    async verifyPayment(reference) {
        const response = await this.makeRequest(`/payments/verify?reference=${reference}`);
        
        // Handle new JSON response format
        if (response && response.success) {
            return response;
        } else {
            throw new Error(response?.message || 'Failed to verify payment');
        }
    }

    // 4. Practice & IDE (IDE MicroApp)
    async createProject(projectData) {
        const response = await this.makeRequest('/projects', {
            method: 'POST',
            body: JSON.stringify(projectData)
        });
        
        // Handle new JSON response format
        if (response && response.success) {
            return response.data;
        } else {
            throw new Error(response?.message || 'Failed to create project');
        }
    }

    async getAllProjects() {
        const response = await this.makeRequest('/projects');
        // Handle both direct array and wrapped response
        if (Array.isArray(response)) {
            return response;
        } else if (response && response.data) {
            return response.data;
        }
        return [];
    }

    async getProject(id) {
        const response = await this.makeRequest(`/projects/${id}`);
        // Handle both direct object and wrapped response
        if (response && response.data) {
            return response.data;
        }
        return response;
    }

    async deleteProject(id) {
        const response = await this.makeRequest(`/projects/${id}`, {
            method: 'DELETE'
        });
        
        // Handle new JSON response format
        if (response && response.success) {
            return response.data;
        } else {
            throw new Error(response?.message || 'Failed to delete project');
        }
    }

    async runProject(id) {
        const response = await this.makeRequest(`/projects/${id}/run`, {
            method: 'POST'
        });
        
        // Handle new JSON response format
        if (response && response.success) {
            return response;
        } else {
            throw new Error(response?.message || 'Failed to run project');
        }
    }

    async testPiston() {
        return this.makeRequest('/projects/test/piston');
    }

    async getProjectHealth() {
        return this.makeRequest('/projects/health');
    }

    // 5. Unified Dashboard
    async getDashboardData(userId) {
        return this.makeRequest(`/integration/dashboard/${userId}`);
    }

    // 6. Health Check
    async healthCheck() {
        return this.makeRequest('/health');
    }

    async dbTest() {
        return this.makeRequest('/health/db-test');
    }

    // User-Course Association (Learn MicroApp)
    async getUserCourses(userId) {
        return this.makeRequest(`/user-courses/${userId}`);
    }
    
    async addUserCourse(userId, courseId) {
        const payload = { userId, courseId };
        console.log('Sending to backend:', JSON.stringify(payload));
        return this.makeRequest('/user-courses', {
            method: 'POST',
            body: JSON.stringify(payload)
        });
    }

    async isUserEnrolledInCourse(userId, courseId) {
        try {
            const userCourses = await this.getUserCourses(userId);
            if (userCourses && Array.isArray(userCourses)) {
                return userCourses.some(course => course.courseId === courseId || course.id === courseId);
            }
            return false;
        } catch (error) {
            console.error('Error checking enrollment status:', error);
            return false;
        }
    }

    // Lesson Progress Tracking
    async getLessonProgress(userId, lessonId) {
        return this.makeRequest(`/user-lesson-progress?userId=${userId}&lessonId=${lessonId}`);
    }

    async saveLessonProgress(progressData) {
        return this.makeRequest('/user-lesson-progress', {
            method: 'POST',
            body: JSON.stringify(progressData)
        });
    }

    // Quiz Progress Tracking
    async getQuizProgress(userId, quizId) {
        return this.makeRequest(`/user-quiz-progress?userId=${userId}&quizId=${quizId}`);
    }

    async saveQuizProgress(progressData) {
        return this.makeRequest('/user-quiz-progress', {
            method: 'POST',
            body: JSON.stringify(progressData)
        });
    }
}

// Create and export a singleton instance
const unifiedApi = new UnifiedApiService();
export default unifiedApi; 