import React, { useState, useEffect } from 'react';
import {
  View,
  TextInput,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
  SafeAreaView,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  Keyboard,
} from 'react-native';
import unifiedApi from '../services/unifiedApi';
import CodeEditor from '../components/CodeEditor';
import OutputModal from '../components/OutputModal';
import { useAuth } from '../context/AuthContext';
import activityService from '../services/activityService';

const PRIMARY_BLUE = '#3498db';

const PracticeScreen = ({ navigation, route }) => {
  const { user } = useAuth();
  const [code, setCode] = useState("print('Hello, World!')");
  const [filename, setFilename] = useState('main.py');
  const [language, setLanguage] = useState('python');
  const [output, setOutput] = useState('');
  const [projects, setProjects] = useState([]);
  const [currentProjectId, setCurrentProjectId] = useState(null);
  const [isRunning, setIsRunning] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('editor'); // 'editor' or 'projects'
  const [showOutputModal, setShowOutputModal] = useState(false);

  const supportedLanguages = [
    { key: 'python', name: 'Python', icon: '🐍' },
    { key: 'javascript', name: 'JavaScript', icon: '⚡' },
    { key: 'java', name: 'Java', icon: '☕' },
    { key: 'c', name: 'C', icon: '🔧' },
    { key: 'c++', name: 'C++', icon: '⚙️' },
    { key: 'typescript', name: 'TypeScript', icon: '📘' },
    { key: 'go', name: 'Go', icon: '🚀' },
    { key: 'ruby', name: 'Ruby', icon: '💎' },
    { key: 'php', name: 'PHP', icon: '🐘' },
    { key: 'bash', name: 'Bash', icon: '💻' },
  ];

  useEffect(() => {
    loadProjects();
  }, []);

  // Add keyboard event listeners
  useEffect(() => {
    const keyboardDidShowListener = Keyboard.addListener(
      'keyboardDidShow',
      () => {
        // Keyboard is shown
      }
    );
    const keyboardDidHideListener = Keyboard.addListener(
      'keyboardDidHide',
      () => {
        // Keyboard is hidden
      }
    );

    return () => {
      keyboardDidShowListener?.remove();
      keyboardDidHideListener?.remove();
    };
  }, []);

  const dismissKeyboard = () => {
    Keyboard.dismiss();
  };

  const handleRun = async () => {
    try {
      setIsRunning(true);
      setOutput('🔄 Running...');
      setShowOutputModal(true);
      let projectId = currentProjectId;

      if (!projectId) {
        const saved = await unifiedApi.createProject({
          filename,
          language,
          content: code,
        });
        projectId = saved.id;
        setCurrentProjectId(saved.id);
        loadProjects();
      }

      const result = await unifiedApi.runProject(projectId);
      
      // Handle output - check both data and output fields for compatibility
      if (result && result.success) {
        const output = result.data || result.output;
        if (output) {
          setOutput(output.trim());
        } else {
          setOutput('Code executed successfully with no output.');
        }
      } else {
        setOutput('Code executed successfully with no output.');
      }
    } catch (error) {
      console.error('Run error:', error);
      setOutput(`Error: ${error.message}`);
    } finally {
      setIsRunning(false);
    }
  };

  const handleSave = async () => {
    try {
      setIsLoading(true);
      console.log('Saving project');
      const projectData = {
        filename,
        language,
        content: code,
      };
      console.log('Project data:', projectData);
      const saved = await unifiedApi.createProject(projectData);
      console.log('Saved project response:', saved);
      
      // Track project creation activity
      if (user?.id) {
        await activityService.addPracticeActivity(
          user.id,
          language,
          filename
        );
      }
      
      Alert.alert('✅ Success', `Project "${saved.filename}" saved successfully!`);
      setCurrentProjectId(saved.id);
      loadProjects(); // Reload projects after saving
    } catch (error) {
      console.error('Save error:', error);
      Alert.alert('❌ Error', `Failed to save project: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const loadProjects = async () => {
    try {
      console.log('Loading all projects');
      const response = await unifiedApi.getAllProjects();
      console.log('Projects API response:', response);
      if (response && Array.isArray(response)) {
        console.log('Setting projects:', response);
        setProjects(response.reverse());
      } else {
        console.log('No projects found or invalid response');
        setProjects([]);
      }
    } catch (error) {
      console.error('Error loading projects:', error);
      setProjects([]);
    }
  };

  const handleLoadProject = async (id) => {
    try {
      const project = await unifiedApi.getProject(id);
      if (project) {
        setCode(project.content);
        setFilename(project.filename);
        setLanguage(project.language);
        setCurrentProjectId(project.id);
        setActiveTab('editor');
        Alert.alert('✅ Loaded', `Project "${project.filename}" loaded successfully!`);
      }
    } catch (error) {
      Alert.alert('❌ Error', `Failed to load project: ${error.message}`);
    }
  };

  const handleDeleteProject = async (id, filename) => {
    Alert.alert(
      'Delete Project',
      `Are you sure you want to delete "${filename}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              console.log('Deleting project with ID:', id);
              await unifiedApi.deleteProject(id);
              console.log('Project deleted successfully');
              Alert.alert('✅ Deleted', `Project "${filename}" deleted successfully!`);
              loadProjects(); // Reload projects after deletion
            } catch (error) {
              console.error('Delete error:', error);
              Alert.alert('❌ Error', `Failed to delete project: ${error.message}`);
            }
          },
        },
      ]
    );
  };

  const getLanguageIcon = (lang) => {
    const language = supportedLanguages.find(l => l.key === lang);
    return language ? language.icon : '💻';
  };

  const getLanguageName = (lang) => {
    const language = supportedLanguages.find(l => l.key === lang);
    return language ? language.name : lang;
  };

  const renderEditorTab = () => (
    <View style={styles.editorContainer}>
      <ScrollView 
        style={styles.editorScrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.editorContentContainer}
      >
        {/* Language and File Controls */}
        <View style={styles.controlsContainer}>
          <View style={styles.languageSelector}>
            <Text style={styles.controlLabel}>Language:</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {supportedLanguages.map((lang) => (
                <TouchableOpacity
                  key={lang.key}
                  style={[
                    styles.languageOption,
                    language === lang.key && styles.selectedLanguage,
                  ]}
                  onPress={() => setLanguage(lang.key)}
                >
                  <Text style={styles.languageIcon}>{lang.icon}</Text>
                  <Text style={styles.languageText}>{lang.name}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          <View style={styles.fileControls}>
            <TextInput
              style={styles.filenameInput}
              value={filename}
              onChangeText={setFilename}
              placeholder="filename.py"
              placeholderTextColor="#666"
            />
          </View>
        </View>

        {/* Code Editor */}
        <View style={styles.editorWrapper}>
          <CodeEditor
            value={code}
            onChangeText={setCode}
            language={language}
            placeholder={`// Write your ${getLanguageName(language)} code here...`}
          />
        </View>

        {/* Action Buttons */}
        <View style={styles.actionButtons}>
          <TouchableOpacity
            style={[styles.actionButton, styles.runButton]}
            onPress={handleRun}
            disabled={isRunning}
          >
            {isRunning ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <Text style={styles.actionButtonText}>▶️ Run</Text>
            )}
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionButton, styles.saveButton]}
            onPress={handleSave}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <Text style={styles.actionButtonText}>💾 Save</Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );

  const renderProjectsTab = () => (
    <View style={styles.projectsContainer}>
      <View style={styles.projectsHeader}>
        <Text style={styles.projectsTitle}>My Projects</Text>
        <TouchableOpacity onPress={loadProjects} style={styles.refreshButton}>
          <Text style={styles.refreshButtonText}>🔄 Refresh</Text>
        </TouchableOpacity>
      </View>

      {projects.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyStateIcon}>📁</Text>
          <Text style={styles.emptyStateTitle}>No Projects Yet</Text>
          <Text style={styles.emptyStateText}>
            Create your first project by writing some code and saving it!
          </Text>
        </View>
      ) : (
        <FlatList
          data={projects}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <View style={styles.projectCard}>
              <View style={styles.projectHeader}>
                <Text style={styles.projectIcon}>
                  {getLanguageIcon(item.language)}
                </Text>
                <View style={styles.projectInfo}>
                  <Text style={styles.projectName}>{item.filename}</Text>
                  <Text style={styles.projectLanguage}>
                    {getLanguageName(item.language)}
                  </Text>
                </View>
              </View>
              <View style={styles.projectActions}>
                <TouchableOpacity
                  style={styles.projectButton}
                  onPress={() => handleLoadProject(item.id)}
                >
                  <Text style={styles.projectButtonText}>📂 Load</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.projectButton, styles.deleteButton]}
                  onPress={() => handleDeleteProject(item.id, item.filename)}
                >
                  <Text style={styles.projectButtonText}>🗑️ Delete</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        />
      )}
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1a1a1a" />
      
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Code Editor</Text>
        <Text style={styles.subtitle}>Write, run, and save your code</Text>
      </View>

      {/* Tab Navigation */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'editor' && styles.activeTab]}
          onPress={() => setActiveTab('editor')}
        >
          <Text style={[styles.tabText, activeTab === 'editor' && styles.activeTabText]}>
            💻 Editor
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'projects' && styles.activeTab]}
          onPress={() => setActiveTab('projects')}
        >
          <Text style={[styles.tabText, activeTab === 'projects' && styles.activeTabText]}>
            📁 Projects
          </Text>
        </TouchableOpacity>
      </View>

      {/* Content */}
      <KeyboardAvoidingView 
        style={styles.contentContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        {activeTab === 'editor' ? renderEditorTab() : renderProjectsTab()}
      </KeyboardAvoidingView>

      {/* Output Modal */}
      <OutputModal
        visible={showOutputModal}
        output={output}
        onClose={() => setShowOutputModal(false)}
        isRunning={isRunning}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a1a',
  },
  header: {
    padding: 20,
    backgroundColor: '#2a2a2a',
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#ccc',
    textAlign: 'center',
    marginTop: 5,
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#2a2a2a',
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  tab: {
    flex: 1,
    paddingVertical: 15,
    alignItems: 'center',
  },
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: PRIMARY_BLUE,
  },
  tabText: {
    fontSize: 16,
    color: '#ccc',
    fontWeight: '600',
  },
  activeTabText: {
    color: PRIMARY_BLUE,
  },
  editorContainer: {
    flex: 1,
    padding: 20,
  },
  editorScrollView: {
    flex: 1,
  },
  editorContentContainer: {
    flexGrow: 1,
    paddingBottom: 20, // Add some bottom padding for keyboard
  },
  controlsContainer: {
    marginBottom: 20,
  },
  controlLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 10,
  },
  languageSelector: {
    marginBottom: 15,
  },
  languageOption: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#333',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    marginRight: 10,
  },
  selectedLanguage: {
    backgroundColor: PRIMARY_BLUE,
  },
  languageIcon: {
    fontSize: 16,
    marginRight: 5,
  },
  languageText: {
    fontSize: 14,
    color: '#fff',
  },
  fileControls: {
    marginBottom: 15,
  },
  filenameInput: {
    backgroundColor: '#333',
    color: '#fff',
    padding: 12,
    borderRadius: 8,
    fontSize: 16,
  },
  editorWrapper: {
    flex: 1,
    marginBottom: 20,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 15,
  },
  actionButton: {
    flex: 1,
    paddingVertical: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  runButton: {
    backgroundColor: '#28a745',
  },
  saveButton: {
    backgroundColor: PRIMARY_BLUE,
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  projectsContainer: {
    flex: 1,
    padding: 20,
  },
  projectsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  projectsTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  refreshButton: {
    backgroundColor: '#333',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  refreshButtonText: {
    color: '#fff',
    fontSize: 14,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyStateIcon: {
    fontSize: 48,
    marginBottom: 15,
  },
  emptyStateTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 10,
  },
  emptyStateText: {
    fontSize: 16,
    color: '#ccc',
    textAlign: 'center',
    lineHeight: 24,
  },
  projectCard: {
    backgroundColor: '#2a2a2a',
    padding: 15,
    borderRadius: 12,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#333',
  },
  projectHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  projectIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  projectInfo: {
    flex: 1,
  },
  projectName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 2,
  },
  projectLanguage: {
    fontSize: 14,
    color: '#ccc',
  },
  projectActions: {
    flexDirection: 'row',
    gap: 10,
  },
  projectButton: {
    flex: 1,
    backgroundColor: '#333',
    paddingVertical: 8,
    borderRadius: 6,
    alignItems: 'center',
  },
  deleteButton: {
    backgroundColor: '#dc3545',
  },
  projectButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  contentContainer: {
    flex: 1,
  },
});

export default PracticeScreen; 