import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const CodeEditorScreen = ({ route, navigation }) => {
  const { project } = route.params;
  const [code, setCode] = useState('// Write your code here\nconsole.log("Hello, World!");');
  const [output, setOutput] = useState('');
  const [isRunning, setIsRunning] = useState(false);

  const handleRunCode = async () => {
    setIsRunning(true);
    try {
      // This would connect to the unified backend for code execution
      const response = await fetch('http://localhost:8082/api/code/execute', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          code,
          language: project.language,
        }),
      });
      
      const result = await response.json();
      setOutput(result.output || 'Code executed successfully!');
    } catch (error) {
      console.error('Error executing code:', error);
      setOutput('Error: Could not execute code. Please try again.');
    } finally {
      setIsRunning(false);
    }
  };

  const handleSaveProject = () => {
    // This would save the project to the backend
    Alert.alert('Success', 'Project saved successfully!');
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color="#4A60FF" />
        </TouchableOpacity>
        <Text style={styles.title}>{project.name}</Text>
        <View style={styles.headerActions}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={handleSaveProject}
          >
            <Ionicons name="save" size={20} color="#4A60FF" />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.editorContainer}>
        <View style={styles.editorHeader}>
          <Text style={styles.editorTitle}>Code Editor</Text>
          <Text style={styles.languageTag}>{project.language.toUpperCase()}</Text>
        </View>
        
        <TextInput
          style={styles.codeInput}
          value={code}
          onChangeText={setCode}
          multiline
          textAlignVertical="top"
          placeholder="Write your code here..."
          placeholderTextColor="#666"
        />
      </View>

      <View style={styles.controlsContainer}>
        <TouchableOpacity
          style={[styles.runButton, isRunning && styles.runButtonDisabled]}
          onPress={handleRunCode}
          disabled={isRunning}
        >
          <Ionicons 
            name={isRunning ? "hourglass" : "play"} 
            size={20} 
            color="#fff" 
          />
          <Text style={styles.runButtonText}>
            {isRunning ? 'Running...' : 'Run Code'}
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.outputContainer}>
        <View style={styles.outputHeader}>
          <Text style={styles.outputTitle}>Output</Text>
          <TouchableOpacity
            style={styles.clearButton}
            onPress={() => setOutput('')}
          >
            <Text style={styles.clearButtonText}>Clear</Text>
          </TouchableOpacity>
        </View>
        
        <ScrollView style={styles.outputContent}>
          <Text style={styles.outputText}>
            {output || 'Output will appear here...'}
          </Text>
        </ScrollView>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1e1e1e',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#2d2d2d',
    borderBottomWidth: 1,
    borderBottomColor: '#404040',
  },
  backButton: {
    marginRight: 15,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    flex: 1,
  },
  headerActions: {
    flexDirection: 'row',
  },
  actionButton: {
    padding: 8,
  },
  editorContainer: {
    flex: 1,
    padding: 20,
  },
  editorHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  editorTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  languageTag: {
    fontSize: 12,
    color: '#4A60FF',
    backgroundColor: '#4A60FF20',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  codeInput: {
    flex: 1,
    backgroundColor: '#2d2d2d',
    borderRadius: 8,
    padding: 16,
    fontSize: 14,
    color: '#fff',
    fontFamily: 'monospace',
    borderWidth: 1,
    borderColor: '#404040',
  },
  controlsContainer: {
    padding: 20,
    backgroundColor: '#2d2d2d',
    borderTopWidth: 1,
    borderTopColor: '#404040',
  },
  runButton: {
    backgroundColor: '#4A60FF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: 8,
  },
  runButtonDisabled: {
    backgroundColor: '#666',
  },
  runButtonText: {
    color: '#fff',
    fontWeight: '600',
    marginLeft: 8,
  },
  outputContainer: {
    height: 200,
    backgroundColor: '#2d2d2d',
    borderTopWidth: 1,
    borderTopColor: '#404040',
  },
  outputHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#404040',
  },
  outputTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  clearButton: {
    padding: 4,
  },
  clearButtonText: {
    color: '#4A60FF',
    fontSize: 12,
  },
  outputContent: {
    flex: 1,
    padding: 16,
  },
  outputText: {
    fontSize: 14,
    color: '#ccc',
    fontFamily: 'monospace',
  },
});

export default CodeEditorScreen; 