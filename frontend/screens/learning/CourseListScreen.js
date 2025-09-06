import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, FlatList } from 'react-native';

const PRIMARY_BLUE = '#3498db';

const CourseListScreen = ({ courses, onSelectCourse }) => {
  return (
    <View style={styles.container}>
      <Text style={styles.header}>Select a Course</Text>
      <FlatList
        data={courses}
        keyExtractor={item => item.courseId.toString()}
        renderItem={({ item, index }) => (
          <TouchableOpacity
            style={styles.selectionButton}
            onPress={() => onSelectCourse(index)}
            activeOpacity={0.7}
          >
            <Text style={styles.selectionButtonText}>{item.courseName}</Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 40,
    paddingHorizontal: 20,
    backgroundColor: '#f8f8f8',
  },
  header: {
    fontSize: 24,
    fontWeight: 'bold',
    color: PRIMARY_BLUE,
    textAlign: 'center',
    marginBottom: 15,
  },
  selectionButton: {
    backgroundColor: PRIMARY_BLUE,
    paddingVertical: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 15,
    shadowColor: PRIMARY_BLUE,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 5,
  },
  selectionButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
});

export default CourseListScreen; 