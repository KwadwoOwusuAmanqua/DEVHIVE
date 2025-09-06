import React, { useRef, useEffect } from 'react';
import { TextInput, StyleSheet, View, Text, TouchableOpacity } from 'react-native';

const CodeEditor = ({ value, onChangeText, language, placeholder, style }) => {
  const textInputRef = useRef(null);

  const getLanguageColor = (lang) => {
    const colors = {
      python: '#3776ab',
      javascript: '#f7df1e',
      java: '#ed8b00',
      c: '#a8b9cc',
      'c++': '#00599c',
      typescript: '#3178c6',
      go: '#00add8',
      ruby: '#cc342d',
      php: '#777bb4',
      bash: '#4eaa25',
    };
    return colors[lang] || '#888';
  };

  const lineCount = value ? value.split('\n').length : 1;

  // Ensure TextInput is focusable
  useEffect(() => {
    if (textInputRef.current) {
      textInputRef.current.setNativeProps({
        editable: true,
      });
    }
  }, []);

  const focusTextInput = () => {
    if (textInputRef.current) {
      textInputRef.current.focus();
    }
  };

  return (
    <View style={[styles.container, style]}>
      <View style={styles.header}>
        <View style={styles.languageIndicator}>
          <View 
            style={[
              styles.languageDot, 
              { backgroundColor: getLanguageColor(language) }
            ]} 
          />
          <Text style={styles.languageText}>{language.toUpperCase()}</Text>
        </View>
        <Text style={styles.lineCount}>
          {lineCount} lines
        </Text>
      </View>
      
      <View style={styles.editorContent}>
        {/* Line Numbers */}
        <View style={styles.lineNumbers}>
          {Array.from({ length: Math.max(lineCount, 20) }, (_, index) => (
            <Text key={index} style={styles.lineNumber}>
              {index + 1}
            </Text>
          ))}
        </View>
        
        {/* Code Input */}
        <TouchableOpacity 
          style={styles.codeInputContainer}
          activeOpacity={1}
          onPress={focusTextInput}
        >
          <TextInput
            ref={textInputRef}
            multiline
            value={value}
            onChangeText={onChangeText}
            style={styles.codeInput}
            placeholder={placeholder}
            placeholderTextColor="#666"
            textAlignVertical="top"
            autoCapitalize="none"
            autoCorrect={false}
            spellCheck={false}
            scrollEnabled={true}
            selectionColor="#007AFF"
            cursorColor="#007AFF"
            editable={true}
            contextMenuHidden={false}
            keyboardType="default"
            returnKeyType="default"
            blurOnSubmit={false}
            onFocus={() => console.log('TextInput focused')}
            onBlur={() => console.log('TextInput blurred')}
          />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#1e1e1e',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#333',
    overflow: 'hidden',
    flex: 1, // Take up all available space
    minHeight: 400, // Minimum height
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingVertical: 10,
    backgroundColor: '#2a2a2a',
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  languageIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  languageDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  languageText: {
    color: '#888',
    fontSize: 12,
    fontWeight: '600',
  },
  lineCount: {
    color: '#666',
    fontSize: 12,
  },
  editorContent: {
    flexDirection: 'row',
    flex: 1,
  },
  lineNumbers: {
    backgroundColor: '#2a2a2a',
    paddingVertical: 15,
    paddingHorizontal: 10,
    borderRightWidth: 1,
    borderRightColor: '#333',
    minWidth: 40,
    alignItems: 'flex-end',
  },
  lineNumber: {
    color: '#666',
    fontSize: 12,
    fontFamily: 'monospace',
    lineHeight: 20,
    marginBottom: 0,
  },
  codeInputContainer: {
    flex: 1,
    backgroundColor: '#1e1e1e',
  },
  codeInput: {
    color: '#fff',
    fontSize: 14,
    fontFamily: 'monospace',
    lineHeight: 20,
    padding: 15,
    textAlignVertical: 'top',
    backgroundColor: 'transparent',
    flex: 1,
  },
});

export default CodeEditor; 