import React from 'react';
import {
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useEnrollmentStatus } from '../../hooks/useEnrollmentStatus';
import EnrollmentButton from '../../components/EnrollmentButton';

export default function NetworkAdministratorCourse({ navigation }) {
  const { isEnrolled, checkingEnrollment, enrollInCourse } = useEnrollmentStatus(7); // 7 is courseId for Network Administrator

  const topics = [
    { id: 1, title: 'Network Fundamentals', description: 'Learn the basics of networking' },
    { id: 2, title: 'Network Infrastructure', description: 'Design and manage network infrastructure' },
    { id: 3, title: 'Network Security', description: 'Secure network systems and data' },
    { id: 4, title: 'Network Monitoring', description: 'Monitor and troubleshoot networks' },
    { id: 5, title: 'Advanced Networking', description: 'Advanced network administration techniques' }
  ];

  const handleBack = () => {
    navigation.goBack();
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#2563EB" />
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Header Section */}
        <View style={styles.header}>
          <View style={styles.headerContent}>
            <View style={styles.courseIconContainer}>
              <Ionicons name="wifi-outline" size={32} color="#FFFFFF" />
            </View>
            <View style={styles.headerText}>
              <Text style={styles.courseTitle}>Network Administrator</Text>
              <Text style={styles.courseSubtitle}>Master network infrastructure and security</Text>
            </View>
          </View>
        </View>

        {/* Course Overview */}
        <View style={styles.descriptionContainer}>
          <View style={styles.sectionHeader}>
            <Ionicons name="information-circle-outline" size={24} color="#2563EB" />
            <Text style={styles.descriptionTitle}>Course Overview</Text>
          </View>
          <Text style={styles.descriptionText}>
            Master the fundamentals of network administration including network design, routing protocols, switching technologies, security implementation, and network monitoring. This comprehensive course prepares you for real-world network administration challenges.
          </Text>
        </View>

        {/* What You'll Learn */}
        <View style={styles.featuresContainer}>
          <View style={styles.sectionHeader}>
            <Ionicons name="checkmark-circle-outline" size={24} color="#2563EB" />
            <Text style={styles.featuresTitle}>What You'll Learn</Text>
          </View>
          <View style={styles.featureItem}>
            <Ionicons name="checkmark" size={16} color="#10B981" style={styles.featureIcon} />
            <Text style={styles.featureText}>Network Fundamentals & Protocols</Text>
          </View>
          <View style={styles.featureItem}>
            <Ionicons name="checkmark" size={16} color="#10B981" style={styles.featureIcon} />
            <Text style={styles.featureText}>Routing & Switching Technologies</Text>
          </View>
          <View style={styles.featureItem}>
            <Ionicons name="checkmark" size={16} color="#10B981" style={styles.featureIcon} />
            <Text style={styles.featureText}>Network Security & Firewalls</Text>
          </View>
          <View style={styles.featureItem}>
            <Ionicons name="checkmark" size={16} color="#10B981" style={styles.featureIcon} />
            <Text style={styles.featureText}>Network Troubleshooting</Text>
          </View>
          <View style={styles.featureItem}>
            <Ionicons name="checkmark" size={16} color="#10B981" style={styles.featureIcon} />
            <Text style={styles.featureText}>Network Monitoring & Management</Text>
          </View>
        </View>

        {/* Premium Upgrade Box */}
        <View style={styles.premiumBox}>
          <View style={styles.premiumIconContainer}>
            <Ionicons name="diamond-outline" size={32} color="#F59E0B" />
          </View>
          <Text style={styles.premiumBoxTitle}>Upgrade to Premium</Text>
          <Text style={styles.premiumBoxText}>Unlock real-world hands-on projects and advanced networking labs</Text>
        </View>

        {/* Enrollment Button */}
        <EnrollmentButton
          courseId={7}
          courseName="Network Administrator"
          isEnrolled={isEnrolled}
          checkingEnrollment={checkingEnrollment}
          onEnroll={enrollInCourse}
          onSuccess={() => navigation.goBack()}
        />

        {/* Back Button */}
        <TouchableOpacity
          style={styles.backButton}
          onPress={handleBack}
          activeOpacity={0.8}
        >
          <Ionicons name="arrow-back" size={20} color="#6B7280" style={styles.buttonIcon} />
          <Text style={styles.backButtonText}>Back to Courses</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  content: {
    flex: 1,
    paddingBottom: 40,
  },
  header: {
    backgroundColor: '#2563EB',
    paddingVertical: 32,
    paddingHorizontal: 24,
    paddingTop: 40,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  courseIconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  headerText: {
    flex: 1,
  },
  courseTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  courseSubtitle: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.8)',
    lineHeight: 22,
  },
  descriptionContainer: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    marginTop: 20,
    padding: 24,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  descriptionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1F2937',
    marginLeft: 12,
  },
  descriptionText: {
    fontSize: 16,
    color: '#6B7280',
    lineHeight: 24,
  },
  featuresContainer: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    marginTop: 16,
    padding: 24,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  featuresTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1F2937',
    marginLeft: 12,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  featureIcon: {
    marginRight: 12,
  },
  featureText: {
    fontSize: 16,
    color: '#374151',
    lineHeight: 22,
    flex: 1,
  },
  premiumBox: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    marginTop: 16,
    padding: 24,
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  premiumIconContainer: {
    marginBottom: 16,
  },
  premiumBoxTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 8,
    textAlign: 'center',
  },
  premiumBoxText: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 22,
  },

  backButton: {
    paddingVertical: 16,
    paddingHorizontal: 32,
    alignItems: 'center',
    alignSelf: 'center',
    marginTop: 16,
    marginBottom: 40,
    backgroundColor: 'transparent',
    flexDirection: 'row',
  },
  backButtonText: {
    color: '#6B7280',
    fontSize: 16,
    fontWeight: '500',
    marginLeft: 8,
  },
}); 