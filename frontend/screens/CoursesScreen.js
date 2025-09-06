import React, { useState, useEffect } from 'react';
import {
  Alert,
  FlatList,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { MaterialIcons, Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import unifiedApi from '../services/unifiedApi';

export default function CoursesScreen({ navigation }) {
  const { user } = useAuth();
  const userId = user?.id || user?.userId || user?.username || user?.email;
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [enrolling, setEnrolling] = useState(false);
  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const [loadingEnrollment, setLoadingEnrollment] = useState(true);

  // Map course names to their backend IDs
  const courseIdMap = {
    'Web Development': 1,
    'Data Science': 2,
    'Mobile App Development': 3,
    'Cyber Security': 4,
    'Data Analytics': 5,
    'Project Management': 6,
    'Network Administrator': 7,
    'Database Administration': 8,
    'Ethical Hacking': 9,
  };

  const courses = [
    { name: 'Web Development', icon: 'globe-outline', color: '#3B82F6' },
    { name: 'Data Science', icon: 'analytics-outline', color: '#10B981' },
    { name: 'Mobile App Development', icon: 'phone-portrait-outline', color: '#8B5CF6' },
    { name: 'Cyber Security', icon: 'shield-checkmark-outline', color: '#EF4444' },
    { name: 'Data Analytics', icon: 'bar-chart-outline', color: '#06B6D4' },
    { name: 'Project Management', icon: 'people-outline', color: '#F59E0B' },
    { name: 'Ethical Hacking', icon: 'bug-outline', color: '#DC2626' },
    { name: 'Database Administration', icon: 'server-outline', color: '#059669' },
    { name: 'Network Administrator', icon: 'wifi-outline', color: '#7C3AED' },
  ];

  const filteredCourses = courses.filter((course) =>
    course.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Load enrolled courses on component mount
  useEffect(() => {
    loadEnrolledCourses();
  }, []);

  const loadEnrolledCourses = async () => {
    try {
      setLoadingEnrollment(true);
      const userCourses = await unifiedApi.getUserCourses(userId);
      if (userCourses && Array.isArray(userCourses)) {
        const enrolledIds = userCourses.map(course => course.courseId || course.id);
        setEnrolledCourses(enrolledIds);
      }
    } catch (error) {
      console.error('Error loading enrolled courses:', error);
    } finally {
      setLoadingEnrollment(false);
    }
  };

  const isEnrolledInCourse = (courseName) => {
    const courseId = courseIdMap[courseName];
    return enrolledCourses.includes(courseId);
  };

  const handleCourseClick = (index) => {
    const courseName = filteredCourses[index].name;
    // Map course names to their respective screens
    const courseRoutes = {
      'Web Development': 'WebDevelopment',
      'Data Science': 'DataScience',
      'Mobile App Development': 'MobileAppDevelopment',
      'Cyber Security': 'CyberSecurity',
      'Data Analytics': 'DataAnalytics',
      'Project Management': 'ProjectManagement',
      'Network Administrator': 'NetworkAdministrator',
      'Database Administration': 'DatabaseAdministrator',
      'Ethical Hacking': 'EthicalHacking',
    };
    const route = courseRoutes[courseName];
    if (route) {
      navigation.navigate(route);
    } else {
      Alert.alert('Coming Soon', `${courseName} course will be available soon!`);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#2563EB" />
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Available Courses</Text>
      </View>
      {/* Search Container */}
      <View style={styles.searchContainer}>
        <View style={styles.searchInputContainer}>
          <Ionicons name="search-outline" size={20} color="#9CA3AF" style={styles.searchIcon} />
          <TextInput
            placeholder="Search courses..."
            value={searchTerm}
            onChangeText={(text) => setSearchTerm(text)}
            style={styles.input}
            placeholderTextColor="#9CA3AF"
          />
        </View>
      </View>
      {/* Course Grid */}
      <View style={styles.courseContainer}>
        {filteredCourses.length > 0 ? (
          <FlatList
            data={filteredCourses}
            keyExtractor={(item, index) => index.toString()}
            numColumns={2}
            columnWrapperStyle={styles.row}
            renderItem={({ item, index }) => {
              const enrolled = isEnrolledInCourse(item.name);
              return (
                <TouchableOpacity
                  onPress={() => handleCourseClick(index)}
                  style={[
                    styles.courseButton,
                    selectedCourse === index && styles.courseSelected,
                    enrolled && styles.courseEnrolled,
                  ]}
                  activeOpacity={0.8}
                >
                  <View style={[styles.iconContainer, { backgroundColor: item.color + '20' }]}>
                    <Ionicons name={item.icon} size={32} color={item.color} />
                    {enrolled && (
                      <View style={styles.enrolledBadge}>
                        <Ionicons name="checkmark-circle" size={16} color="#10B981" />
                      </View>
                    )}
                  </View>
                  <Text style={[
                    styles.courseText,
                    selectedCourse === index && styles.courseTextSelected,
                    enrolled && styles.courseTextEnrolled
                  ]}>
                    {item.name}
                  </Text>
                  {enrolled && (
                    <Text style={styles.enrolledLabel}>Enrolled</Text>
                  )}
                </TouchableOpacity>
              );
            }}
          />
        ) : (
          <View style={styles.noResultContainer}>
            <Ionicons name="search-outline" size={48} color="#9CA3AF" />
            <Text style={styles.noResultText}>
              No courses found matching "{searchTerm}"
            </Text>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  header: {
    backgroundColor: '#2563EB',
    paddingVertical: 20,
    paddingHorizontal: 24,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 40,
  },
  headerTitle: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '700',
  },
  searchContainer: {
    backgroundColor: '#2563EB',
    paddingHorizontal: 24,
    paddingBottom: 20,
    paddingTop: 12,
  },
  searchInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  input: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
    fontSize: 16,
    color: '#1F2937',
  },
  searchIcon: {
    marginRight: 12,
  },
  courseContainer: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    padding: 20,
    marginHorizontal: 20,
    marginTop: 20,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  row: {
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  courseButton: {
    flex: 0.48,
    minHeight: 120,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  courseSelected: {
    backgroundColor: '#EBF8FF',
    borderColor: '#2563EB',
    borderWidth: 2,
  },
  courseEnrolled: {
    backgroundColor: '#F0FDF4',
    borderColor: '#10B981',
    borderWidth: 2,
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
    position: 'relative',
  },
  enrolledBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    padding: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  courseText: {
    color: '#1F2937',
    fontWeight: '600',
    textAlign: 'center',
    fontSize: 14,
    lineHeight: 18,
  },
  courseTextSelected: {
    color: '#2563EB',
    fontWeight: '700',
  },
  courseTextEnrolled: {
    color: '#10B981',
    fontWeight: '700',
  },
  enrolledLabel: {
    color: '#10B981',
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
    marginTop: 4,
  },
  noResultContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  noResultText: {
    color: '#6B7280',
    textAlign: 'center',
    fontSize: 16,
    marginTop: 16,
  },
}); 