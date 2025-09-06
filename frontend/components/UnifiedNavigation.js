import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import unifiedApi from '../services/unifiedApi';

const UnifiedNavigation = ({ userId, onNavigate }) => {
    const [userData, setUserData] = useState(null);
    const [selectedCourse, setSelectedCourse] = useState(null);
    const [subscriptionStatus, setSubscriptionStatus] = useState(null);

    useEffect(() => {
        if (userId) {
            loadUserData();
            loadSubscriptionStatus();
        }
    }, [userId]);

    const loadUserData = async () => {
        try {
            const response = await unifiedApi.getUserData(userId);
            setUserData(response.data);
        } catch (error) {
            console.error('Failed to load user data:', error);
        }
    };

    const loadSubscriptionStatus = async () => {
        try {
            const response = await unifiedApi.getActiveSubscription(userId);
            setSubscriptionStatus(response.data);
        } catch (error) {
            console.error('Failed to load subscription status:', error);
        }
    };

    // 1. User MicroApp - Sign in flow
    const handleUserSignIn = () => {
        onNavigate('UserSignIn');
    };

    const handleUserSignUp = () => {
        onNavigate('UserSignUp');
    };

    // 2. Course Selection - Learn MicroApp integration
    const handleCourseSelection = async (courseId) => {
        try {
            const response = await unifiedApi.selectCourse(userId, courseId);
            setSelectedCourse(response);
            
            // Navigate to Learn screen with token
            onNavigate('Learn', { 
                token: response.token,
                courseId: response.courseId,
                courseName: response.courseName
            });
        } catch (error) {
            Alert.alert('Error', 'Failed to select course: ' + error.message);
        }
    };

    // 3. Subscription - Subs MicroApp integration
    const handleSubscription = () => {
        if (!userData) {
            Alert.alert('Error', 'User data not available');
            return;
        }

        onNavigate('Subscription', { 
            userId: userId,
            userEmail: userData.email,
            subscriptionStatus: subscriptionStatus
        });
    };

    // 4. Practice - IDE MicroApp integration
    const handlePractice = () => {
        onNavigate('Practice', { userId: userId });
    };

    // 5. Dashboard - Unified view
    const handleDashboard = async () => {
        try {
            const response = await unifiedApi.getDashboardData(userId);
            onNavigate('Dashboard', { dashboardData: response.data });
        } catch (error) {
            Alert.alert('Error', 'Failed to load dashboard: ' + error.message);
        }
    };

    return (
        <View style={styles.container}>
            <Text style={styles.title}>DevHIVE Unified Platform</Text>
            
            {!userId ? (
                // User Authentication (User MicroApp)
                <View style={styles.authSection}>
                    <Text style={styles.sectionTitle}>Welcome to DevHIVE</Text>
                    <TouchableOpacity style={styles.button} onPress={handleUserSignIn}>
                        <Text style={styles.buttonText}>Sign In</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.button} onPress={handleUserSignUp}>
                        <Text style={styles.buttonText}>Sign Up</Text>
                    </TouchableOpacity>
                </View>
            ) : (
                // Main Navigation (after authentication)
                <View style={styles.mainSection}>
                    <Text style={styles.welcomeText}>
                        Welcome, {userData?.username || 'User'}!
                    </Text>

                    {/* Course Selection (Learn MicroApp) */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Learning</Text>
                        <TouchableOpacity 
                            style={styles.button} 
                            onPress={() => handleCourseSelection(1)}
                        >
                            <Text style={styles.buttonText}>Web Development</Text>
                        </TouchableOpacity>
                        <TouchableOpacity 
                            style={styles.button} 
                            onPress={() => handleCourseSelection(2)}
                        >
                            <Text style={styles.buttonText}>Data Science</Text>
                        </TouchableOpacity>
                        <TouchableOpacity 
                            style={styles.button} 
                            onPress={() => handleCourseSelection(3)}
                        >
                            <Text style={styles.buttonText}>Mobile Development</Text>
                        </TouchableOpacity>
                    </View>

                    {/* Subscription (Subs MicroApp) */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Premium</Text>
                        <TouchableOpacity style={styles.button} onPress={handleSubscription}>
                            <Text style={styles.buttonText}>
                                {subscriptionStatus ? 'Manage Subscription' : 'Get Premium'}
                            </Text>
                        </TouchableOpacity>
                    </View>

                    {/* Practice (IDE MicroApp) */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Practice</Text>
                        <TouchableOpacity style={styles.button} onPress={handlePractice}>
                            <Text style={styles.buttonText}>Code Editor</Text>
                        </TouchableOpacity>
                    </View>

                    {/* Dashboard */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Dashboard</Text>
                        <TouchableOpacity style={styles.button} onPress={handleDashboard}>
                            <Text style={styles.buttonText}>View Dashboard</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 20,
        backgroundColor: '#f5f5f5',
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        textAlign: 'center',
        marginBottom: 30,
        color: '#333',
    },
    authSection: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    mainSection: {
        flex: 1,
    },
    welcomeText: {
        fontSize: 18,
        textAlign: 'center',
        marginBottom: 20,
        color: '#666',
    },
    section: {
        marginBottom: 30,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 15,
        color: '#333',
    },
    button: {
        backgroundColor: '#007AFF',
        padding: 15,
        borderRadius: 8,
        marginBottom: 10,
        alignItems: 'center',
    },
    buttonText: {
        color: 'white',
        fontSize: 16,
        fontWeight: '600',
    },
});

export default UnifiedNavigation; 